import Link from 'next/link';
import { NewClientForm } from '@/components/dash/new-client';
import { Badge, buttonClass, ButtonLink, Card, Disclosure, Empty, PageHeader, statusTone } from '@/components/ui/basic';
import { requireAdmin } from '@/lib/auth';
import { listClients } from '@/lib/clients';
import { asSystem } from '@/lib/db';
import { fill, formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

const PAGE = 25;

export default async function Clients({ params, searchParams }: LocaleParams & { searchParams: Promise<Record<string, string | undefined>> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { clients: t }, enums, ui } = appDict(locale);
  const s = await searchParams;
  const q = String(s.q ?? ''), crm = String(s.crm ?? ''), category = String(s.category ?? '');
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(s.page)) || 1));
  const rows = await asSystem((sql) => listClients(sql, { q, crm, category }, PAGE + 1, (page - 1) * PAGE));
  const query = (extra: Record<string, string>) => new URLSearchParams({ q, crm, category, ...extra }).toString();
  const select = (name: string, label: string, value: string, options: Record<string, string>) => (
    <label><span className="mb-1 block text-[0.92rem]">{label}</span><select name={name} defaultValue={value} className="field"><option value="">{ui.all}</option>{Object.entries(options).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
  );
  return (
    <>
      <PageHeader title={t.title}><a href={`/api/admin/clients?${query({ lang: locale })}`} className={buttonClass('secondary')}>{t.export}</a></PageHeader>
      <Card className="mb-5"><Disclosure title={t.add}><NewClientForm words={{ tempPassword: t.tempPassword, tempHelp: t.tempHelp, created: t.created, add: t.add }} /></Disclosure></Card>
      <form className="mb-5 grid items-end gap-3 md:grid-cols-[2fr_1fr_1fr_auto]" role="search">
        <label><span className="mb-1 block text-[0.92rem]">{ui.search}</span><input name="q" type="search" defaultValue={q} placeholder={t.searchPh} className="field" /></label>
        {select('crm', t.crm, crm, enums.crm)}{select('category', t.category, category, enums.category)}
        <button className={buttonClass()}>{ui.filter}</button>
      </form>
      {rows.length === 0 ? <Empty>{t.empty}</Empty> : (
        <ul className="card divide-y divide-line">
          {rows.slice(0, PAGE).map((r) => (
            <li key={r.id}>
              <Link href={`/${locale}/admin/clients/${r.id}`} className="grid gap-x-4 gap-y-1 px-4 py-3.5 hover:bg-mist/50 md:grid-cols-[1.6fr_1.4fr_1.1fr_1.2fr] md:items-center md:px-5">
                <span><span className="block font-medium text-forest">{r.name}</span><span className="text-[0.94rem] text-ink-soft">{list(locale, enums.category[r.category as keyof typeof enums.category], r.city)}</span></span>
                <span className="min-w-0"><span className="block">{r.full_name}</span><span className="block truncate text-[0.94rem] text-ink-soft">{list(locale, `\u2066${r.phone}\u2069`, r.email)}</span></span>
                <span className="flex flex-wrap items-center gap-2"><span className="capitalize">{r.plan}</span>{r.sub_status && <Badge tone={statusTone(r.sub_status)}>{enums.subStatus[r.sub_status as keyof typeof enums.subStatus]}</Badge>}</span>
                <span className="flex flex-wrap items-center gap-2">
                  <Badge tone={statusTone(r.crm_status)}>{enums.crm[r.crm_status as keyof typeof enums.crm]}</Badge>
                  {r.account === 'suspended' && <Badge tone="red">{enums.accountStatus.suspended}</Badge>}
                  {r.follow_up_date && <span className="text-[0.92rem] text-ink-soft">{t.followUp} {formatDate(r.follow_up_date, locale)}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex justify-between">
        {page > 1 ? <ButtonLink look="secondary" href={`?${query({ page: String(page - 1) })}`}>{ui.previous}</ButtonLink> : <span className="text-ink-soft">{fill(t.count, { n: rows.length > PAGE ? `${PAGE}+` : rows.length })}</span>}
        {rows.length > PAGE && <ButtonLink look="secondary" href={`?${query({ page: String(page + 1) })}`}>{ui.next}</ButtonLink>}
      </div>
    </>
  );
}
