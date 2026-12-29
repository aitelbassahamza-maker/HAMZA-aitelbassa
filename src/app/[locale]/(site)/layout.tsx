import Link from 'next/link';
import type { ReactNode } from 'react';
import { Header } from '@/components/site/header';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { Logo, WovenBand } from '@/components/ui/motif';
import { getViewer } from '@/lib/auth';
import { isDemo } from '@/lib/env';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export default async function SiteLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = await getLocale(params);
  const t = siteDict(locale);
  const viewer = await getViewer();
  const space = viewer && `/${locale}/${viewer.role === 'admin' ? 'admin' : 'app'}`;
  const link = (href: string, label: string) => <li key={href}><Link href={`/${locale}${href}`} className="inline-flex min-h-9 items-center hover:underline">{label}</Link></li>;
  return (
    <>
      {isDemo() && <p className="bg-amber-soft px-4 py-1.5 text-center text-[0.9rem] text-amber">{t.demoBar}</p>}
      <Header locale={locale} t={t.nav} space={space} />
      <main id="main">{children}</main>
      <footer className="bg-forest text-mist">
        <WovenBand className="opacity-60" />
        <div className="container-page grid gap-10 py-12 md:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Logo onDark />
            <p className="mt-4 max-w-xs">{t.footer.tagline}</p>
            <div className="mt-5 -ms-2.5"><LanguageSwitch onDark /></div>
          </div>
          <nav aria-label={t.footer.explore}>
            <h2 className="mb-2 text-base text-white">{t.footer.explore}</h2>
            <ul>{link('/services', t.nav.services)}{link('/pricing', t.nav.pricing)}{link('/about', t.nav.about)}{link('/contact', t.nav.contact)}</ul>
          </nav>
          <nav aria-label={t.footer.legal}>
            <h2 className="mb-2 text-base text-white">{t.footer.legal}</h2>
            <ul>{link('/privacy', t.footer.privacy)}{link('/credits', t.footer.credits)}</ul>
          </nav>
        </div>
        <p className="container-page pb-8 text-[0.92rem]">© {new Date().getFullYear()} Coop Digital Boost. {t.footer.rights}</p>
      </footer>
    </>
  );
}
