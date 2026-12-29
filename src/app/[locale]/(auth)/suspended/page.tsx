import { redirect } from 'next/navigation';
import { ButtonLink, buttonClass } from '@/components/ui/basic';
import { logout } from '@/lib/actions/auth';
import { getViewer } from '@/lib/auth';
import { appDict, getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export default async function Suspended({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const viewer = await getViewer();
  if (viewer?.status !== 'suspended') redirect(`/${locale}/enter`);
  const t = appDict(locale).ui;
  return (
    <>
      <h1 className="text-3xl">{t.suspended}</h1>
      <p className="mt-2 mb-6 text-ink-soft">{t.suspendedText}</p>
      <div className="flex gap-3">
        <ButtonLink href={`/${locale}/contact`}>{siteDict(locale).nav.contact}</ButtonLink>
        <form action={logout}><input type="hidden" name="locale" value={locale} /><button className={buttonClass('secondary')}>{t.logout}</button></form>
      </div>
    </>
  );
}
