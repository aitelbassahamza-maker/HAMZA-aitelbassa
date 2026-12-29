import Link from 'next/link';
import { AppointmentForm, TicketForm } from '@/components/dash/support-forms';
import { Badge, buttonClass, Card, Disclosure, Empty, PageHeader, statusTone } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser, getSettings } from '@/lib/db';
import { formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export default async function Support({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { support: t, enums } = appDict(locale);
  const { whatsapp_number } = await getSettings();
  const { tickets, appointments, tomorrow } = await asUser(me.id, async (sql) => ({
    tickets: await sql<{ id: string; subject: string; status: keyof typeof enums.ticketStatus; updated_at: string }>`select id, subject, status, updated_at from tickets order by updated_at desc limit 50`,
    appointments: await sql<{ id: string; topic: string; date: string; preferred_slot: keyof typeof enums.slot; status: keyof typeof enums.appointmentStatus }>`select id, topic, preferred_date::text as date, preferred_slot, status from appointments order by preferred_date desc limit 20`,
    tomorrow: (await sql<{ d: string }>`select (current_date + 1)::text as d`)[0].d,
  }));
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />
      <Card className="mb-5 flex flex-wrap items-center justify-between gap-4 bg-mist">
        <div><h2 className="text-lg">WhatsApp</h2><p>{whatsapp_number ? t.whatsappHelp : t.whatsappMissing}</p></div>
        {whatsapp_number && <a href={`https://wa.me/${whatsapp_number}`} target="_blank" rel="noreferrer" className={buttonClass()}>{t.whatsapp}</a>}
      </Card>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card><h2 className="mb-4 text-lg">{t.newTicket}</h2><TicketForm /></Card>
        <Card>
          <h2 className="mb-3 text-lg">{t.myTickets}</h2>
          {tickets.length === 0 ? <Empty>{t.noTickets}</Empty> : (
            <ul className="divide-y divide-line">
              {tickets.map((x) => (
                <li key={x.id}><Link href={`/${locale}/app/support/${x.id}`} className="flex min-h-14 flex-wrap items-center justify-between gap-2 py-2.5 hover:text-leaf-dark">
                  <span><span className="block font-medium">{x.subject}</span><span className="text-[0.92rem] text-ink-soft">{formatDate(x.updated_at, locale)}</span></span><Badge tone={statusTone(x.status)}>{enums.ticketStatus[x.status]}</Badge>
                </Link></li>
              ))}
            </ul>
          )}
        </Card>
        <Card id="appointments" className="scroll-mt-20"><h2 className="text-lg">{t.appointment}</h2><p className="mt-1 mb-4 text-ink-soft">{t.appointmentHelp}</p><AppointmentForm tomorrow={tomorrow} /></Card>
        <div className="space-y-5">
          {appointments.length > 0 && (
            <Card>
              <h2 className="mb-3 text-lg">{t.myAppointments}</h2>
              <ul className="divide-y divide-line">{appointments.map((a) => <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 py-3"><span><span className="block font-medium">{a.topic}</span><span className="text-[0.92rem] text-ink-soft">{list(locale, formatDate(a.date, locale), enums.slot[a.preferred_slot])}</span></span><Badge tone={statusTone(a.status)}>{enums.appointmentStatus[a.status]}</Badge></li>)}</ul>
            </Card>
          )}
          <Card><h2 className="mb-2 text-lg">{t.faq}</h2><div className="divide-y divide-line">{siteDict(locale).faq.items.map((f) => <Disclosure key={f.q} title={f.q} className="py-3"><p className="text-ink-soft">{f.a}</p></Disclosure>)}</div></Card>
        </div>
      </div>
    </>
  );
}
