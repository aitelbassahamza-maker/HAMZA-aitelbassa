'use client';
import { ActionForm, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import type { SiteDict } from '@/content/site/fr';
import { sendContact } from '@/lib/actions/public';

export function ContactForm({ t }: { t: SiteDict['contact'] }) {
  return (
    <ActionForm action={sendContact} okText={t.sent} resetOnOk className="space-y-4">
      <TextField name="name" label={t.name} autoComplete="name" required />
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField name="email" label={t.email} type="email" autoComplete="email" dir="ltr" required />
        <TextField name="phone" label={t.phone} type="tel" autoComplete="tel" dir="ltr" />
      </div>
      <TextArea name="message" label={t.message} required />
      {/* Invisible to people; robots fill it in. */}
      <input type="text" name="company_url" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      <SubmitButton>{t.send}</SubmitButton>
    </ActionForm>
  );
}
