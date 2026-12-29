import '@fontsource-variable/readex-pro';
import '../globals.css';
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { env } from '@/lib/env';
import { dirOf, locales } from '@/lib/i18n/config';
import { clientDict, getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';
import { I18nProvider } from '@/lib/i18n/client';

// Prices, settings and sessions come from the database on every visit.
export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const locale = await getLocale(params);
  const { meta } = siteDict(locale);
  return {
    metadataBase: new URL(env.siteUrl),
    icons: { icon: '/icon.png', apple: '/apple-icon.png' },
    title: { default: meta.title, template: '%s | Coop Digital Boost' },
    description: meta.description,
    alternates: { languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])) },
    openGraph: { title: meta.title, description: meta.description, images: ['/brand/share.png'], locale },
  };
}
export const viewport: Viewport = { themeColor: '#003d49' };

export default async function RootLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = await getLocale(params);
  const t = clientDict(locale);
  return (
    <html lang={locale} dir={dirOf(locale)}>
      <body className="min-h-dvh bg-white antialiased">
        <I18nProvider locale={locale} t={t}>{children}</I18nProvider>
      </body>
    </html>
  );
}
