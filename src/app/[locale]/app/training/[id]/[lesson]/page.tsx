import { notFound } from 'next/navigation';
import { LessonButton } from '@/components/dash/small-forms';
import { ButtonLink, Card, PageHeader } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { isId } from '@/lib/forms';
import { fill, pick, type Localized } from '@/lib/i18n/config';
import { appDict, getLocale } from '@/lib/i18n/server';
import { youtubeEmbed } from '@/lib/video';

export default async function Lesson({ params }: { params: Promise<{ locale: string; id: string; lesson: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { id, lesson: lessonId } = await params;
  if (!isId(lessonId)) notFound();
  const { training: t, ui } = appDict(locale);
  const lessons = await asUser(me.id, (sql) => sql<{ id: string; title: Localized; body: Localized; video_url: string; minutes: number; done: boolean; course: Localized }>`
    select l.id, l.title, l.body, l.video_url, l.minutes, p.lesson_id is not null as done, c.title as course from lessons l join courses c on c.id = l.course_id
    left join lesson_progress p on p.lesson_id = l.id where l.course_id = ${id} order by l.sort, l.id`);
  const at = lessons.findIndex((l) => l.id === lessonId);
  const lesson = lessons[at];
  if (!lesson) notFound();
  const next = lessons[at + 1];
  const video = youtubeEmbed(lesson.video_url);
  const base = `/${locale}/app/training/${id}`;
  return (
    <div className="mx-auto max-w-[46rem]">
      <p className="mb-1 text-ink-soft">{pick(lesson.course, locale)}. {fill(ui.step, { n: at + 1, total: lessons.length })}</p>
      <PageHeader title={pick(lesson.title, locale) ?? ''} lead={fill(t.minutes, { n: lesson.minutes })} />
      {video && <iframe src={video} title={`${t.video}: ${pick(lesson.title, locale)}`} className="mb-5 aspect-video w-full rounded-card" allow="fullscreen; picture-in-picture" loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />}
      <Card><div className="text-[1.06rem] leading-relaxed whitespace-pre-line">{pick(lesson.body, locale)}</div></Card>
      <div className="mt-5 flex flex-wrap items-start gap-3">
        <LessonButton key={`${lesson.id}${lesson.done}`} lesson={lesson.id} done={lesson.done} />
        {next && <ButtonLink look={lesson.done ? 'primary' : 'secondary'} href={`${base}/${next.id}`}>{t.nextLesson}</ButtonLink>}
        <ButtonLink look="quiet" href={base}>{ui.back}</ButtonLink>
      </div>
    </div>
  );
}
