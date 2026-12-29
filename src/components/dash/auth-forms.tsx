'use client';
import Link from 'next/link';
import { useState } from 'react';
import { demoLogin, forgotPassword, login, register, setPassword } from '@/lib/actions/auth';
import { ActionForm, SelectField, SubmitButton, TextField } from '@/components/ui/form';
import { Notice } from '@/components/ui/basic';
import { useI18n } from '@/lib/i18n/client';

const link = 'font-medium text-leaf-dark underline underline-offset-4';

export function LoginForm({ demo }: { demo: boolean }) {
  const { t, locale } = useI18n();
  return (
    <>
      <ActionForm action={login} className="space-y-4">
        <TextField name="email" label={t.auth.email} type="email" autoComplete="email" dir="ltr" />
        <TextField name="password" label={t.auth.password} type="password" autoComplete="current-password" dir="ltr" />
        <SubmitButton className="w-full">{t.auth.login}</SubmitButton>
      </ActionForm>
      <p className="mt-4"><Link href={`/${locale}/forgot`} className={link}>{t.auth.forgot}</Link></p>
      <p className="mt-2 text-ink-soft">{t.auth.noAccount} <Link href={`/${locale}/register`} className={link}>{t.auth.createAccount}</Link></p>
      {demo && (
        <section className="mt-8 rounded-card bg-amber-soft p-4">
          <h2 className="mb-3 text-base text-amber">{t.auth.demoTitle}</h2>
          <div className="flex flex-wrap gap-2">
            {(['client', 'admin'] as const).map((who) => (
              <ActionForm key={who} action={demoLogin}>
                <input type="hidden" name="who" value={who} />
                <SubmitButton look="light" small>{who === 'client' ? t.auth.demoClient : t.auth.demoAdmin}</SubmitButton>
              </ActionForm>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

export function RegisterForm({ plan }: { plan: string }) {
  const { t, locale } = useI18n();
  const [sent, setSent] = useState(false);
  if (sent) return <Notice tone="green">{t.auth.confirmEmail}</Notice>;
  return (
    <>
      <ActionForm action={register} className="space-y-4" onOk={() => setSent(true)}>
        <input type="hidden" name="plan" value={plan} />
        <TextField name="full_name" label={t.auth.fullName} autoComplete="name" />
        <TextField name="business_name" label={t.auth.businessName} autoComplete="organization" />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField name="category" label={t.auth.category} options={t.enums.category} placeholder={t.ui.choose} />
          <TextField name="city" label={t.auth.city} autoComplete="address-level2" />
        </div>
        <TextField name="phone" label={t.auth.phone} type="tel" autoComplete="tel" dir="ltr" />
        <TextField name="email" label={t.auth.email} type="email" autoComplete="email" dir="ltr" />
        <TextField name="password" label={t.auth.password} type="password" autoComplete="new-password" hint={t.auth.passwordHelp} dir="ltr" />
        <p className="text-[0.94rem] text-ink-soft">{t.auth.accept} <Link href={`/${locale}/privacy`} className={link} target="_blank">↗</Link></p>
        <SubmitButton className="w-full">{t.auth.createAccount}</SubmitButton>
      </ActionForm>
      <p className="mt-4 text-ink-soft">{t.auth.hasAccount} <Link href={`/${locale}/login`} className={link}>{t.auth.login}</Link></p>
    </>
  );
}

export function ForgotForm({ demo }: { demo: boolean }) {
  const { t, locale } = useI18n();
  return (
    <>
      <ActionForm action={forgotPassword} okText={demo ? t.auth.linkSentDemo : t.auth.linkSent} className="space-y-4">
        <TextField name="email" label={t.auth.email} type="email" autoComplete="email" dir="ltr" />
        <SubmitButton className="w-full">{t.auth.sendLink}</SubmitButton>
      </ActionForm>
      <p className="mt-4"><Link href={`/${locale}/login`} className={link}>{t.ui.back}</Link></p>
    </>
  );
}

export function PasswordForm({ stay }: { stay?: boolean }) {
  const { t } = useI18n();
  return (
    <ActionForm action={setPassword} className="space-y-4" resetOnOk>
      {stay && <input type="hidden" name="stay" value="1" />}
      <TextField name="password" label={t.auth.newPassword} type="password" autoComplete="new-password" hint={t.auth.passwordHelp} dir="ltr" />
      <TextField name="repeat" label={t.auth.repeatPassword} type="password" autoComplete="new-password" dir="ltr" />
      <SubmitButton look={stay ? 'secondary' : 'primary'}>{stay ? t.ui.save : t.auth.setPassword}</SubmitButton>
    </ActionForm>
  );
}
