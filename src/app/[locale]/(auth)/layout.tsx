import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { LanguageSwitch } from '@/components/ui/language-switch';
import { Logo, PixelEdge } from '@/components/ui/motif';
import { photos } from '@/content/photos';
import { getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function AuthLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = await getLocale(params);
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col px-5 py-5 md:px-10">
        <div className="flex flex-wrap items-center justify-between gap-2"><Link href={`/${locale}`}><Logo /></Link><LanguageSwitch /></div>
        <main className="mx-auto w-full max-w-[27rem] py-10 lg:my-auto">{children}</main>
      </div>
      <div className="relative hidden lg:block">
        <Image src={photos.market.src} alt="" fill priority sizes="50vw" className="object-cover" />
        <PixelEdge className="absolute inset-y-0 -start-px h-full" />
      </div>
    </div>
  );
}
