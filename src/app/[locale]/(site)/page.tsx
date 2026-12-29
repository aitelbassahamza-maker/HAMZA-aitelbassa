import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { ContactBlock } from '@/components/site/contact-block';
import { getOffer, PlanCards, TextLink } from '@/components/site/sections';
import { Badge, ButtonLink, Disclosure } from '@/components/ui/basic';
import { Icon } from '@/components/ui/icons';
import { PixelEdge, StitchScore } from '@/components/ui/motif';
import { heroPhoto } from '@/content/photos';
import { getSettings } from '@/lib/db';
import { fill } from '@/lib/i18n/config';
import { getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export default async function Home({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const t = siteDict(locale);
  const [{ plans }, settings] = await Promise.all([getOffer(), getSettings()]);
  return (
    <>
      <section className="relative overflow-hidden lg:min-h-[41rem]">
        <div className="container-page relative z-10 grid lg:min-h-[41rem] lg:grid-cols-2 lg:items-center">
          <div className="pt-10 pb-8 lg:py-16 lg:pe-10">
            <h1 className="text-[2.35rem] leading-[1.14] md:text-[3.3rem]">{t.hero.title}</h1>
            <p className="mt-5 max-w-xl text-lg text-ink-soft">{t.hero.lead}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={`/${locale}/register`}>{t.hero.primary}</ButtonLink>
              <ButtonLink href={`/${locale}/services`} look="secondary">{t.hero.secondary}</ButtonLink>
            </div>
            <p className="mt-4 text-ink-soft">{fill(t.hero.note, { days: settings.trial_days })}</p>
          </div>
        </div>
        <div className="relative pb-8 lg:absolute lg:inset-y-0 lg:start-1/2 lg:end-0 lg:pb-0">
          <div className="relative h-[23rem] sm:h-[30rem] lg:h-full">
            <Image src={heroPhoto} alt={t.hero.photoAlt} fill priority quality={90} sizes="(min-width: 1024px) 60vw, 180vw" className="object-cover object-[88%_50%] flip-rtl lg:object-[76%_50%]" />
          </div>
          <PixelEdge className="absolute inset-y-0 -start-px hidden h-full lg:block" />
          <figure className="relative mx-5 -mt-10 max-w-[19rem] rounded-card bg-white p-4 shadow-card lg:hidden xl:absolute xl:start-[32%] xl:top-5 xl:mx-0 xl:mt-0 xl:block xl:max-w-[22rem]">
            <p className="font-medium text-forest">{t.hero.postTitle}</p>
            <p className="mt-1 text-[0.95rem] leading-snug">{t.hero.postBody}</p>
            <p className="mt-2 text-[0.95rem] font-medium text-leaf-dark">{t.hero.postCta}</p>
            <p className="mt-1 text-[0.88rem] text-ink-soft">{t.hero.postTags}</p>
            <figcaption className="mt-3 border-t border-line pt-2 text-[0.82rem] text-ink-soft">{t.hero.postLabel}</figcaption>
          </figure>
        </div>
      </section>

      <section className="bg-sand py-16 md:py-24">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.7fr]">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 className="text-3xl md:text-4xl">{t.services.title}</h2>
            <p className="mt-3 text-lg text-ink-soft">{t.services.lead}</p>
          </div>
          <ul className="divide-y divide-sand-line border-y border-sand-line">
            {Object.entries(t.services.items).map(([slug, s]) => (
              <li key={slug}>
                <Link href={`/${locale}/services/${slug}`} className="group flex items-start gap-5 py-6">
                  <span className="mt-0.5 inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-forest text-sage"><Icon name={slug} className="size-6" /></span>
                  <span className="grow"><span className="block text-xl font-medium text-forest group-hover:underline">{s.name}</span><span className="mt-1 block text-ink-soft">{s.short}</span></span>
                  <ArrowRight className="flip-rtl mt-2 size-5 shrink-0 text-leaf" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <h2 className="text-3xl md:text-4xl">{t.how.title}</h2>
        <ol className="mt-10 grid gap-8 md:grid-cols-3">
          {t.how.steps.map((s, i) => (
            <li key={s.title} className="border-t-2 border-leaf pt-5">
              <h3 className="text-xl"><span className="me-2 text-leaf">{i + 1}.</span>{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-forest text-white">
        <div className="container-page grid items-center gap-10 py-16 md:grid-cols-[1.2fr_1fr] md:py-20">
          <div className="max-w-xl">
            <h2 className="text-3xl text-white md:text-4xl">{t.stitch.title}</h2>
            <p className="mt-4 text-lg text-mist">{t.stitch.body}</p>
            <ButtonLink href={`/${locale}/services/audit-conseil`} look="light" className="mt-7">{t.services.items['audit-conseil'].cta}</ButtonLink>
          </div>
          <div className="justify-self-center rounded-card bg-white p-6">
            <StitchScore score={64} label={t.stitch.label} className="size-64" />
            <p className="mt-3 text-center text-forest">{t.stitch.label}</p>
          </div>
        </div>
      </section>

      <section className="container-page py-16 md:py-24">
        <h2 className="text-3xl md:text-4xl">{t.pricing.title}</h2>
        <p className="mt-3 mb-9 text-lg text-ink-soft">{t.pricing.lead}</p>
        <PlanCards plans={plans} locale={locale} />
        <p className="mt-6"><TextLink href={`/${locale}/pricing`}>{t.pricing.seeAll}</TextLink></p>
      </section>

      <section className="bg-mist py-16 md:py-20">
        <div className="container-page">
          <h2 className="text-3xl md:text-4xl">{t.testimonials.title}</h2>
          <p className="mt-3 text-amber">{t.testimonials.notice}</p>
          <ul className="mt-9 grid gap-8 md:grid-cols-3">
            {t.testimonials.items.map((item) => (
              <li key={item.name} className="flex flex-col">
                <blockquote className="grow text-lg leading-relaxed text-forest">{item.quote}</blockquote>
                <p className="mt-4 font-medium">{item.name}</p>
                <p className="mb-2 text-[0.95rem] text-ink-soft">{item.role}</p>
                <span><Badge tone="amber">{t.testimonials.badge}</Badge></span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page max-w-[52rem] py-16 md:py-24">
        <h2 className="text-3xl md:text-4xl">{t.faq.title}</h2>
        <div className="mt-7 divide-y divide-line border-y border-line">
          {t.faq.items.map((f) => <Disclosure key={f.q} title={f.q} className="py-4 text-lg"><p className="text-base text-ink-soft">{f.a}</p></Disclosure>)}
        </div>
      </section>

      <section className="bg-sand py-16 md:py-24"><div className="container-page"><ContactBlock locale={locale} /></div></section>
    </>
  );
}
