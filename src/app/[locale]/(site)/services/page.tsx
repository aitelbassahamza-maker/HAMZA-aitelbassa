import type { Metadata } from 'next';
import Image from 'next/image';
import { TextLink, CallToAction } from '@/components/site/sections';
import { servicePhotos } from '@/components/site/service-photos';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: siteDict(await getLocale(params)).nav.services };
}
export default async function Services({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const t = siteDict(locale).services;
  return (
    <>
      <div className="container-page py-12 md:py-16">
        <h1 className="text-4xl md:text-5xl">{t.title}</h1>
        <p className="mt-3 max-w-2xl text-lg text-ink-soft">{t.lead}</p>
        <ul className="mt-12 space-y-12 md:space-y-16">
          {Object.entries(t.items).map(([slug, s], i) => (
            <li key={slug} className="grid items-center gap-6 md:grid-cols-2 md:gap-14">
              <div className={`relative aspect-[4/3] overflow-hidden rounded-card ${i % 2 ? 'md:order-2' : ''}`}>
                <Image src={servicePhotos[slug].src} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
              </div>
              <div>
                <h2 className="text-2xl md:text-3xl">{s.name}</h2>
                <p className="mt-3 text-lg text-ink-soft">{s.short}</p>
                <p className="mt-5"><TextLink href={`/${locale}/services/${slug}`}>{t.more}<span className="sr-only">: {s.name}</span></TextLink></p>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <CallToAction locale={locale} />
    </>
  );
}
