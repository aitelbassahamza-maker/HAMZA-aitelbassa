import { redirect } from 'next/navigation';
import { LoginForm } from '@/components/dash/auth-forms';
import { Notice } from '@/components/ui/basic';
import { getViewer } from '@/lib/auth';
import { isDemo } from '@/lib/env';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Login({ params, searchParams }: LocaleParams & { searchParams: Promise<{ error?: string }> }) {
  const locale = await getLocale(params);
  if (await getViewer()) redirect(`/${locale}/enter`);
  const t = appDict(locale);
  return (
    <>
      <h1 className="mb-6 text-3xl">{t.auth.loginTitle}</h1>
      {(await searchParams).error && <div className="mb-4"><Notice tone="red">{t.errors.expired}</Notice></div>}
      <LoginForm demo={isDemo()} />
    </>
  );
}
