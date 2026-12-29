import { Check } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ButtonLink, buttonClass, Card, Notice, PageHeader, Progress } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { fill, pick, type Localized } from '@/lib/i18n/config';
import { appDict, getLocale } from '@/lib/i18n/server';

export default async function Course({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { id } = await params;
  const { training: t, ui } = appDict(locale);
  const { course, lessons, resources } = await asUser(me.id, async (sql) => ({
    course: (await sql<{ title: Localized; description: Localized; objectives: Localized<string[]> }>`select title, description, objectives from courses where id = ${id}`)[0],
    lessons: await sql<{ id: string; title: Localized; minutes: number; done: boolean }>`select l.id, l.title, l.minutes, p.lesson_id is not null as done from lessons l left join lesson_progress p on p.lesson_id = l.id where l.course_id = ${id} order by l.sort, l.id`,
    resources: await sql<{ id: string; title: Localized }>`select id, title from course_resources where course_id = ${id} order by sort`,
  }));
  if (!course) notFound();
  const done = lessons.filter((l) => l.done).length;
  const next = lessons.find((l) => !l.done);
  const base = `/${locale}/app/training`;
  return (
    <>
      <PageHeader title={pick(course.title, locale) ?? ''} lead={pick(course.description, locale)}><ButtonLink look="secondary" href={base}>{ui.back}</ButtonLink></PageHeader>
      <div className="grid items-start gap-5 lg:grid-cols-[1.5fr_1fr]">
        <Card>
          <p className="mb-2">{fill(t.progress, { done, total: lessons.length })}</p>
          <Progress value={lessons.length ? Math.round((done / lessons.length) * 100) : 0} label={pick(course.title, locale) ?? ''} />
          {lessons.length > 0 && !next && <div className="mt-4"><Notice tone="green">{t.completed}</Notice></div>}
          <ol className="mt-4 divide-y divide-line">
            {lessons.map((l, i) => (
              <li key={l.id}>
                <Link href={`${base}/${id}/${l.id}`} className="flex min-h-14 items-center gap-3 py-2 hover:text-leaf-dark">
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg font-medium ${l.done ? 'bg-leaf text-white' : 'bg-sand text-ink'}`}>{l.done ? <Check className="size-5" aria-label={t.done} /> : i + 1}</span>
                  <span className="grow font-medium">{pick(l.title, locale)}</span><span className="text-[0.92rem] whitespace-nowrap text-ink-soft">{fill(t.minutes, { n: l.minutes })}</span>
                </Link>
              </li>
            ))}
          </ol>
          {(next ?? lessons[0]) && <ButtonLink href={`${base}/${id}/${(next ?? lessons[0]).id}`} className="mt-5">{!next ? t.review : done ? t.continue : t.start}</ButtonLink>}
        </Card>
        <div className="space-y-5">
          <Card><h2 className="mb-3 text-lg">{t.objectives}</h2><ul className="list-disc space-y-1.5 ps-5">{(pick(course.objectives, locale) ?? []).map((o) => <li key={o}>{o}</li>)}</ul></Card>
          {resources.length > 0 && (
            <Card><h2 className="mb-3 text-lg">{t.resources}</h2><ul className="space-y-3">{resources.map((r) => <li key={r.id}><p className="mb-1.5">{pick(r.title, locale)}</p><a href={`/api/pdf/resource/${r.id}?lang=${locale}`} className={buttonClass('secondary', true)}>{ui.downloadPdf}</a></li>)}</ul></Card>
          )}
        </div>
      </div>
    </>
  );
}
