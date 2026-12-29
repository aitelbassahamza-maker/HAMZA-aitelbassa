import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Thread, type Message } from '@/components/dash/thread';
import { Badge, ButtonLink, Card, PageHeader, statusTone } from '@/components/ui/basic';
import { ActionForm, SubmitButton, TextArea } from '@/components/ui/form';
import { answerTicket, setTicketStatus } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { isId } from '@/lib/forms';
import { appDict, getLocale } from '@/lib/i18n/server';

export default async function AdminTicket({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { admin: { support: t }, enums, ui } = appDict(locale);
  const { ticket, messages } = await asSystem(async (sql) => ({
    ticket: (await sql<{ subject: string; status: keyof typeof enums.ticketStatus; coop: string; client: string; person: string }>`select t.subject, t.status, c.id as coop, c.name as client, p.full_name as person from tickets t join cooperatives c on c.id = t.cooperative_id join profiles p on p.id = c.owner_id where t.id = ${id}`)[0],
    messages: await sql<Message>`select id::text, from_admin, body, created_at from ticket_messages where ticket_id = ${id} order by ticket_messages.id`,
  }));
  if (!ticket) notFound();
  const closed = ticket.status === 'closed';
  return (
    <div className="mx-auto max-w-[46rem]">
      <PageHeader title={ticket.subject}><ButtonLink look="secondary" href={`/${locale}/admin/support`}>{ui.back}</ButtonLink></PageHeader>
      <Card>
        <p className="mb-5 flex flex-wrap items-center gap-3"><Link href={`/${locale}/admin/clients/${ticket.coop}`} className="font-medium text-leaf-dark underline underline-offset-4">{ticket.client}</Link><Badge tone={statusTone(ticket.status)}>{enums.ticketStatus[ticket.status]}</Badge></p>
        <Thread messages={messages} locale={locale} clientName={ticket.person} />
        <div className="mt-6 space-y-4 border-t border-line pt-5">
          {!closed && <ActionForm action={answerTicket} okText={ui.sent} resetOnOk className="space-y-3"><input type="hidden" name="ticket" value={id} /><TextArea name="message" label={t.reply} maxLength={3000} /><SubmitButton>{ui.send}</SubmitButton></ActionForm>}
          <ActionForm key={ticket.status} action={setTicketStatus}><input type="hidden" name="id" value={id} /><input type="hidden" name="status" value={closed ? 'open' : 'closed'} /><SubmitButton look="quiet">{closed ? t.reopen : t.close}</SubmitButton></ActionForm>
        </div>
      </Card>
    </div>
  );
}
