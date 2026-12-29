import type { Metadata } from 'next';
import { ContactBlock } from '@/components/site/contact-block';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: siteDict(await getLocale(params)).nav.contact };
}
export default async function Contact({ params }: LocaleParams) {
  return <div className="container-page py-12 md:py-16"><ContactBlock locale={await getLocale(params)} heading="h1" /></div>;
}
