'use client';
import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ButtonLink } from '@/components/ui/basic';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { Logo } from '@/components/ui/motif';
import type { SiteDict } from '@/content/site/fr';

export function Header({ locale, t, space }: { locale: string; t: SiteDict['nav']; space: string | null }) {
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path; // following a link closes the menu
  const links = [['services', t.services], ['pricing', t.pricing], ['about', t.about], ['contact', t.contact]] as const;
  const items = links.map(([slug, label]) => {
    const href = `/${locale}/${slug}`;
    return <Link key={slug} href={href} aria-current={path.startsWith(href) ? 'page' : undefined} className="flex min-h-11 items-center rounded-lg px-3 text-forest hover:bg-mist aria-[current=page]:font-semibold">{label}</Link>;
  });
  const account = space
    ? <ButtonLink href={space} small>{t.dashboard}</ButtonLink>
    : <><ButtonLink href={`/${locale}/login`} look="quiet" small>{t.login}</ButtonLink><ButtonLink href={`/${locale}/register`} small>{t.start}</ButtonLink></>;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:start-3 focus:top-3 focus:z-50 focus:bg-white focus:p-3">{t.skip}</a>
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-4">
        <Link href={`/${locale}`} aria-label={`Coop Digital Boost, ${t.home}`}><Logo large /></Link>
        <nav className="hidden items-center gap-1 xl:flex" aria-label={t.menu}>{items}</nav>
        <div className="hidden items-center gap-2 xl:flex"><LanguageSwitch />{account}</div>
        <button type="button" onClick={() => setOpenAt(open ? null : path)} aria-expanded={open} aria-controls="mobile-menu"
          className="inline-flex size-12 items-center justify-center rounded-xl text-forest hover:bg-mist xl:hidden">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}<span className="sr-only">{open ? t.close : t.menu}</span>
        </button>
      </div>
      {open && (
        <div id="mobile-menu" className="container-page border-t border-line pt-3 pb-5 xl:hidden">
          <nav className="grid text-lg" aria-label={t.menu}>{items}</nav>
          <div className="mt-3 flex flex-wrap items-center gap-2">{account}</div>
          <div className="mt-3"><LanguageSwitch /></div>
        </div>
      )}
    </header>
  );
}
