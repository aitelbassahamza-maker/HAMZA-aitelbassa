import { renderToBuffer } from '@react-pdf/renderer';
import type { NextRequest } from 'next/server';
import { getViewer } from '@/lib/auth';
import type { AreaScores } from '@/lib/audit';
import { asSystem, asUser, getSettings, type Sql } from '@/lib/db';
import { defaultLocale, isLocale, pick, type Locale, type Localized } from '@/lib/i18n/config';
import { AuditPdf, CatalogPdf, ChecklistPdf, InvoicePdf, PriceCardPdf, ProductPdf, type PdfProduct, type PdfSeller } from '@/lib/pdf/documents';
import { readStored } from '@/lib/storage';

type FileRef = { path: string; mime: string } | null;
const image = async (file: FileRef) => {
  const data = file && (await readStored(file.path));
  return data ? { data, format: file.mime === 'image/png' ? ('png' as const) : ('jpg' as const) } : null;
};

async function seller(sql: Sql): Promise<Omit<PdfSeller, 'logo'> & { file: FileRef }> {
  const [row] = await sql<Omit<PdfSeller, 'logo'> & { file: FileRef }>`
    select c.name, c.city, b.whatsapp, p.phone, b.website, case when f.id is null then null else json_build_object('path', f.path, 'mime', f.mime) end as file
    from cooperatives c join profiles p on p.id = c.owner_id join business_profiles b on b.cooperative_id = c.id left join files f on f.id = b.logo_file_id
    where c.owner_id = auth.uid()`;
  return row;
}

/** Each query runs with the rights of the person: a client can only print its own documents. */
async function build(kind: string, id: string, look: string, locale: Locale, userId: string) {
  if (kind === 'invoice') {
    const [row] = await asUser(userId, (sql) => sql<Parameters<typeof InvoicePdf>[0]['invoice'] & Parameters<typeof InvoicePdf>[0]['client']>`
      select y.invoice_number, y.description, y.amount_mad, y.status, y.due_date, y.paid_at, y.created_at, c.name, p.full_name as person, c.city, p.email
      from payments y join cooperatives c on c.id = y.cooperative_id join profiles p on p.id = c.owner_id where y.id = ${id}`);
    if (!row) return null;
    const [private_] = await asSystem((sql) => sql<{ payment_instructions: string; company_legal: string }>`select payment_instructions, company_legal from settings`);
    return { name: row.invoice_number, doc: <InvoicePdf locale={locale} invoice={row} client={row} seller={{ ...(await getSettings()), ...private_ }} /> };
  }
  if (kind === 'audit') {
    const [row] = await asUser(userId, (sql) => sql<{ business: string; score: number; area_scores: AreaScores; summary: string; admin_note: string; created_at: string }>`
      select c.name as business, a.score, a.area_scores, a.summary, a.admin_note, a.created_at from audits a join cooperatives c on c.id = a.cooperative_id where a.id = ${id}`);
    return row && { name: 'audit-digital', doc: <AuditPdf locale={locale} business={row.business} audit={row} /> };
  }
  if (kind === 'resource') {
    const [row] = await asUser(userId, (sql) => sql<{ title: Localized; items: Localized<string[]>; course: Localized }>`
      select r.title, r.items, c.title as course from course_resources r join courses c on c.id = r.course_id where r.id = ${id}`);
    return row && { name: 'fiche-pratique', doc: <ChecklistPdf locale={locale} title={pick(row.title, locale) ?? ''} course={pick(row.course, locale) ?? ''} items={pick(row.items, locale) ?? []} /> };
  }
  if (kind === 'product' || kind === 'catalog') {
    const only = kind === 'product' ? id : null;
    const [mine, rows] = await asUser(userId, async (sql) => [await seller(sql), await sql<Omit<PdfProduct, 'photo'> & { file: FileRef }>`
      select r.name, r.description, r.price_mad::float8 as price_mad, case when f.id is null then null else json_build_object('path', f.path, 'mime', f.mime) end as file
      from products r left join files f on f.id = r.photo_file_id
      where r.cooperative_id = private.my_coop() and (${only}::uuid is null or r.id = ${only}::uuid) order by r.created_at limit 100`] as const);
    if (!rows.length || !mine) return null;
    const who = { ...mine, logo: await image(mine.file) };
    const products = await Promise.all(rows.map(async (r) => ({ ...r, photo: await image(r.file) })));
    if (kind === 'catalog') return { name: 'catalogue', doc: <CatalogPdf locale={locale} products={products} seller={who} /> };
    const Doc = look === 'price' ? PriceCardPdf : ProductPdf;
    return { name: look === 'price' ? 'carte-prix' : 'fiche-produit', doc: <Doc locale={locale} product={products[0]} seller={who} /> };
  }
  return null;
}

export async function GET(request: NextRequest, { params }: { params: Promise<{ kind: string; id: string }> }) {
  const { kind, id } = await params;
  const viewer = await getViewer();
  const lang = request.nextUrl.searchParams.get('lang');
  if (!viewer || viewer.status !== 'active' || (kind !== 'catalog' && !/^[0-9a-f-]{36}$/i.test(id))) return new Response(null, { status: 404 });
  const made = await build(kind, id, request.nextUrl.searchParams.get('look') ?? '', isLocale(lang) ? lang : defaultLocale, viewer.id);
  if (!made) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(await renderToBuffer(made.doc)), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `attachment; filename="${made.name}.pdf"`, 'Cache-Control': 'private, no-store' },
  });
}
