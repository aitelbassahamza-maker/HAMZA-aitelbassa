import { Check } from 'lucide-react';
import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { CallToAction, TextLink } from '@/components/site/sections';
import { servicePhotos } from '@/components/site/service-photos';
import { ButtonLink } from '@/components/ui/basic';
import { PixelEdge } from '@/components/ui/motif';
import type { SiteDict } from '@/content/site/fr';
import { getViewer } from '@/lib/auth';
import { getLocale, siteDict } from '@/lib/i18n/server';

type Props = { params: Promise<{ locale: string; slug: string }> };
type Slug = keyof SiteDict['services']['items'];
const modules: Record<Slug, string> = { 'contenu-ia': 'studio', publicite: 'ads', 'site-ecommerce': 'websites', formation: 'training', 'audit-conseil': 'audit' };

async function load(params: Props['params']) {
  const locale = await getLocale(params);
  const { slug } = await params;
  const t = siteDict(locale).services;
  if (!Object.hasOwn(t.items, slug)) notFound();
  return { locale, slug: slug as Slug, t, s: t.items[slug as Slug] };
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { s } = await load(params);
  return { title: s.name, description: s.short };
}

export default async function Service({ params }: Props) {
  const { locale, slug, t, s } = await load(params);
  const viewer = await getViewer();
  return (
    <>
      <section className="relative overflow-hidden bg-sand">
        <div className="container-page grid md:min-h-[30rem] md:grid-cols-2 md:items-center">
          <div className="py-12 md:pe-12">
            <p className="mb-4"><TextLink href={`/${locale}/services`}>{t.back}</TextLink></p>
            <h1 className="text-4xl md:text-5xl">{s.name}</h1>
            <p className="mt-4 text-lg text-ink-soft">{s.lead}</p>
            <ButtonLink href={viewer?.role === 'client' ? `/${locale}/app/${modules[slug]}` : `/${locale}/register`} className="mt-7">{s.cta}</ButtonLink>
          </div>
        </div>
        <div className="relative h-72 md:absolute md:inset-y-0 md:start-1/2 md:end-0 md:h-auto">
          <Image src={servicePhotos[slug].src} alt="" fill priority sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          <PixelEdge color="#f3ecdf" className="absolute inset-y-0 -start-px hidden h-full md:block" />
        </div>
      </section>
      <div className="container-page grid gap-12 py-16 md:grid-cols-2 md:py-20">
        <section>
          <h2 className="text-2xl md:text-3xl">{t.what}</h2>
          <ul className="mt-6 space-y-4 text-lg">
            {s.points.map((p) => <li key={p} className="flex gap-3"><Check className="mt-1 size-5 shrink-0 text-leaf" aria-hidden />{p}</li>)}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl md:text-3xl">{t.how}</h2>
          <ol className="mt-6 space-y-4 text-lg">
            {s.steps.map((step, i) => <li key={step} className="flex gap-3"><span className="font-semibold text-leaf">{i + 1}.</span>{step}</li>)}
          </ol>
        </section>
      </div>
      <section className="container-page pb-16">
        <h2 className="text-xl">{t.others}</h2>
        <ul className="mt-4 flex flex-wrap gap-x-7 gap-y-3">
          {Object.entries(t.items).filter(([k]) => k !== slug).map(([k, o]) => <li key={k}><TextLink href={`/${locale}/services/${k}`}>{o.name}</TextLink></li>)}
        </ul>
      </section>
      <CallToAction locale={locale} />
    </>
  );
}
