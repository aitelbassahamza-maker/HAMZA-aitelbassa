import { Badge, Card, PageHeader } from '@/components/ui/basic';
import { ActionForm, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { saveSettings } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { hasAi, isDemo } from '@/lib/env';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Settings({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { settings: t }, ui } = appDict(locale);
  const [s] = await asSystem((sql) => sql<Record<string, string>>`select * from settings`);
  const links = [[t.db, isDemo() ? t.demo : t.connected, !isDemo()], [t.ai, hasAi() ? t.connected : t.demo, hasAi()], [t.payments, t.manual, false], [t.ads, t.off, false]] as const;
  return (
    <>
      <PageHeader title={t.title} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.7fr_1fr]">
        <Card>
          <ActionForm action={saveSettings} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField name="whatsapp" label={t.whatsapp} hint={t.whatsappHelp} dir="ltr" defaultValue={s.whatsapp_number} optional /><TextField name="phone" label={t.phone} type="tel" dir="ltr" defaultValue={s.contact_phone} optional />
              <TextField name="email" label={t.email} type="email" dir="ltr" defaultValue={s.contact_email} optional /><TextField name="address" label={t.address} defaultValue={s.contact_address} optional />
            </div>
            <TextArea name="payment" label={t.payment} hint={t.paymentHelp} defaultValue={s.payment_instructions} optional />
            <TextArea name="legal" label={t.legal} hint={t.legalHelp} rows={3} defaultValue={s.company_legal} optional />
            <div className="grid gap-5 sm:grid-cols-2"><TextField name="trial_days" label={t.trialDays} type="number" min="0" defaultValue={s.trial_days} /><TextField name="trial_credits" label={t.trialCredits} type="number" min="0" defaultValue={s.trial_credits} /></div>
            <SubmitButton>{ui.save}</SubmitButton>
          </ActionForm>
        </Card>
        <Card><h2 className="mb-3 text-lg">{t.connections}</h2><ul className="divide-y divide-line">{links.map(([k, v, on]) => <li key={k} className="flex flex-wrap items-center justify-between gap-2 py-3"><span>{k}</span><Badge tone={on ? 'green' : 'amber'}>{v}</Badge></li>)}</ul></Card>
      </div>
    </>
  );
}
