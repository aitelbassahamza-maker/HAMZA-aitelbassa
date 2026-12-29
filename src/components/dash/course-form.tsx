import { ActionForm, CheckField, SelectField, SubmitButton, TextField } from '@/components/ui/form';
import { courseIcons } from '@/components/ui/icons';
import { saveCourse } from '@/lib/actions/admin';
import type { Locale, Localized } from '@/lib/i18n/config';
import { appDict } from '@/lib/i18n/server';
import { Trio } from './trio';

export function CourseForm({ locale, sort, course: c }: { locale: Locale; sort: number; course?: { id: string; title: Localized; description: Localized; objectives: Localized<string[]>; icon: string; published: boolean } }) {
  const { admin: { courses: t }, ui } = appDict(locale);
  return (
    <ActionForm action={saveCourse} className="space-y-5">
      {c && <input type="hidden" name="id" value={c.id} />}
      <p className="text-ink-soft">{t.langHelp}</p>
      <Trio name="title" label={t.courseTitle} value={c?.title} />
      <Trio name="description" label={t.description} value={c?.description} rows={3} />
      <Trio name="objectives" label={t.objectives} value={c?.objectives} rows={4} />
      <div className="grid gap-4 sm:grid-cols-3"><SelectField name="icon" label={t.icon} options={Object.fromEntries(courseIcons.map((i) => [i, i]))} defaultValue={c?.icon} /><TextField name="sort" label={t.order} type="number" min="0" defaultValue={sort} /></div>
      <CheckField name="published" label={t.published} defaultChecked={c?.published ?? false} />
      <SubmitButton>{ui.save}</SubmitButton>
    </ActionForm>
  );
}
