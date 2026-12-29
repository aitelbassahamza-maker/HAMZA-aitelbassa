import { notFound } from 'next/navigation';
import { AuditScores } from '@/components/dash/audit-report';
import { AnalyzeButton } from '@/components/dash/small-forms';
import { TextLink } from '@/components/site/sections';
import { Badge, buttonClass, ButtonLink, Card, PageHeader } from '@/components/ui/basic';
import { buildReport, type AreaScores } from '@/lib/audit';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { hasAi } from '@/lib/env';
import { isId } from '@/lib/forms';
import { formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, siteDict } from '@/lib/i18n/server';

/** Where each recommended service lives inside the dashboard. */
const door: Record<string, string> = { 'contenu-ia': 'studio', publicite: 'ads', 'site-ecommerce': 'websites', formation: 'training', 'audit-conseil': 'support#appointments' };

export default async function Report({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { audit: t, ui } = appDict(locale);
  const [row] = await asUser(me.id, (sql) => sql<{ score: number; area_scores: AreaScores; summary: string; admin_note: string; created_at: string; before: number | null }>`
    select score, area_scores, summary, admin_note, created_at,
      (select b.score from audits b where b.cooperative_id = a.cooperative_id and b.created_at < a.created_at order by b.created_at desc limit 1) as before
    from audits a where id = ${id}`);
  if (!row) notFound();
  const r = buildReport(row.score, row.area_scores, locale);
  const services = siteDict(locale).services.items as Record<string, { name: string; short: string }>;
  const base = `/${locale}/app`;
  return (
    <>
      <PageHeader title={t.report} lead={list(locale, me.coop.name, formatDate(row.created_at, locale))}>
        <div className="flex flex-wrap gap-2"><a href={`/api/pdf/audit/${id}?lang=${locale}`} className={buttonClass()}>{ui.downloadPdf}</a><ButtonLink look="secondary" href={`${base}/audit/new`}>{t.again}</ButtonLink></div>
      </PageHeader>
      <AuditScores score={row.score} areaScores={row.area_scores} locale={locale} change={row.before === null ? undefined : row.score - row.before} />

      {(row.summary || row.admin_note || hasAi()) && (
        <Card className="mt-5 space-y-4">
          {row.summary ? <div><h2 className="mb-2 flex flex-wrap items-center gap-2 text-lg">{t.aiAnalysis} <Badge tone="green">{ui.aiContent}</Badge></h2><p className="whitespace-pre-line">{row.summary}</p></div>
            : hasAi() && <AnalyzeButton audit={id} />}
          {row.admin_note && <div><h2 className="mb-2 text-lg">{t.analysis}</h2><p className="whitespace-pre-line">{row.admin_note}</p></div>}
        </Card>
      )}

      {r.priorities.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-xl">{t.priorities}</h2>
          <ol className="grid gap-4 md:grid-cols-3">
            {r.priorities.map((p, i) => (
              <li key={p.id}><Card className="h-full"><span className="flex size-8 items-center justify-center rounded-lg bg-forest font-medium text-white">{i + 1}</span><h3 className="mt-3 text-base">{p.name}</h3><p className="mt-1">{p.text}</p></Card></li>
            ))}
          </ol>
        </section>
      )}
      <div className="mt-10 grid gap-8 lg:grid-cols-2">
        <section>
          <h2 className="mb-3 text-xl">{t.strengths}</h2>
          {r.strengths.length === 0 ? <p className="text-ink-soft">{t.noStrengths}</p> : <ul className="space-y-3">{r.strengths.map((s) => <li key={s.id} className="border-s-4 border-leaf ps-4"><p className="font-medium text-forest">{s.name}</p><p>{s.text}</p></li>)}</ul>}
        </section>
        <section>
          <h2 className="mb-3 text-xl">{t.weaknesses}</h2>
          {r.weaknesses.length === 0 ? <p className="text-ink-soft">{t.noWeaknesses}</p> : <ul className="space-y-3">{r.weaknesses.map((s) => <li key={s.id} className="border-s-4 border-wool ps-4"><p className="font-medium text-forest">{s.name}</p><p>{s.text}</p></li>)}</ul>}
        </section>
      </div>
      <section className="mt-10">
        <h2 className="mb-4 text-xl">{t.roadmap}</h2>
        <ol className="grid gap-4 md:grid-cols-3">
          {r.roadmap.map((s) => <li key={s.stage}><Card className="h-full"><h3 className="text-base text-leaf-dark">{s.stage}</h3><ul className="mt-2 list-disc space-y-2 ps-5">{s.actions.map((a) => <li key={a}>{a}</li>)}</ul></Card></li>)}
        </ol>
      </section>
      <section className="mt-10 rounded-card bg-mist p-5 md:p-7">
        {r.services.length > 0 && <>
          <h2 className="mb-3 text-xl">{t.services}</h2>
          <ul className="mb-5 space-y-3">{r.services.map((s) => <li key={s}><TextLink href={`${base}/${door[s]}`}>{services[s].name}</TextLink><span className="block text-ink-soft">{services[s].short}</span></li>)}</ul>
        </>}
        <ButtonLink href={`${base}/support#appointments`}>{t.book}</ButtonLink>
      </section>
    </>
  );
}
