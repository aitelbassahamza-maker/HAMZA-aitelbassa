import { notFound } from 'next/navigation';
import { Timeline, type Event } from '@/components/dash/timeline';
import { ButtonLink, buttonClass, Card, Notice, PageHeader } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { formatMad, list } from '@/lib/i18n/config';
import { appDict, getLocale } from '@/lib/i18n/server';
import { isId } from '@/lib/forms';

type Request = { business_name: string; website_type: string; products: string; description: string; site_language: string; contact_name: string; contact_phone: string; contact_email: string; status: string; quote_mad: number | null; site_url: string };

export default async function Website({ params, searchParams }: { params: Promise<{ locale: string; id: string }>; searchParams: Promise<{ sent?: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { websites: t, enums, ui } = appDict(locale);
  const { row, events } = await asUser(me.id, async (sql) => ({
    row: (await sql<Request>`select business_name, website_type, products, description, site_language, contact_name, contact_phone, contact_email, status, quote_mad, site_url from website_requests where id = ${id}`)[0],
    events: await sql<Event>`select id::text, status, message, created_at from request_events where request_id = ${id} order by id`,
  }));
  if (!row) notFound();
  const facts: [string, string][] = [
    [t.type, (enums.websiteType as Record<string, string>)[row.website_type]], [t.language, (enums.siteLanguage as Record<string, string>)[row.site_language]],
    [t.products, row.products], [t.description, row.description], [t.contactName, list(locale, row.contact_name, `\u2066${row.contact_phone}\u2069`, row.contact_email)],
  ];
  return (
    <>
      <PageHeader title={row.business_name}><ButtonLink look="secondary" href={`/${locale}/app/websites`}>{ui.back}</ButtonLink></PageHeader>
      {(await searchParams).sent && <div className="mb-5"><Notice tone="green">{t.sent}</Notice></div>}
      <div className="grid items-start gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <h2 className="mb-5 text-lg">{t.timeline}</h2>
          <Timeline status={row.status} events={events} locale={locale} />
          {row.site_url && <a href={row.site_url} target="_blank" rel="noreferrer" className={`${buttonClass()} mt-6`}>{t.visit}</a>}
        </Card>
        <Card>
          {row.quote_mad !== null && <p className="mb-5 rounded-xl bg-sand px-4 py-3"><span className="block text-ink-soft">{t.quote}</span><span className="text-2xl font-medium text-forest">{formatMad(row.quote_mad, locale)}</span></p>}
          <dl className="space-y-4">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k}><dt className="text-[0.94rem] text-ink-soft">{k}</dt><dd className="break-words whitespace-pre-line">{v}</dd></div>)}</dl>
        </Card>
      </div>
    </>
  );
}
