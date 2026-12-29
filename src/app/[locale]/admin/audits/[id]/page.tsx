import { notFound } from 'next/navigation';
import { AuditScores } from '@/components/dash/audit-report';
import { buttonClass, ButtonLink, Card, PageHeader } from '@/components/ui/basic';
import { ActionForm, SubmitButton, TextArea } from '@/components/ui/form';
import { areas } from '@/content/audit';
import { saveAuditNote } from '@/lib/actions/admin';
import type { AreaScores, Answers } from '@/lib/audit';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { isId } from '@/lib/forms';
import { formatDate } from '@/lib/i18n/config';
import { appDict, getLocale } from '@/lib/i18n/server';

export default async function AdminAudit({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { id } = await params;
  if (!isId(id)) notFound();
  const { admin: { audits: t }, ui } = appDict(locale);
  const [row] = await asSystem((sql) => sql<{ coop: string; client: string; score: number; area_scores: AreaScores; answers: Answers; admin_note: string; created_at: string }>`
    select c.id as coop, c.name as client, a.score, a.area_scores, a.answers, a.admin_note, a.created_at from audits a join cooperatives c on c.id = a.cooperative_id where a.id = ${id}`);
  if (!row) notFound();
  return (
    <>
      <PageHeader title={row.client} lead={formatDate(row.created_at, locale)}><div className="flex gap-2"><a href={`/api/pdf/audit/${id}?lang=${locale}`} className={buttonClass()}>PDF</a><ButtonLink look="secondary" href={`/${locale}/admin/audits`}>{ui.back}</ButtonLink></div></PageHeader>
      <Card className="mb-5">
        <ActionForm action={saveAuditNote} className="space-y-4"><input type="hidden" name="id" value={id} /><TextArea name="note" label={t.note} hint={t.noteHelp} rows={5} defaultValue={row.admin_note} /><SubmitButton>{ui.save}</SubmitButton></ActionForm>
      </Card>
      <AuditScores score={row.score} areaScores={row.area_scores} locale={locale} />
      <Card className="mt-5"><dl className="space-y-3">{areas.flatMap((a) => a.questions).map((q) => <div key={q.id}><dt className="text-ink-soft">{q.text[locale]}</dt><dd className="font-medium">{q.options[row.answers[q.id]]?.label[locale]}</dd></div>)}</dl></Card>
    </>
  );
}
