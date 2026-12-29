import { Check } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { asVisitor } from '@/lib/db';
import { fill, formatMad, pick, type Locale, type Localized } from '@/lib/i18n/config';
import { siteDict } from '@/lib/i18n/server';
import { Badge, ButtonLink } from '@/components/ui/basic';

export type Plan = { id: string; name: string; price_mad: number; monthly_credits: number; tagline: Localized; features: Localized<string[]>; highlighted: boolean };
export type Offer = { id: string; category: 'website' | 'ecommerce' | 'custom'; name: Localized; description: Localized; price_from_mad: number | null; unit: 'project' | 'month' | 'session' | 'day' };

export const getOffer = () => asVisitor(async (sql) => ({
  plans: await sql<Plan>`select id, name, price_mad, monthly_credits, tagline, features, highlighted from plans where active order by sort`,
  offers: await sql<Offer>`select id, category, name, description, price_from_mad, unit from service_offers where active order by sort`,
}));

export function PlanCards({ plans, locale, button }: { plans: Plan[]; locale: Locale; button?: (plan: Plan) => ReactNode }) {
  const t = siteDict(locale).pricing;
  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => (
        <li key={p.id} className={`card flex flex-col p-6 ${p.highlighted ? 'border-2 border-leaf' : ''}`}>
          <div className="flex min-h-7 flex-wrap items-center justify-between gap-2">
            <h3 className="text-xl">{p.name}</h3>
            {p.highlighted && <Badge tone="green">{t.popular}</Badge>}
          </div>
          <p className="mt-1 text-ink-soft">{pick(p.tagline, locale)}</p>
          <p className="mt-5 text-forest"><span className="text-[2.1rem] leading-none font-semibold">{formatMad(p.price_mad, locale)}</span> <span className="text-ink-soft">{t.month}</span></p>
          <p className="mt-2 font-medium">{fill(t.credits, { n: p.monthly_credits })}</p>
          <ul className="mt-5 grow space-y-2.5">
            {(pick(p.features, locale) ?? []).map((f) => (
              <li key={f} className="flex gap-2.5"><Check className="mt-0.5 size-5 shrink-0 text-leaf" aria-hidden /><span>{f}</span></li>
            ))}
          </ul>
          <div className="mt-6 grid">
            {button ? button(p) : <ButtonLink href={`/${locale}/register?plan=${p.id}`} look={p.highlighted ? 'primary' : 'secondary'}>{fill(t.choose, { plan: p.name })}</ButtonLink>}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function OfferList({ offers, locale }: { offers: Offer[]; locale: Locale }) {
  const t = siteDict(locale).pricing;
  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-3">
      {(['website', 'ecommerce', 'custom'] as const).map((group) => {
        const list = offers.filter((o) => o.category === group);
        return list.length > 0 && (
          <section key={group}>
            <h3 className="border-b-2 border-forest pb-3 text-lg">{t.groups[group]}</h3>
            <ul className="divide-y divide-line">
              {list.map((o) => (
                <li key={o.id} className="py-4">
                  <p className="font-medium text-forest">{pick(o.name, locale)}</p>
                  <p className="text-[0.96rem] text-ink-soft">{pick(o.description, locale)}</p>
                  <p className="mt-1">{o.price_from_mad === null ? t.quote : <>{t.from} <strong>{formatMad(o.price_from_mad, locale)}</strong> {t.units[o.unit]}</>}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

export function CallToAction({ locale }: { locale: Locale }) {
  const t = siteDict(locale);
  return (
    <section className="bg-forest text-white">
      <div className="container-page flex flex-wrap items-center justify-between gap-6 py-12">
        <div><h2 className="text-2xl text-white md:text-3xl">{t.cta.title}</h2><p className="mt-1.5 text-mist">{t.cta.body}</p></div>
        <ButtonLink href={`/${locale}/register`} look="light">{t.hero.primary}</ButtonLink>
      </div>
    </section>
  );
}

export const TextLink = (props: React.ComponentProps<typeof Link>) =>
  <Link {...props} className={`font-medium text-leaf-dark underline decoration-sage decoration-2 underline-offset-4 hover:decoration-leaf ${props.className ?? ''}`} />;
