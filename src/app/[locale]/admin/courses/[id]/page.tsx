import { notFound } from 'next/navigation';
import { CourseForm } from '@/components/dash/course-form';
import { Trio } from '@/components/dash/trio';
import { ButtonLink, Card, Disclosure, PageHeader } from '@/components/ui/basic';
import { ActionForm, DeleteButton, SubmitButton, TextField } from '@/components/ui/form';
import { deleteCourse, deleteLesson, deleteResource, saveLesson, saveResource } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { pick, type Localized } from '@/lib/i18n/config';
import { appDict, getLocale } from '@/lib/i18n/server';

type Course = { id: string; title: Localized; description: Localized; objectives: Localized<string[]>; icon: string; published: boolean; sort: number };
type Lesson = { id: string; title: Localized; body: Localized; video_url: string; minutes: number; sort: number };
type Resource = { id: string; title: Localized; items: Localized<string[]> };

export default async function AdminCourse({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { id } = await params;
  const { admin: { courses: t }, ui } = appDict(locale);
  const { course, lessons, resources } = await asSystem(async (sql) => ({
    course: (await sql<Course>`select id, title, description, objectives, icon, published, sort from courses where id = ${id}`)[0],
    lessons: await sql<Lesson>`select id, title, body, video_url, minutes, sort from lessons where course_id = ${id} order by sort, lessons.id`,
    resources: await sql<Resource>`select id, title, items from course_resources where course_id = ${id} order by sort`,
  }));
  if (!course) notFound();
  const lessonForm = (l?: Lesson) => (
    <ActionForm key={l?.id ?? `new${lessons.length}`} action={saveLesson} resetOnOk={!l} className="space-y-5">
      {l && <input type="hidden" name="id" value={l.id} />}<input type="hidden" name="course" value={id} />
      <Trio name="title" label={t.courseTitle} value={l?.title} />
      <Trio name="body" label={t.body} value={l?.body} rows={9} />
      <div className="grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
        <TextField name="video_url" label={t.video} hint={t.videoHelp} dir="ltr" defaultValue={l?.video_url} optional />
        <TextField name="minutes" label={t.minutes} type="number" min="1" defaultValue={l?.minutes ?? 5} /><TextField name="sort" label={t.order} type="number" min="0" defaultValue={l?.sort ?? lessons.length} />
      </div>
      <SubmitButton>{ui.save}</SubmitButton>
    </ActionForm>
  );
  const resourceForm = (r?: Resource) => (
    <ActionForm key={r?.id ?? `new${resources.length}`} action={saveResource} resetOnOk={!r} className="space-y-5">
      {r && <input type="hidden" name="id" value={r.id} />}<input type="hidden" name="course" value={id} />
      <Trio name="title" label={t.courseTitle} value={r?.title} /><Trio name="items" label={t.items} value={r?.items} rows={6} /><SubmitButton>{ui.save}</SubmitButton>
    </ActionForm>
  );
  return (
    <>
      <PageHeader title={pick(course.title, locale) ?? ''}><ButtonLink look="secondary" href={`/${locale}/admin/courses`}>{ui.back}</ButtonLink></PageHeader>
      <Card><CourseForm locale={locale} course={course} sort={course.sort} /><div className="mt-4 border-t border-line pt-4"><DeleteButton action={deleteCourse} fields={{ id }} /></div></Card>
      <h2 className="mt-9 mb-3 text-xl">{t.lessons}</h2>
      <div className="space-y-3">
        {lessons.map((l) => <Card key={l.id}><Disclosure title={pick(l.title, locale)}>{lessonForm(l)}<div className="mt-3"><DeleteButton action={deleteLesson} fields={{ id: l.id }} /></div></Disclosure></Card>)}
        <Card className="bg-mist"><Disclosure title={t.newLesson}>{lessonForm()}</Disclosure></Card>
      </div>
      <h2 className="mt-9 mb-3 text-xl">{t.resources}</h2>
      <div className="space-y-3">
        {resources.map((r) => <Card key={r.id}><Disclosure title={pick(r.title, locale)}>{resourceForm(r)}<div className="mt-3"><DeleteButton action={deleteResource} fields={{ id: r.id }} /></div></Disclosure></Card>)}
        <Card className="bg-mist"><Disclosure title={t.newResource}>{resourceForm()}</Disclosure></Card>
      </div>
    </>
  );
}
