import Link from 'next/link';
import { Badge, buttonClass, ButtonLink, Card, Disclosure, Empty, PageHeader, statusTone } from '@/components/ui/basic';
import { ActionForm, SelectField, SubmitButton, TextField } from '@/components/ui/form';
import { cancelInvoice, confirmPayment, createInvoice } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { formatDate, formatMad, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

const PAGE = 30;
type Row = { id: string; coop: string; client: string; invoice_number: string; description: string; amount_mad: number; status: 'pending' | 'paid' | 'cancelled'; method: 'transfer'; due: string; overdue: boolean; created_at: string };

export default async function AdminBilling({ params, searchParams }: LocaleParams & { searchParams: Promise<{ status?: string; page?: string }> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { billing: t }, enums, ui } = appDict(locale);
  const s = await searchParams;
  const status = s.status && s.status in enums.paymentStatus ? s.status : '';
  const page = Math.max(1, Math.min(10_000, Math.trunc(Number(s.page)) || 1));
  const { rows, clients, plans, due } = await asSystem(async (sql) => ({
    rows: await sql<Row>`select y.id, c.id as coop, c.name as client, y.invoice_number, y.description, y.amount_mad, y.status, y.method, y.due_date::text as due, y.status = 'pending' and y.due_date < current_date as overdue, y.created_at
      from payments y join cooperatives c on c.id = y.cooperative_id where ${status} = '' or y.status = ${status} order by y.created_at desc limit ${PAGE + 1} offset ${(page - 1) * PAGE}`,
    clients: await sql<{ id: string; name: string }>`select id, name from cooperatives order by name`,
    plans: await sql<{ id: string; name: string; price_mad: number }>`select id, name, price_mad from plans order by sort`,
    due: (await sql<{ d: string }>`select (current_date + 7)::text as d`)[0].d,
  }));
  const tab = 'inline-flex min-h-11 items-center rounded-xl px-4 whitespace-nowrap hover:bg-mist aria-[current=true]:bg-forest aria-[current=true]:text-white';
  return (
    <>
      <PageHeader title={t.title} lead={t.help} />
      <Card className="mb-5">
        <Disclosure title={t.new}>
          <ActionForm action={createInvoice} resetOnOk className="grid gap-4 md:grid-cols-2">
            <SelectField name="client" label={t.client} options={Object.fromEntries(clients.map((c) => [c.id, c.name]))} placeholder={ui.choose} />
            <SelectField name="plan" label={t.plan} options={Object.fromEntries(plans.map((p) => [p.id, `${p.name} (${formatMad(p.price_mad, locale)})`]))} placeholder={t.noPlan} />
            <TextField name="description" label={t.description} maxLength={200} />
            <div className="grid grid-cols-2 gap-4"><TextField name="amount" label={`${ui.amount} (MAD)`} type="number" min="0" dir="ltr" /><TextField name="due" label={t.due} type="date" defaultValue={due} /></div>
            <div><SubmitButton>{t.new}</SubmitButton></div>
          </ActionForm>
        </Disclosure>
      </Card>
      <nav className="mb-4 flex gap-1 overflow-x-auto">{[['', ui.all], ...Object.entries(enums.paymentStatus)].map(([k, v]) => <Link key={k} href={`?status=${k}`} aria-current={status === k} className={tab}>{v}</Link>)}</nav>
      {rows.length === 0 ? <Empty>{t.empty}</Empty> : (
        <ul className="card divide-y divide-line px-4 md:px-5">
          {rows.slice(0, PAGE).map((r) => (
            <li key={r.id} className="py-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p><Link href={`/${locale}/admin/clients/${r.coop}`} className="font-medium text-forest hover:underline">{r.client}</Link></p>
                  <p className="text-[0.94rem] text-ink-soft">{list(locale, `\u2066${r.invoice_number}\u2069`, r.description, formatDate(r.created_at, locale))}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {r.overdue ? <Badge tone="red">{t.overdue}</Badge> : <Badge tone={statusTone(r.status)}>{enums.paymentStatus[r.status]}</Badge>}
                  <strong>{formatMad(r.amount_mad, locale)}</strong><a href={`/api/pdf/invoice/${r.id}?lang=${locale}`} aria-label={`${ui.download} ${r.invoice_number}`} className={buttonClass('secondary', true)}>PDF</a>
                </div>
              </div>
              {r.status === 'pending' ? (
                <div className="mt-3 flex flex-wrap items-end gap-3">
                  <ActionForm action={confirmPayment} className="flex flex-wrap items-end gap-3"><input type="hidden" name="id" value={r.id} />
                    <SelectField name="method" label={t.method} options={enums.method} /><SubmitButton>{t.markPaid}</SubmitButton></ActionForm>
                  <ActionForm action={cancelInvoice}><input type="hidden" name="id" value={r.id} /><SubmitButton look="quiet">{t.cancel}</SubmitButton></ActionForm>
                </div>
              ) : r.status === 'paid' && <p className="mt-1 text-[0.92rem] text-ink-soft">{enums.method[r.method]}</p>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex justify-between">
        {page > 1 ? <ButtonLink look="secondary" href={`?status=${status}&page=${page - 1}`}>{ui.previous}</ButtonLink> : <span />}
        {rows.length > PAGE && <ButtonLink look="secondary" href={`?status=${status}&page=${page + 1}`}>{ui.next}</ButtonLink>}
      </div>
    </>
  );
}
