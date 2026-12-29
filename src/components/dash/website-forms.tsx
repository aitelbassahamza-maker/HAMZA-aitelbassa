'use client';
import { useState } from 'react';
import { requestService, requestWebsite } from '@/lib/actions/client';
import { ActionForm, ChoiceField, ImageField, SelectField, Steps, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

type Defaults = { business: string; category: string; products: string; description: string; name: string; phone: string; email: string; logo?: string; type?: string };

export function WebsiteForm({ values: v }: { values: Defaults }) {
  const { t, locale } = useI18n();
  const w = t.websites;
  return (
    <ActionForm action={requestWebsite} className="card max-w-2xl p-5 md:p-7">
      <Steps names={[w.s1, w.s2, w.s3]} submit={w.submit}>
        {[
          <div key="1" className="space-y-6">
            <ChoiceField name="website_type" label={w.type} options={t.enums.websiteType} help={t.enums.websiteTypeHelp} columns="sm:grid-cols-2" defaultValue={v.type} required />
            <ChoiceField name="site_language" label={w.language} options={t.enums.siteLanguage} defaultValue={locale} required />
          </div>,
          <div key="2" className="space-y-5">
            <TextField name="business_name" label={w.businessName} defaultValue={v.business} required maxLength={120} />
            <SelectField name="category" label={w.category} options={t.enums.category} defaultValue={v.category} />
            <TextArea name="products" label={w.products} rows={3} defaultValue={v.products} required maxLength={1500} />
            <TextArea name="description" label={w.description} defaultValue={v.description} required maxLength={3000} />
            <ImageField name="logo" label={w.logo} current={v.logo} />
          </div>,
          <div key="3" className="space-y-5">
            <TextField name="contact_name" label={w.contactName} defaultValue={v.name} required maxLength={120} autoComplete="name" />
            <TextField name="contact_phone" label={w.contactPhone} type="tel" dir="ltr" defaultValue={v.phone} required autoComplete="tel" />
            <TextField name="contact_email" label={w.contactEmail} type="email" dir="ltr" defaultValue={v.email} required autoComplete="email" />
            <p className="text-ink-soft">{w.after}</p>
          </div>,
        ]}
      </Steps>
    </ActionForm>
  );
}

export function ServiceForm({ offer }: { offer: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  if (!open) return <button type="button" onClick={() => setOpen(true)} className="mt-3 min-h-10 font-medium text-leaf-dark underline underline-offset-4">{t.websites.askService}</button>;
  return (
    <ActionForm action={requestService} okText={t.websites.serviceSent} resetOnOk className="mt-3 space-y-3">
      <input type="hidden" name="offer" value={offer} />
      <TextArea name="message" label={t.websites.message} rows={3} optional />
      <SubmitButton small>{t.ui.send}</SubmitButton>
    </ActionForm>
  );
}
