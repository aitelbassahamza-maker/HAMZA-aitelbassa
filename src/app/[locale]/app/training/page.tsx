import Link from 'next/link';
import { Badge, PageHeader, Progress } from '@/components/ui/basic';
import { Icon } from '@/components/ui/icons';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { fill, pick, type Localized, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Training({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const t = appDict(locale).training;
  const courses = await asUser(me.id, (sql) => sql<{ id: string; title: Localized; description: Localized; icon: string; total: number; done: number; minutes: number }>`
    select c.id, c.title, c.description, c.icon, count(l.id)::int as total, count(p.lesson_id)::int as done, coalesce(sum(l.minutes), 0)::int as minutes
    from courses c left join lessons l on l.course_id = c.id left join lesson_progress p on p.lesson_id = l.id where c.published group by c.id order by c.sort`);
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />
      <ul className="grid gap-4 md:grid-cols-2">
        {courses.map((c) => (
          <li key={c.id}>
            <Link href={`/${locale}/app/training/${c.id}`} className="card flex h-full gap-4 p-5 hover:border-leaf">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-mist text-leaf"><Icon name={c.icon} className="size-6" /></span>
              <span className="grow">
                <span className="flex flex-wrap items-center justify-between gap-2"><span className="font-medium text-forest">{pick(c.title, locale)}</span>{c.done > 0 && <Badge tone={c.done === c.total ? 'green' : 'sand'}>{c.done === c.total ? t.done : t.inProgress}</Badge>}</span>
                <span className="mt-1 block text-ink-soft">{pick(c.description, locale)}</span>
                <span className="mt-3 mb-2 block text-[0.92rem] text-ink-soft">{list(locale, fill(t.progress, { done: c.done, total: c.total }), fill(t.minutes, { n: c.minutes }))}</span>
                <Progress value={c.total ? Math.round((c.done / c.total) * 100) : 0} label={pick(c.title, locale) ?? ''} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
