import Link from 'next/link';
import { ServiceForm } from '@/components/dash/website-forms';
import { getOffer } from '@/components/site/sections';
import { Badge, ButtonLink, Card, Empty, PageHeader, statusTone } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { formatDate, formatMad, pick, type Localized, list } from '@/lib/i18n/config';
import { appDict, getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export default async function Websites({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { websites: t, enums } = appDict(locale);
  const price = siteDict(locale).pricing;
  const [{ offers }, { requests, services }] = await Promise.all([getOffer(), asUser(me.id, async (sql) => ({
    requests: await sql<{ id: string; business_name: string; website_type: keyof typeof enums.websiteType; status: keyof typeof enums.requestStatus; created_at: string }>`
      select id, business_name, website_type, status, created_at from website_requests order by created_at desc`,
    services: await sql<{ id: string; name: Localized; status: keyof typeof enums.serviceStatus; created_at: string }>`
      select r.id, o.name, r.status, r.created_at from service_requests r join service_offers o on o.id = r.offer_id order by r.created_at desc limit 50`,
  }))]);
  return (
    <>
      <PageHeader title={t.title} lead={t.lead}><ButtonLink href={`/${locale}/app/websites/new`}>{t.new}</ButtonLink></PageHeader>
      <h2 className="mb-3 text-xl">{t.mine}</h2>
      {requests.length === 0 ? <Empty action={<ButtonLink href={`/${locale}/app/websites/new`}>{t.new}</ButtonLink>}>{t.empty}</Empty> : (
        <ul className="grid gap-4 md:grid-cols-2">
          {requests.map((r) => (
            <li key={r.id}>
              <Link href={`/${locale}/app/websites/${r.id}`} className="card flex h-full items-start justify-between gap-3 p-5 hover:border-leaf">
                <span><span className="block font-medium text-forest">{r.business_name}</span><span className="text-ink-soft">{list(locale, enums.websiteType[r.website_type], formatDate(r.created_at, locale))}</span></span>
                <Badge tone={statusTone(r.status)}>{enums.requestStatus[r.status]}</Badge>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <section id="services" className="mt-10 scroll-mt-20">
        <h2 className="mb-3 text-xl">{t.others}</h2>
        <div className="grid items-start gap-4 lg:grid-cols-[1.7fr_1fr]">
          <ul className="grid gap-4 sm:grid-cols-2">
            {offers.filter((o) => o.category === 'custom').map((o) => (
              <li key={o.id}>
                <Card className="h-full">
                  <h3 className="text-base">{pick(o.name, locale)}</h3><p className="text-ink-soft">{pick(o.description, locale)}</p>
                  <p className="mt-1">{o.price_from_mad === null ? price.quote : <>{price.from} <strong>{formatMad(o.price_from_mad, locale)}</strong> {price.units[o.unit]}</>}</p>
                  <ServiceForm offer={o.id} />
                </Card>
              </li>
            ))}
          </ul>
          {services.length > 0 && (
            <Card>
              <h3 className="mb-2 text-base">{t.myServices}</h3>
              <ul className="divide-y divide-line">
                {services.map((s) => <li key={s.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5"><span>{pick(s.name, locale)}</span><Badge tone={statusTone(s.status)}>{enums.serviceStatus[s.status]}</Badge></li>)}
              </ul>
            </Card>
          )}
        </div>
      </section>
    </>
  );
}
