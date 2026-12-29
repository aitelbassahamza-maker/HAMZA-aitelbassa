import Link from 'next/link';
import { CourseForm } from '@/components/dash/course-form';
import { Badge, Card, Disclosure, PageHeader } from '@/components/ui/basic';
import { Icon } from '@/components/ui/icons';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { fill, pick, type Localized } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function AdminCourses({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { courses: t }, training } = appDict(locale);
  const rows = await asSystem((sql) => sql<{ id: string; title: Localized; icon: string; published: boolean; n: number }>`
    select c.id, c.title, c.icon, c.published, (select count(*)::int from lessons where course_id = c.id) as n from courses c order by c.sort`);
  return (
    <>
      <PageHeader title={t.title} />
      <Card className="mb-5"><Disclosure title={t.new}><CourseForm locale={locale} sort={rows.length} /></Disclosure></Card>
      <Card className="py-1 md:py-1"><ul className="divide-y divide-line">
        {rows.map((c) => (
          <li key={c.id}><Link href={`/${locale}/admin/courses/${c.id}`} className="flex min-h-16 items-center gap-4 py-3 hover:text-leaf-dark"><Icon name={c.icon} className="size-6 text-leaf" /><span className="grow"><span className="block font-medium">{pick(c.title, locale)}</span><span className="text-ink-soft">{fill(training.lessons, { n: c.n })}</span></span><Badge tone={c.published ? 'green' : 'sand'}>{c.published ? t.published : t.hidden}</Badge></Link></li>
        ))}
      </ul></Card>
    </>
  );
}
