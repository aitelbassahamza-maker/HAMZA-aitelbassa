import Link from 'next/link';
import { Icon } from '@/components/ui/icons';
import { Badge, ButtonLink, Card, Empty, PageHeader, Progress, statusTone } from '@/components/ui/basic';
import { StitchScore } from '@/components/ui/motif';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { fill, formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';
import { readSubscription } from '@/lib/subscription';

type Pending = { kind: 'website' | 'service' | 'ticket' | 'appointment' | 'payment'; id: string; label: string; status: string };

export default async function Overview({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { overview: t, nav, enums, billing, audit: auditWords, business } = appDict(locale);
  const base = `/${locale}/app`;

  const { sub, audit, pending, activity, profile } = await asUser(me.id, async (sql) => ({
    sub: await readSubscription(sql, me.coop.id),
    audit: (await sql<{ id: string; score: number }>`select id, score from audits order by created_at desc limit 1`)[0],
    pending: await sql<Pending>`
      select 'website' as kind, id::text, business_name as label, status, created_at from website_requests where status not in ('delivered', 'cancelled')
      union all select 'service', r.id::text, coalesce(o.name->>${locale}, o.name->>'fr'), r.status, r.created_at from service_requests r join service_offers o on o.id = r.offer_id where r.status in ('new', 'in_progress')
      union all select 'ticket', id::text, subject, status, created_at from tickets where status <> 'closed'
      union all select 'appointment', id::text, topic, status, created_at from appointments where status in ('requested', 'confirmed')
      union all select 'payment', id::text, invoice_number, status, created_at from payments where status = 'pending'
      order by created_at desc limit 6`,
    activity: await sql<{ id: string; type: string; detail: string; created_at: string }>`select id::text, type, detail, created_at from activities order by created_at desc, id desc limit 6`,
    profile: (await sql<Record<string, string | null>>`select description, products_summary, target_audience, whatsapp, coalesce(nullif(facebook, ''), nullif(instagram, ''), website) as links, logo_file_id::text from business_profiles`)[0],
  }));
  const filled = [...Object.values(profile ?? {}), me.coop.city, me.coop.region];
  const complete = Math.round((filled.filter(Boolean).length / filled.length) * 100);
  const words = { website: enums.requestStatus, service: enums.serviceStatus, ticket: enums.ticketStatus, appointment: enums.appointmentStatus, payment: enums.paymentStatus } as const;
  const target = { website: (id: string) => `/websites/${id}`, service: () => '/websites#services', ticket: (id: string) => `/support/${id}`, appointment: () => '/support#appointments', payment: () => '/billing' };

  return (
    <>
      <PageHeader title={fill(t.hello, { name: me.full_name.split(' ')[0] })} lead={t.lead} />
      <h2 className="sr-only">{t.quick}</h2>
      <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        {(Object.keys(t.help) as (keyof typeof t.help)[]).map((key) => (
          <li key={key}>
            <Link href={`${base}/${key}`} className="card flex h-full flex-col p-4 transition-colors hover:border-leaf md:p-5">
              <Icon name={key} className="size-7 text-leaf" />
              <span className="mt-3 font-medium text-forest">{nav[key]}</span>
              <span className="mt-0.5 text-[0.92rem] leading-snug text-ink-soft">{t.help[key]}</span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card>
          <h2 className="text-base">{t.credits}</h2>
          <p className="mt-2 text-4xl font-medium text-forest">{sub?.credits ?? 0}</p>
          <p className="text-ink-soft">{t.creditsLeft}</p>
        </Card>
        <Card>
          <h2 className="text-base">{t.plan}</h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-medium text-forest">{sub?.plan_name} {sub && <Badge tone={statusTone(sub.status)}>{enums.subStatus[sub.status]}</Badge>}</p>
          {sub && <p className="mt-1 text-ink-soft">{fill(t.until, { date: formatDate(sub.current_period_end, locale) })}</p>}
          <ButtonLink href={`${base}/billing`} look="secondary" small className="mt-3">{t.change}</ButtonLink>
        </Card>
        <Card className="flex gap-4">
          {audit && <StitchScore score={audit.score} label={fill(auditWords.scoreOf, { n: audit.score })} className="size-24 shrink-0" />}
          <div>
            <h2 className="text-base">{t.score}</h2>
            <p className="mt-1 text-2xl font-medium text-forest">{audit ? `${audit.score}/100` : <span className="text-base font-normal text-ink-soft">{t.noScore}</span>}</p>
            <ButtonLink href={audit ? `${base}/audit/${audit.id}` : `${base}/audit/new`} look="secondary" small className="mt-3">{audit ? t.seeReport : t.doAudit}</ButtonLink>
          </div>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <h2 className="mb-3 text-lg">{t.pending}</h2>
          {pending.length === 0 ? <Empty>{t.noPending}</Empty> : (
            <ul className="divide-y divide-line">
              {pending.map((p) => (
                <li key={`${p.kind}${p.id}`}>
                  <Link href={`${base}${target[p.kind](p.id)}`} className="flex min-h-13 flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2.5 hover:text-leaf-dark">
                    <span className="min-w-0 truncate font-medium">{p.kind === 'payment' ? `${billing.invoice} ${p.label}` : p.label}</span>
                    <Badge tone={statusTone(p.status)}>{(words[p.kind] as Record<string, string>)[p.status]}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <div className="space-y-4">
          <Card>
            <h2 className="text-lg">{t.profile}</h2>
            <p className="mt-1">{list(locale, me.coop.name, enums.category[me.coop.category as keyof typeof enums.category], me.coop.city)}</p>
            <p className="mt-3 mb-2 text-ink-soft">{fill(t.complete, { n: complete })}</p>
            <Progress value={complete} label={t.profile} />
            {complete < 100 && <><p className="mt-3 text-[0.95rem] text-ink-soft">{t.completeHelp}</p><ButtonLink href={`${base}/business`} look="secondary" small className="mt-3">{t.completeCta}</ButtonLink></>}
            {complete === 100 && <ButtonLink href={`${base}/business`} look="secondary" small className="mt-4">{business.title}</ButtonLink>}
          </Card>
          <Card>
            <h2 className="mb-2 text-lg">{t.activity}</h2>
            {activity.length === 0 ? <p className="text-ink-soft">{t.noActivity}</p> : (
              <ul className="space-y-3">
                {activity.map((a) => (
                  <li key={a.id} className="leading-snug">
                    <span className="font-medium">{(enums.activity as Record<string, string>)[a.type] ?? a.type}</span>{a.detail && <span> : {a.detail}</span>}
                    <span className="block text-[0.9rem] text-ink-soft">{formatDate(a.created_at, locale)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}
