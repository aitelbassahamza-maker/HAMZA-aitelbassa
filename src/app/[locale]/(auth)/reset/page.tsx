import { redirect } from 'next/navigation';
import { PasswordForm } from '@/components/dash/auth-forms';
import { getViewer } from '@/lib/auth';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Reset({ params }: LocaleParams) {
  const locale = await getLocale(params);
  if (!(await getViewer())) redirect(`/${locale}/forgot?error=expired`);
  return <><h1 className="mb-6 text-3xl">{appDict(locale).auth.resetTitle}</h1><PasswordForm /></>;
}
