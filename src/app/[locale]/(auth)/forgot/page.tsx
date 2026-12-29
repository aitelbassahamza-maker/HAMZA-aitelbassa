import { ForgotForm } from '@/components/dash/auth-forms';
import { Notice } from '@/components/ui/basic';
import { isDemo } from '@/lib/env';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Forgot({ params, searchParams }: LocaleParams & { searchParams: Promise<{ error?: string }> }) {
  const t = appDict(await getLocale(params));
  return (
    <>
      <h1 className="text-3xl">{t.auth.forgotTitle}</h1>
      <p className="mt-2 mb-6 text-ink-soft">{t.auth.forgotLead}</p>
      {(await searchParams).error && <div className="mb-4"><Notice tone="red">{t.errors.expired}</Notice></div>}
      <ForgotForm demo={isDemo()} />
    </>
  );
}
