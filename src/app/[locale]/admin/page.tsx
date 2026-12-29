import Link from 'next/link';
import { Bars, Columns } from '@/components/dash/charts';
import { Card, PageHeader } from '@/components/ui/basic';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { formatDate, formatMad, formatNumber } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

type Item = { kind: 'followUps' | 'tickets' | 'requests' | 'unpaid' | 'appointments' | 'messages'; id: string; label: string; date: string | null };

export default async function AdminHome({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { stats: t, nav }, enums } = appDict(locale);
  const { totals, months, categories, plans, todo } = await asSystem(async (sql) => ({
    totals: (await sql<{ clients: number; paying: number; revenue: number; mrr: number; ai: number; score: number | null }>`select
      (select count(*)::int from cooperatives) as clients,
      (select count(*)::int from subscriptions where status = 'active' and current_period_end > now()) as paying,
      (select coalesce(sum(amount_mad), 0)::int from payments where status = 'paid' and date_trunc('month', paid_at at time zone 'Africa/Casablanca') = date_trunc('month', now() at time zone 'Africa/Casablanca')) as revenue,
      (select coalesce(sum(p.price_mad), 0)::int from subscriptions s join plans p on p.id = s.plan_id where s.status = 'active' and s.current_period_end > now()) as mrr,
      (select count(*)::int from ai_contents where date_trunc('month', created_at at time zone 'Africa/Casablanca') = date_trunc('month', now() at time zone 'Africa/Casablanca')) as ai,
      (select round(avg(score))::int from (select distinct on (cooperative_id) score from audits order by cooperative_id, created_at desc) a) as score`)[0],
    months: await sql<{ month: string; revenue: number; signups: number }>`
      select to_char(m, 'YYYY-MM-15') as month,
        (select coalesce(sum(amount_mad), 0)::int from payments where status = 'paid' and date_trunc('month', paid_at at time zone 'Africa/Casablanca') = m) as revenue,
        (select count(*)::int from cooperatives where date_trunc('month', created_at at time zone 'Africa/Casablanca') = m) as signups
      from generate_series(date_trunc('month', now() at time zone 'Africa/Casablanca') - interval '5 months', date_trunc('month', now() at time zone 'Africa/Casablanca'), interval '1 month') m order by m`,
    categories: await sql<{ key: keyof typeof enums.category; value: number }>`select category as key, count(*)::int as value from cooperatives group by category order by value desc, key`,
    plans: await sql<{ label: string; value: number }>`select p.name as label, count(s.cooperative_id)::int as value from plans p left join subscriptions s on s.plan_id = p.id and s.status in ('trial', 'active') and s.current_period_end > now() group by p.id order by p.sort`,
    todo: await sql<Item>`
      (select 'followUps' as kind, id::text, name as label, follow_up_date::text as date from cooperatives where follow_up_date <= current_date + 7 order by follow_up_date limit 8)
      union all (select 'tickets', id::text, subject, updated_at::date::text from tickets where status = 'open' order by updated_at limit 8)
      union all (select 'requests', id::text, business_name, created_at::date::text from website_requests where status = 'received' order by created_at limit 8)
      union all (select 'requests', '', coalesce(o.name->>${locale}, o.name->>'fr'), r.created_at::date::text from service_requests r join service_offers o on o.id = r.offer_id where r.status = 'new' order by r.created_at limit 8)
      union all (select 'unpaid', p.id::text, c.name || ' ' || p.invoice_number, p.due_date::text from payments p join cooperatives c on c.id = p.cooperative_id where p.status = 'pending' order by p.due_date limit 8)
      union all (select 'appointments', '', c.name || ' : ' || a.topic, a.preferred_date::text from appointments a join cooperatives c on c.id = a.cooperative_id where a.status = 'requested' order by a.preferred_date limit 8)
      union all (select 'messages', id::text, name, created_at::date::text from contact_messages where not handled order by created_at limit 8)`,
  }));
  const base = `/${locale}/admin`;
  const target = (i: Item) => `${base}/${i.kind === 'followUps' ? `clients/${i.id}` : i.kind === 'tickets' ? `support/${i.id}` : i.kind === 'unpaid' ? 'billing?status=pending' : i.kind === 'requests' && i.id ? `requests/${i.id}` : `requests#${i.kind === 'requests' ? 'services' : i.kind}`}`;
  const tiles = [[t.clients, formatNumber(totals.clients, locale)], [t.paying, formatNumber(totals.paying, locale)], [t.revenue, formatMad(totals.revenue, locale)], [t.mrr, formatMad(totals.mrr, locale)], [t.aiUse, formatNumber(totals.ai, locale)], [t.avgScore, totals.score === null ? '-' : `${totals.score}/100`]];
  const monthName = (m: string) => new Intl.DateTimeFormat(locale === 'ar' ? 'ar-MA' : locale, { month: 'short' }).format(new Date(m));
  const kinds = (['tickets', 'requests', 'unpaid', 'appointments', 'followUps', 'messages'] as const).filter((k) => todo.some((i) => i.kind === k));
  return (
    <>
      <PageHeader title={nav.overview} />
      <dl className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        {tiles.map(([k, v]) => <div key={k} className="card p-4 md:p-5"><dt className="text-ink-soft">{k}</dt><dd className="mt-1 text-2xl font-medium text-forest md:text-3xl">{v}</dd></div>)}
      </dl>
      <h2 className="mt-9 mb-4 text-xl">{t.todo}</h2>
      {kinds.length === 0 ? <p className="text-ink-soft">{t.nothing}</p> : (
        <div className="grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
          {kinds.map((kind) => (
            <Card key={kind}>
              <h3 className="mb-2 text-base">{t[kind]}</h3>
              <ul className="divide-y divide-line">
                {todo.filter((i) => i.kind === kind).map((i, n) => <li key={n}><Link href={target(i)} className="flex min-h-12 items-center justify-between gap-3 py-2 hover:text-leaf-dark"><span className="min-w-0 truncate">{i.label}</span>{i.date && <span className="text-[0.9rem] whitespace-nowrap text-ink-soft">{formatDate(i.date, locale)}</span>}</Link></li>)}
              </ul>
            </Card>
          ))}
        </div>
      )}
      <div className="mt-9 grid items-start gap-4 lg:grid-cols-2">
        <Card><h2 className="mb-5 text-base">{t.revenueChart}</h2><Columns table={t.table} heads={[t.month, 'MAD']} data={months.map((m) => ({ label: monthName(m.month), value: m.revenue }))} format={(n) => formatNumber(n, locale)} /></Card>
        <Card><h2 className="mb-5 text-base">{t.signupChart}</h2><Columns table={t.table} heads={[t.month, t.clients]} data={months.map((m) => ({ label: monthName(m.month), value: m.signups }))} format={(n) => formatNumber(n, locale)} /></Card>
        <Card><h2 className="mb-5 text-base">{t.categories}</h2><Bars data={categories.map((c) => ({ label: enums.category[c.key], value: c.value }))} /></Card>
        <Card><h2 className="mb-5 text-base">{t.plansSplit}</h2><Bars data={plans} /></Card>
      </div>
    </>
  );
}
