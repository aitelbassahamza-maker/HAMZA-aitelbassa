'use client';
import { openTicket, replyTicket, requestAppointment } from '@/lib/actions/client';
import { ActionForm, ChoiceField, SelectField, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

export function TicketForm() {
  const { t } = useI18n();
  return (
    <ActionForm action={openTicket} className="space-y-4">
      <SelectField name="topic" label={t.support.topic} options={t.enums.ticketTopic} />
      <TextField name="subject" label={t.support.subject} maxLength={150} />
      <TextArea name="message" label={t.support.message} maxLength={3000} />
      <SubmitButton>{t.support.send}</SubmitButton>
    </ActionForm>
  );
}

export function ReplyForm({ ticket }: { ticket: string }) {
  const { t } = useI18n();
  return (
    <ActionForm action={replyTicket} okText={t.ui.sent} resetOnOk className="space-y-3">
      <input type="hidden" name="ticket" value={ticket} />
      <TextArea name="message" label={t.support.reply} rows={3} maxLength={3000} />
      <SubmitButton>{t.support.send}</SubmitButton>
    </ActionForm>
  );
}

export function AppointmentForm({ tomorrow }: { tomorrow: string }) {
  const { t } = useI18n();
  const s = t.support;
  return (
    <ActionForm action={requestAppointment} okText={s.apSent} resetOnOk className="space-y-5">
      <TextField name="topic" label={s.apTopic} maxLength={300} />
      <TextField name="date" label={s.apDate} type="date" min={tomorrow} />
      <ChoiceField name="slot" label={s.apSlot} options={t.enums.slot} defaultValue="morning" columns="grid-cols-1 sm:grid-cols-3" />
      <ChoiceField name="channel" label={s.apChannel} options={t.enums.channel} defaultValue="phone" columns="grid-cols-1 sm:grid-cols-3" />
      <SubmitButton>{s.apSend}</SubmitButton>
    </ActionForm>
  );
}
