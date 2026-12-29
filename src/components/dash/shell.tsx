'use client';
import { LogOut, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { Icon } from '@/components/ui/icons';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { Logo } from '@/components/ui/motif';
import { logout } from '@/lib/actions/auth';
import { useI18n } from '@/lib/i18n/client';

export type NavItem = { key: string; href: string; label: string; count?: number };

/** Side menu on large screens; on phones a bottom bar with the four main places plus a full menu. */
export function Shell({ items, main, who, demoBar, children }: { items: NavItem[]; main: string[]; who: { name: string; detail: string }; demoBar?: string; children: ReactNode }) {
  const { t, locale } = useI18n();
  const path = usePathname();
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === path;
  const root = items[0].href;
  const active = (href: string) => (href === root ? path === href : path.startsWith(href));

  const list = (
    <ul className="space-y-0.5">
      {items.map((item) => (
        <li key={item.key}>
          <Link href={item.href} aria-current={active(item.href) ? 'page' : undefined}
            className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-ink hover:bg-mist aria-[current=page]:bg-forest aria-[current=page]:font-medium aria-[current=page]:text-white">
            <Icon name={item.key} className="size-5 shrink-0" /><span className="grow">{item.label}</span>
            {!!item.count && <span className="min-w-6 rounded-full bg-amber-soft px-1.5 text-center text-[0.85rem] font-medium text-amber">{item.count}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
  const foot = (
    <div className="border-t border-line pt-4">
      <p className="px-3 font-medium text-forest">{who.name}</p>
      <p className="truncate px-3 text-[0.92rem] text-ink-soft">{who.detail}</p>
      <div className="mt-2 px-1"><LanguageSwitch /></div>
      <form action={logout}>
        <input type="hidden" name="locale" value={locale} />
        <button className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 hover:bg-mist"><LogOut className="flip-rtl size-5" aria-hidden />{t.ui.logout}</button>
      </form>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[17rem_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto border-e border-line bg-white p-4 lg:flex">
        <Link href={`/${locale}`} className="px-2 pt-1"><Logo /></Link>
        <nav className="grow" aria-label={t.ui.menu}>{list}</nav>
        {foot}
      </aside>

      <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-white px-4 lg:hidden">
        <Link href={root}><Logo /></Link>
        <button type="button" onClick={() => setOpenAt(open ? null : path)} aria-expanded={open} aria-controls="app-menu" className="inline-flex size-12 items-center justify-center rounded-xl text-forest hover:bg-mist">
          {open ? <X aria-hidden /> : <Menu aria-hidden />}<span className="sr-only">{open ? t.ui.close : t.ui.menu}</span>
        </button>
      </header>
      {open && <div id="app-menu" className="fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-white p-4 pb-10 lg:hidden"><nav aria-label={t.ui.menu}>{list}</nav><div className="mt-4">{foot}</div></div>}

      <div className="min-w-0 bg-[#fbfaf6] pb-24 lg:pb-0">
        {demoBar && <p className="bg-amber-soft px-4 py-1.5 text-center text-[0.9rem] text-amber">{demoBar}</p>}
        <main className="mx-auto w-full max-w-[70rem] px-4 py-7 md:px-8 md:py-10">{children}</main>
      </div>

      <nav aria-label={t.ui.menu} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] lg:hidden">
        {items.filter((i) => main.includes(i.key)).map((item) => (
          <Link key={item.key} href={item.href} aria-current={active(item.href) ? 'page' : undefined}
            className="flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-center text-[0.78rem] leading-tight text-ink-soft aria-[current=page]:font-medium aria-[current=page]:text-leaf-dark">
            <Icon name={item.key} className="size-6" />{item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
