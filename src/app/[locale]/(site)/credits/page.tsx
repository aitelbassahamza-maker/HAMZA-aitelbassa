import type { Metadata } from 'next';
import Image from 'next/image';
import { photos } from '@/content/photos';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: siteDict(await getLocale(params)).footer.credits };
}
export default async function Credits({ params }: LocaleParams) {
  const t = siteDict(await getLocale(params)).creditsPage;
  return (
    <div className="container-page py-12 md:py-16">
      <h1 className="text-4xl">{t.title}</h1>
      <p className="mt-3 text-ink-soft">{t.lead}</p>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Object.values(photos).map((p) => (
          <li key={p.src}>
            <div className="relative aspect-[4/3] overflow-hidden rounded-card"><Image src={p.src} alt="" fill sizes="(min-width: 1024px) 33vw, 50vw" className="object-cover" /></div>
            <a href={p.url} rel="noreferrer" target="_blank" className="mt-2 inline-block underline" dir="ltr">{p.author}, Unsplash</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
