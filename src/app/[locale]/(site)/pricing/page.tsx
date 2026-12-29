import type { Metadata } from 'next';
import { getOffer, OfferList, PlanCards } from '@/components/site/sections';
import { ButtonLink } from '@/components/ui/basic';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  return { title: siteDict(await getLocale(params)).nav.pricing };
}
export default async function Pricing({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const t = siteDict(locale);
  const { plans, offers } = await getOffer();
  return (
    <>
      <div className="container-page py-12 md:py-16">
        <h1 className="text-4xl md:text-5xl">{t.pricing.title}</h1>
        <p className="mt-3 mb-10 text-lg text-ink-soft">{t.pricing.lead} {t.pricing.creditsHelp}</p>
        <PlanCards plans={plans} locale={locale} />
      </div>
      <section className="bg-sand py-16">
        <div className="container-page">
          <h2 className="text-3xl md:text-4xl">{t.pricing.extraTitle}</h2>
          <p className="mt-3 mb-10 max-w-2xl text-lg text-ink-soft">{t.pricing.extraLead}</p>
          <OfferList offers={offers} locale={locale} />
          <ButtonLink href={`/${locale}/contact`} className="mt-10">{t.nav.contact}</ButtonLink>
        </div>
      </section>
    </>
  );
}
