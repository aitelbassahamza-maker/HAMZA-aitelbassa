import { StitchScore } from '@/components/ui/motif';
import { Card, Progress } from '@/components/ui/basic';
import { buildReport, type AreaScores } from '@/lib/audit';
import { fill, type Locale } from '@/lib/i18n/config';
import { appDict } from '@/lib/i18n/server';

/** Score and results by area. Used by the client report and by the administration. */
export function AuditScores({ score, areaScores, locale, change }: { score: number; areaScores: AreaScores; locale: Locale; change?: number }) {
  const t = appDict(locale).audit;
  const report = buildReport(score, areaScores, locale);
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
      <Card className="bg-sand">
        <StitchScore score={score} label={fill(t.scoreOf, { n: score })} className="w-full max-w-56" />
        <p className="mt-5 text-4xl font-medium text-forest">{score}<span className="text-xl text-ink-soft">/100</span></p>
        <p className="mt-1 text-lg font-medium text-leaf-dark">{report.level.name}</p>
        <p className="mt-1">{report.level.text}</p>
        {change !== undefined && change !== 0 && <p className="mt-2 text-ink-soft">{fill(t.evolution, { n: change > 0 ? `+${change}` : change })}</p>}
      </Card>
      <Card>
        <h2 className="mb-4 text-lg">{t.areas}</h2>
        <ul className="space-y-3.5">
          {report.areas.map((a) => <li key={a.id}><p className="mb-1 flex justify-between gap-3"><span>{a.name}</span><span className="font-medium text-forest">{a.score}</span></p><Progress value={a.score} label={a.name} /></li>)}
        </ul>
      </Card>
    </div>
  );
}
