'use client';
import { saveAccount, saveBusiness } from '@/lib/actions/client';
import { ActionForm, ImageField, SelectField, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

export function BusinessForm({ coop, profile: p }: { coop: { name: string; category: string; city: string; region: string }; profile: Record<string, string> }) {
  const { t } = useI18n();
  const b = t.business;
  return (
    <ActionForm action={saveBusiness} className="space-y-5">
      <ImageField name="logo" label={b.logo} current={p.logo_file_id ? `/api/files/${p.logo_file_id}` : undefined} />
      <TextField name="name" label={t.auth.businessName} defaultValue={coop.name} />
      <SelectField name="category" label={t.auth.category} options={t.enums.category} defaultValue={coop.category} />
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField name="city" label={t.auth.city} defaultValue={coop.city} />
        <TextField name="region" label={b.region} defaultValue={coop.region} optional />
      </div>
      <TextArea name="description" label={b.description} hint={b.descriptionHelp} defaultValue={p.description} optional />
      <TextArea name="products_summary" label={b.products} rows={2} defaultValue={p.products_summary} optional />
      <TextField name="target_audience" label={b.target} defaultValue={p.target_audience} optional />
      <TextField name="whatsapp" label={b.whatsapp} type="tel" dir="ltr" defaultValue={p.whatsapp} optional />
      <TextField name="facebook" label={b.facebook} inputMode="url" dir="ltr" defaultValue={p.facebook} optional />
      <TextField name="instagram" label={b.instagram} inputMode="url" dir="ltr" defaultValue={p.instagram} optional />
      <TextField name="website" label={b.website} inputMode="url" dir="ltr" defaultValue={p.website} optional />
      <SubmitButton>{t.ui.save}</SubmitButton>
    </ActionForm>
  );
}

export function AccountForm({ name, phone, email }: { name: string; phone: string; email: string }) {
  const { t } = useI18n();
  return (
    <ActionForm action={saveAccount} className="space-y-4">
      <TextField name="full_name" label={t.auth.fullName} defaultValue={name} autoComplete="name" />
      <TextField name="phone" label={t.auth.phone} type="tel" dir="ltr" defaultValue={phone} autoComplete="tel" />
      <p className="text-ink-soft"><span className="block font-medium text-forest">{t.auth.email}</span><span dir="ltr">{email}</span></p>
      <SubmitButton look="secondary">{t.ui.save}</SubmitButton>
    </ActionForm>
  );
}
