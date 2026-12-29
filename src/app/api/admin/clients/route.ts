import type { NextRequest } from 'next/server';
import { getViewer } from '@/lib/auth';
import { listClients } from '@/lib/clients';
import { toCsv } from '@/lib/csv';
import { asSystem } from '@/lib/db';
import { defaultLocale, isLocale } from '@/lib/i18n/config';
import { appDict } from '@/lib/i18n/server';

export async function GET(request: NextRequest) {
  const viewer = await getViewer();
  if (viewer?.role !== 'admin' || viewer.status !== 'active') return new Response(null, { status: 404 });
  const p = request.nextUrl.searchParams;
  const lang = p.get('lang');
  const { admin: { clients: t }, enums, ui, business } = appDict(isLocale(lang) ? lang : defaultLocale);
  const rows = await asSystem((sql) => listClients(sql, { q: p.get('q') ?? '', crm: p.get('crm') ?? '', category: p.get('category') ?? '' }, 20_000));
  const word = (list: Record<string, string>, key: string) => list[key] ?? key;
  const csv = toCsv([
    [t.business, t.client, t.category, t.location, business.region, t.phone, t.email, t.plan, t.subscription, t.periodEnd, t.credits, 'MAD', t.crm, t.followUp, ui.date],
    ...rows.map((r) => [r.name, r.full_name, word(enums.category, r.category), r.city, r.region, r.phone, r.email, r.plan, word(enums.subStatus, r.sub_status),
      r.period_end && new Date(r.period_end).toISOString().slice(0, 10), r.credits, r.paid_total, word(enums.crm, r.crm_status), r.follow_up_date, new Date(r.created_at).toISOString().slice(0, 10)]),
  ]);
  return new Response(csv, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="clients.csv"', 'Cache-Control': 'private, no-store' } });
}
