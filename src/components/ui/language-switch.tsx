'use client';
import { usePathname } from 'next/navigation';
import { localeNames, locales } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/client';

export function LanguageSwitch({ onDark = false }: { onDark?: boolean }) {
  const { locale } = useI18n();
  const rest = usePathname().replace(/^\/[a-z]{2}(?=\/|$)/, '');
  return (
    <ul className="flex items-center gap-1 text-[0.95rem]">
      {locales.map((l) => (
        <li key={l}>
          {/* A full page load: the direction and language of the whole document change. */}
          <a href={`/${l}${rest}`} lang={l} hrefLang={l} aria-current={l === locale ? 'true' : undefined}
            className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-2.5 ${onDark ? 'text-white hover:bg-forest-soft' : 'text-ink hover:bg-mist'} ${l === locale ? 'font-semibold underline decoration-2 underline-offset-8' : ''}`}>
            {l === 'ar' ? localeNames.ar : <><span className="sr-only">{localeNames[l]}</span><span aria-hidden>{l.toUpperCase()}</span></>}
          </a>
        </li>
      ))}
    </ul>
  );
}
