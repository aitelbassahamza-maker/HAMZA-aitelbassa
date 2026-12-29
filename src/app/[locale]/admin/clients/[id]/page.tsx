import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge, ButtonLink, Card, PageHeader, statusTone } from '@/components/ui/basic';
import { ActionForm, SelectField, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { adjustCredits, saveClient, saveCrm, saveSubscription, setClientAccess } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { isId } from '@/lib/forms';
import { fill, formatDate } from '@/lib/i18n/config';
import { appDict, getLocale } from '@/lib/i18n/server';

type Row = { id: string; name: string; category: string; city: string; region: string; crm_status: string; crm_notes: string; follow_up_date: string | null; created_at: string; full_name: string; phone: string; email: string; account: 'active' | 'suspended'; plan_id: string; status: string; until: string; credits: number };
type Link_ = { kind: 'payment' | 'request' | 'audit' | 'ticket'; id: string; label: string; status: string; created_at: string };

export default async function ClientPage({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { admin: { clients: t, nav, stats, requests }, enums, ui, business, billing } = appDict(locale);
  const { row, plans, history } = await asSystem(async (sql) => ({
    row: (await sql<Row>`select c.id, c.name, c.category, c.city, c.region, c.crm_status, c.crm_notes, c.follow_up_date::text, c.created_at, p.full_name, p.phone, p.email, p.status as account,
      s.plan_id, s.status, (s.current_period_end at time zone 'Africa/Casablanca')::date::text as until, credit_balance(c.id) as credits
      from cooperatives c join profiles p on p.id = c.owner_id left join subscriptions s on s.cooperative_id = c.id where c.id = ${id}`)[0],
    plans: await sql<{ id: string; name: string }>`select id, name from plans order by sort`,
    history: await sql<Link_>`
      select 'payment' as kind, id::text, invoice_number || ' ' || description as label, status, created_at from payments where cooperative_id = ${id}
      union all select 'request', id::text, business_name, status, created_at from website_requests where cooperative_id = ${id}
      union all select 'audit', id::text, score || '/100', '', created_at from audits where cooperative_id = ${id}
      union all select 'ticket', id::text, subject, status, created_at from tickets where cooperative_id = ${id} order by created_at desc limit 30`,
  }));
  if (!row) notFound();
  const words: Record<Link_['kind'], Record<string, string>> = { payment: enums.paymentStatus, request: enums.requestStatus, audit: {}, ticket: enums.ticketStatus };
  const target = { payment: () => 'billing', request: (x: string) => `requests/${x}`, audit: (x: string) => `audits/${x}`, ticket: (x: string) => `support/${x}` };
  const kindName = { payment: billing.invoice, request: nav.requests, audit: nav.audits, ticket: nav.support };
  const other = row.account === 'active' ? 'suspended' : 'active';
  const key = <input type="hidden" name="id" value={id} />;
  return (
    <>
      <PageHeader title={row.name} lead={fill(t.since, { date: formatDate(row.created_at, locale) })}><ButtonLink look="secondary" href={`/${locale}/admin/clients`}>{ui.back}</ButtonLink></PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-lg">{t.crmTitle}</h2>
          <ActionForm action={saveCrm} className="space-y-4">
            {key}
            <div className="grid gap-4 sm:grid-cols-2">
              <SelectField name="crm_status" label={t.crm} options={enums.crm} defaultValue={row.crm_status} />
              <TextField name="follow_up_date" label={t.followUp} type="date" defaultValue={row.follow_up_date ?? ''} optional />
            </div>
            <TextArea name="crm_notes" label={t.notes} hint={t.notesHelp} rows={5} defaultValue={row.crm_notes} optional />
            <SubmitButton>{ui.save}</SubmitButton>
          </ActionForm>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg">{t.details}</h2>
          <ActionForm action={saveClient} className="grid gap-4 sm:grid-cols-2">
            {key}
            <TextField name="name" label={t.business} defaultValue={row.name} />
            <SelectField name="category" label={t.category} options={enums.category} defaultValue={row.category} />
            <TextField name="full_name" label={t.client} defaultValue={row.full_name} />
            <TextField name="phone" label={t.phone} type="tel" dir="ltr" defaultValue={row.phone} />
            <TextField name="city" label={t.location} defaultValue={row.city} />
            <TextField name="region" label={business.region} defaultValue={row.region} />
            <TextField name="email" label={t.email} type="email" dir="ltr" defaultValue={row.email} wrap="sm:col-span-2" />
            <div><SubmitButton>{ui.save}</SubmitButton></div>
          </ActionForm>
        </Card>
        <Card>
          <h2 className="mb-4 text-lg">{t.subscription}</h2>
          <ActionForm action={saveSubscription} className="space-y-4">
            {key}
            <div className="grid gap-4 sm:grid-cols-3">
              <SelectField name="plan" label={t.plan} options={Object.fromEntries(plans.map((p) => [p.id, p.name]))} defaultValue={row.plan_id} />
              <SelectField name="status" label={ui.status} options={enums.subStatus} defaultValue={row.status} />
              <TextField name="until" label={t.periodEnd} type="date" defaultValue={row.until} />
            </div>
            <SubmitButton look="secondary">{ui.save}</SubmitButton>
          </ActionForm>
          <h2 className="mt-8 mb-1 text-lg">{t.credits}</h2>
          <p className="mb-4">{fill(t.balance, { n: row.credits })}</p>
          <ActionForm action={adjustCredits} resetOnOk className="space-y-4">
            {key}
            <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
              <TextField name="amount" label={t.adjust} hint={t.adjustHelp} inputMode="text" dir="ltr" />
              <TextField name="reason" label={t.reason} />
            </div>
            <SubmitButton look="secondary">{ui.save}</SubmitButton>
          </ActionForm>
        </Card>
        <div className="space-y-5">
          <Card>
            <h2 className="mb-3 text-lg">{requests.history}</h2>
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {history.length === 0 && <li className="text-ink-soft">{stats.nothing}</li>}
              {history.map((h) => (
                <li key={`${h.kind}${h.id}`}>
                  <Link href={`/${locale}/admin/${target[h.kind](h.id)}`} className="flex min-h-12 flex-wrap items-center justify-between gap-2 py-2.5 hover:text-leaf-dark">
                    <span><span className="block text-[0.9rem] text-ink-soft">{kindName[h.kind]}, {formatDate(h.created_at, locale)}</span>{h.label}</span>{h.status && <Badge tone={statusTone(h.status)}>{words[h.kind][h.status]}</Badge>}
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="mb-2 flex items-center gap-2 text-lg">{t.account} <Badge tone={statusTone(row.account)}>{enums.accountStatus[row.account]}</Badge></h2>
            {row.account === 'active' && <p className="mb-4 text-ink-soft">{t.suspendHelp}</p>}
            <ActionForm key={row.account} action={setClientAccess}>{key}<input type="hidden" name="status" value={other} /><SubmitButton look={other === 'suspended' ? 'danger' : 'primary'}>{other === 'suspended' ? t.suspend : t.reactivate}</SubmitButton></ActionForm>
          </Card>
        </div>
      </div>
    </>
  );
}
