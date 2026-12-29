import { notFound } from 'next/navigation';
import { ReplyForm } from '@/components/dash/support-forms';
import { Thread, type Message } from '@/components/dash/thread';
import { Badge, ButtonLink, Card, PageHeader, statusTone } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { isId } from '@/lib/forms';
import { appDict, getLocale } from '@/lib/i18n/server';

export default async function Ticket({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { support: t, enums, ui } = appDict(locale);
  const { ticket, messages } = await asUser(me.id, async (sql) => ({
    ticket: (await sql<{ subject: string; status: keyof typeof enums.ticketStatus }>`select subject, status from tickets where id = ${id}`)[0],
    messages: await sql<Message>`select id::text, from_admin, body, created_at from ticket_messages where ticket_id = ${id} order by ticket_messages.id`,
  }));
  if (!ticket) notFound();
  return (
    <div className="mx-auto max-w-[46rem]">
      <PageHeader title={ticket.subject}><ButtonLink look="secondary" href={`/${locale}/app/support`}>{ui.back}</ButtonLink></PageHeader>
      <Card>
        <p className="mb-5"><Badge tone={statusTone(ticket.status)}>{enums.ticketStatus[ticket.status]}</Badge></p>
        <Thread messages={messages} locale={locale} />
        <div className="mt-6 border-t border-line pt-5">{ticket.status === 'closed' ? <p className="text-ink-soft">{t.closed}</p> : <ReplyForm ticket={id} />}</div>
      </Card>
    </div>
  );
}
