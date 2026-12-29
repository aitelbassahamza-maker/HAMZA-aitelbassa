import { redirect } from 'next/navigation';
import { RegisterForm } from '@/components/dash/auth-forms';
import { getViewer } from '@/lib/auth';
import { getSettings } from '@/lib/db';
import { fill } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Register({ params, searchParams }: LocaleParams & { searchParams: Promise<{ plan?: string }> }) {
  const locale = await getLocale(params);
  const { plan } = await searchParams;
  const viewer = await getViewer();
  if (viewer) redirect(viewer.role === 'client' && plan ? `/${locale}/app/billing?plan=${encodeURIComponent(plan)}` : `/${locale}/enter`);
  const t = appDict(locale).auth;
  const { trial_days } = await getSettings();
  return (
    <>
      <h1 className="text-3xl">{t.registerTitle}</h1>
      <p className="mt-2 mb-6 text-ink-soft">{fill(t.registerLead, { days: trial_days })}</p>
      <RegisterForm plan={String(plan ?? '')} />
    </>
  );
}
