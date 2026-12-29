import { redirect } from 'next/navigation';
import { getViewer } from '@/lib/auth';
import { getLocale, type LocaleParams } from '@/lib/i18n/server';

/** Sends each person to their own space after login. */
export default async function Enter({ params }: LocaleParams): Promise<never> {
  const locale = await getLocale(params);
  const viewer = await getViewer();
  redirect(`/${locale}/${viewer ? (viewer.role === 'admin' ? 'admin' : 'app') : 'login'}`);
}
