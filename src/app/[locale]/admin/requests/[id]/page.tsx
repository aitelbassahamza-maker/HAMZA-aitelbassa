import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Timeline, type Event } from '@/components/dash/timeline';
import { buttonClass, ButtonLink, Card, PageHeader } from '@/components/ui/basic';
import { ActionForm, SelectField, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { updateWebsite } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { isId } from '@/lib/forms';
import { appDict, getLocale } from '@/lib/i18n/server';

type Row = { coop: string; client: string; business_name: string; category: string; website_type: string; products: string; description: string; site_language: string; contact_name: string; contact_phone: string; contact_email: string; logo_file_id: string | null; status: string; quote_mad: number | null; site_url: string };

export default async function RequestPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { admin: { requests: t }, websites: w, enums, ui } = appDict(locale);
  const { row, events } = await asSystem(async (sql) => ({
    row: (await sql<Row>`select r.*, c.id as coop, c.name as client from website_requests r join cooperatives c on c.id = r.cooperative_id where r.id = ${id}`)[0],
    events: await sql<Event>`select id::text, status, message, created_at from request_events where request_id = ${id} order by request_events.id`,
  }));
  if (!row) notFound();
  const word = (o: Record<string, string>, k: string) => o[k] ?? k;
  const facts = [[w.type, word(enums.websiteType, row.website_type)], [w.language, word(enums.siteLanguage, row.site_language)], [w.category, word(enums.category, row.category)], [w.products, row.products], [w.description, row.description], [w.contactName, row.contact_name], [w.contactPhone, row.contact_phone], [w.contactEmail, row.contact_email]];
  return (
    <>
      <PageHeader title={row.business_name}><ButtonLink look="secondary" href={`/${locale}/admin/requests`}>{ui.back}</ButtonLink></PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg">{t.update}</h2>
          <ActionForm key={events.length} action={updateWebsite} className="space-y-4">
            <input type="hidden" name="id" value={id} />
            <SelectField name="status" label={ui.status} options={enums.requestStatus} defaultValue={row.status} />
            <TextArea name="message" label={t.message} rows={3} optional />
            <TextField name="quote" label={t.quote} inputMode="numeric" dir="ltr" defaultValue={row.quote_mad ?? ''} optional />
            <TextField name="site_url" label={t.siteUrl} inputMode="url" dir="ltr" defaultValue={row.site_url} optional />
            <SubmitButton>{t.update}</SubmitButton>
          </ActionForm>
          <h2 className="mt-8 mb-4 text-lg">{t.history}</h2>
          <Timeline status={row.status} events={events} locale={locale} />
        </Card>
        <Card>
          <p className="mb-4"><Link href={`/${locale}/admin/clients/${row.coop}`} className="font-medium text-leaf-dark underline underline-offset-4">{row.client}</Link></p>
          {row.logo_file_id && (
            <a href={`/api/files/${row.logo_file_id}`} target="_blank" className={`${buttonClass('secondary')} mb-4`}>
              {/* eslint-disable-next-line @next/next/no-img-element -- private file, served by our own route */}
              <img src={`/api/files/${row.logo_file_id}`} alt="" className="size-10 object-contain" />{w.logo}
            </a>
          )}
          <dl className="space-y-4">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-[0.94rem] text-ink-soft">{k}</dt><dd className="break-words whitespace-pre-line">{v}</dd></div>)}</dl>
        </Card>
      </div>
    </>
  );
}
