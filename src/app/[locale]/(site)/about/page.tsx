import type { Metadata } from 'next';
import Image from 'next/image';
import { CallToAction } from '@/components/site/sections';
import { photos } from '@/content/photos';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: siteDict(await getLocale(params)).nav.about };
}
export default async function About({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const t = siteDict(locale).about;
  return (
    <>
      <div className="container-page py-12 md:py-16">
        <h1 className="max-w-4xl text-4xl md:text-5xl">{t.title}</h1>
        <p className="mt-5 max-w-2xl text-lg text-ink-soft">{t.lead}</p>
        <div className="mt-10 grid gap-4 md:grid-cols-[2fr_1fr]">
          <div className="relative aspect-[3/2] overflow-hidden rounded-card"><Image src={photos.tanners.src} alt="" fill priority sizes="(min-width: 768px) 66vw, 100vw" className="object-cover" /></div>
          <div className="relative hidden overflow-hidden rounded-card md:block"><Image src={photos.arganNuts.src} alt="" fill sizes="33vw" className="object-cover" /></div>
        </div>
        <div className="mt-14 grid gap-10 md:grid-cols-3">
          {t.blocks.map((b) => <section key={b.title} className="border-t-2 border-leaf pt-5"><h2 className="text-2xl">{b.title}</h2><p className="mt-3 text-ink-soft">{b.body}</p></section>)}
        </div>
      </div>
      <section className="bg-sand py-14">
        <div className="container-page grid gap-6 md:grid-cols-[1fr_2fr]">
          <h2 className="text-3xl">{t.whoTitle}</h2>
          <ul className="grid gap-x-8 gap-y-3 text-lg sm:grid-cols-2">{t.who.map((w) => <li key={w} className="border-b border-sand-line pb-3">{w}</li>)}</ul>
        </div>
      </section>
      <CallToAction locale={locale} />
    </>
  );
}
