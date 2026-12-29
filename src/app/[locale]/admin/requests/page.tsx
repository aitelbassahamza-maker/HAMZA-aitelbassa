import Link from 'next/link';
import type { ReactNode } from 'react';
import { Badge, Card, Empty, PageHeader, statusTone } from '@/components/ui/basic';
import { ActionForm, SelectField, SubmitButton } from '@/components/ui/form';
import { handleMessage, updateAppointment, updateService } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { formatDate, list, pick, type Localized } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Requests({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { requests: t }, enums, ui } = appDict(locale);
  const data = await asSystem(async (sql) => ({
    websites: await sql<{ id: string; business_name: string; client: string; website_type: keyof typeof enums.websiteType; status: keyof typeof enums.requestStatus; created_at: string }>`
      select r.id, r.business_name, c.name as client, r.website_type, r.status, r.created_at from website_requests r join cooperatives c on c.id = r.cooperative_id order by r.status in ('delivered', 'cancelled'), r.created_at desc limit 100`,
    services: await sql<{ id: string; coop: string; client: string; phone: string; name: Localized; message: string; status: keyof typeof enums.serviceStatus; created_at: string }>`
      select r.id, c.id as coop, c.name as client, p.phone, o.name, r.message, r.status, r.created_at from service_requests r join service_offers o on o.id = r.offer_id join cooperatives c on c.id = r.cooperative_id join profiles p on p.id = c.owner_id order by r.status in ('done', 'cancelled'), r.created_at desc limit 100`,
    appointments: await sql<{ id: string; coop: string; client: string; phone: string; topic: string; date: string; preferred_slot: keyof typeof enums.slot; channel: keyof typeof enums.channel; status: keyof typeof enums.appointmentStatus }>`
      select a.id, c.id as coop, c.name as client, p.phone, a.topic, a.preferred_date::text as date, a.preferred_slot, a.channel, a.status from appointments a join cooperatives c on c.id = a.cooperative_id join profiles p on p.id = c.owner_id order by a.status in ('done', 'cancelled'), a.preferred_date limit 100`,
    messages: await sql<{ id: string; name: string; email: string; phone: string; message: string; handled: boolean; created_at: string }>`select * from contact_messages order by handled, created_at desc limit 100`,
  }));
  const section = (id: string, title: string, rows: ReactNode[]) => (
    <section id={id} className="mb-9 scroll-mt-20"><h2 className="mb-3 text-xl">{title}</h2>{rows.length === 0 ? <Empty>{t.empty}</Empty> : <Card className="py-1 md:py-1"><ul className="divide-y divide-line">{rows}</ul></Card>}</section>
  );
  const status = (action: typeof updateService, id: string, options: Record<string, string>, value: string) => (
    <ActionForm key={value} action={action} className="flex flex-wrap items-end gap-2"><input type="hidden" name="id" value={id} /><SelectField name="status" label={ui.status} options={options} defaultValue={value} /><SubmitButton look="secondary">{t.update}</SubmitButton></ActionForm>
  );
  const who = (r: { coop: string; client: string; phone: string }) => <><Link href={`/${locale}/admin/clients/${r.coop}`} className="font-medium text-forest hover:underline">{r.client}</Link> {r.phone && <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} dir="ltr" className="text-ink-soft hover:underline">{r.phone}</a>}</>;
  return (
    <>
      <PageHeader title={t.title} />
      {section('websites', t.websites, data.websites.map((r) => (
        <li key={r.id}><Link href={`/${locale}/admin/requests/${r.id}`} className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-3 hover:text-leaf-dark">
          <span><span className="block font-medium">{r.business_name}</span><span className="text-ink-soft">{list(locale, r.client, enums.websiteType[r.website_type], formatDate(r.created_at, locale))}</span></span><Badge tone={statusTone(r.status)}>{enums.requestStatus[r.status]}</Badge>
        </Link></li>
      )))}
      {section('services', t.services, data.services.map((r) => (
        <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div className="min-w-0 max-w-xl"><p>{who(r)}</p><p>{list(locale, pick(r.name, locale), formatDate(r.created_at, locale))}</p>{r.message && <p className="break-words whitespace-pre-line text-ink-soft">{r.message}</p>}</div>{status(updateService, r.id, enums.serviceStatus, r.status)}</li>
      )))}
      {section('appointments', t.appointments, data.appointments.map((r) => (
        <li key={r.id} className="flex flex-wrap items-center justify-between gap-4 py-4"><div className="min-w-0 max-w-xl"><p>{who(r)}</p><p className="break-words">{r.topic}</p><p className="text-ink-soft">{list(locale, formatDate(r.date, locale), enums.slot[r.preferred_slot], enums.channel[r.channel])}</p></div>{status(updateAppointment, r.id, enums.appointmentStatus, r.status)}</li>
      )))}
      {section('messages', t.messages, data.messages.map((r) => (
        <li key={r.id} className="flex flex-wrap items-start justify-between gap-4 py-4"><div className="min-w-0 max-w-xl"><p className="font-medium text-forest">{r.name}</p><p className="text-ink-soft"><a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a> <span dir="ltr">{r.phone}</span> {formatDate(r.created_at, locale)}</p><p className="mt-1 break-words whitespace-pre-line">{r.message}</p></div>
          {r.handled ? <Badge tone="green">{t.handled}</Badge> : <ActionForm action={handleMessage}><input type="hidden" name="id" value={r.id} /><SubmitButton look="secondary">{t.markHandled}</SubmitButton></ActionForm>}</li>
      )))}
    </>
  );
}
