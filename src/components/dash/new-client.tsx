'use client';
import { useState } from 'react';
import { createClientAccount } from '@/lib/actions/admin';
import { ActionForm, CopyButton, SelectField, SubmitButton, TextField } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

export function NewClientForm({ words }: { words: { tempPassword: string; tempHelp: string; created: string; add: string } }) {
  const { t } = useI18n();
  const [made, setMade] = useState<{ email: string; password: string }>();
  return (
    <>
      {made && (
        <div className="mb-5 rounded-xl bg-mist p-4" role="status">
          <p className="font-medium text-forest">{words.created} <span dir="ltr">{made.email}</span></p>
          <p className="my-2 flex flex-wrap items-center gap-3">{words.tempPassword} : <code dir="ltr" className="rounded-lg bg-white px-3 py-1.5 text-lg">{made.password}</code><CopyButton small text={made.password} /></p>
          <p>{words.tempHelp}</p>
        </div>
      )}
      <ActionForm action={createClientAccount} okText={words.created} resetOnOk onOk={(s) => setMade(s.data as { email: string; password: string })} className="grid gap-4 md:grid-cols-2">
        <TextField name="business_name" label={t.auth.businessName} />
        <TextField name="full_name" label={t.auth.fullName} />
        <SelectField name="category" label={t.auth.category} options={t.enums.category} />
        <TextField name="city" label={t.auth.city} optional />
        <TextField name="phone" label={t.auth.phone} type="tel" dir="ltr" />
        <TextField name="email" label={t.auth.email} type="email" dir="ltr" autoComplete="off" />
        <div><SubmitButton>{words.add}</SubmitButton></div>
      </ActionForm>
    </>
  );
}
