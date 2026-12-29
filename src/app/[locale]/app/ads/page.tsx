import { Estimate, Planner } from '@/components/dash/planner';
import { ButtonLink, buttonClass, Card, Disclosure, Empty, Notice, PageHeader } from '@/components/ui/basic';
import { DeleteButton } from '@/components/ui/form';
import { Icon } from '@/components/ui/icons';
import { guides, templates } from '@/content/ads';
import { deleteCampaign } from '@/lib/actions/client';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { formatDate, formatMad, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

type Saved = { id: string; name: string; platform: 'facebook' | 'instagram' | 'both'; objective: 'awareness' | 'traffic' | 'messages' | 'sales'; audience: string; location: string; daily_budget_mad: number; days: number; cpm: number; ctr: number; created_at: string };

export default async function Ads({ params, searchParams }: LocaleParams & { searchParams: Promise<{ template?: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { ads: t, enums } = appDict(locale);
  const plans = await asUser(me.id, (sql) => sql<Saved>`select id, name, platform, objective, audience, location, daily_budget_mad, days, cpm_mad::float8 as cpm, ctr_percent::float8 as ctr, created_at from campaigns order by created_at desc limit 50`);
  const id = (await searchParams).template;
  const model = templates.find((x) => x.id === id);
  const start = model
    ? { name: model.title[locale], platform: model.platform, objective: model.objective, audience: model.audience[locale], location: model.location[locale], dailyBudget: model.dailyBudget, days: model.days }
    : { name: '', platform: 'facebook', objective: 'messages', audience: '', location: me.coop.city, dailyBudget: 50, days: 7 };
  return (
    <>
      <PageHeader title={t.title} lead={t.lead}><a href="https://adsmanager.facebook.com" target="_blank" rel="noreferrer" className={buttonClass('secondary')}>{t.openMeta}</a></PageHeader>
      <Notice>{t.notice}</Notice>

      <section className="mt-9">
        <h2 className="mb-4 text-xl">{t.guides}</h2>
        <div className="grid items-start gap-3 lg:grid-cols-2">
          {guides.map((g) => (
            <Disclosure key={g.id} className="card p-5" title={<span className="flex items-center gap-3"><Icon name={g.icon} className="size-6 shrink-0 text-leaf" />{g.title[locale]}</span>}>
              <p className="mb-3">{g.intro[locale]}</p>
              <ol className="list-decimal space-y-1.5 ps-5">{g.steps[locale].map((s) => <li key={s}>{s}</li>)}</ol>
              <p className="mt-4 rounded-xl bg-mist px-4 py-3"><strong>{t.tip} : </strong>{g.tip[locale]}</p>
            </Disclosure>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-xl">{t.templates}</h2>
        <ul className="grid gap-4 md:grid-cols-3">
          {templates.map((x) => (
            <li key={x.id}>
              <Card className="flex h-full flex-col">
                <h3 className="text-base">{x.title[locale]}</h3><p className="mt-1 grow">{x.text[locale]}</p>
                <p className="mt-3 text-[0.94rem] text-ink-soft">{list(locale, enums.objective[x.objective], formatMad(x.dailyBudget * x.days, locale))}</p>
                <ButtonLink href={`?template=${x.id}#planner`} look="secondary" small className="mt-3 self-start">{t.useTemplate}</ButtonLink>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section id="planner" className="mt-10 scroll-mt-20">
        <h2 className="mb-4 text-xl">{t.planner}</h2>
        <Card><Planner key={model?.id ?? 'new'} start={start} /></Card>
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-xl">{t.plans}</h2>
        {plans.length === 0 ? <Empty>{t.noPlans}</Empty> : (
          <ul className="grid gap-4 md:grid-cols-2">
            {plans.map((p) => (
              <li key={p.id}>
                <Card>
                  <h3 className="text-base">{p.name}</h3>
                  <p className="mb-4 text-[0.95rem] text-ink-soft">{list(locale, enums.objective[p.objective], enums.platform[p.platform], p.audience, p.location, formatDate(p.created_at, locale))}</p>
                  <Estimate budget={p.daily_budget_mad} days={p.days} cpm={p.cpm} ctr={p.ctr} />
                  <div className="mt-4"><DeleteButton action={deleteCampaign} fields={{ id: p.id }} /></div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
