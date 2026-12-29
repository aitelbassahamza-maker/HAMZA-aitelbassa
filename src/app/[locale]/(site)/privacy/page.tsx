import type { Metadata } from 'next';
import { Notice } from '@/components/ui/basic';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: siteDict(await getLocale(params)).footer.privacy };
}
export default async function Privacy({ params }: LocaleParams) {
  const t = siteDict(await getLocale(params)).privacy;
  return (
    <div className="container-page max-w-3xl py-12 md:py-16">
      <h1 className="mb-6 text-4xl">{t.title}</h1>
      <Notice>{t.draft}</Notice>
      {t.blocks.map((b) => <section key={b.title} className="mt-8"><h2 className="text-2xl">{b.title}</h2><p className="mt-2 text-ink-soft">{b.body}</p></section>)}
    </div>
  );
}
