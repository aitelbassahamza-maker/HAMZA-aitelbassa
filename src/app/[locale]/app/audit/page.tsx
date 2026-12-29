import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ButtonLink, PageHeader } from '@/components/ui/basic';
import { StitchScore } from '@/components/ui/motif';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { fill, formatDate } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Audits({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const t = appDict(locale).audit;
  const audits = await asUser(me.id, (sql) => sql<{ id: string; score: number; created_at: string }>`select id, score, created_at from audits order by created_at desc limit 60`);
  if (audits.length === 0) redirect(`/${locale}/app/audit/new`);
  return (
    <>
      <PageHeader title={t.title} lead={t.lead}><ButtonLink href={`/${locale}/app/audit/new`}>{t.again}</ButtonLink></PageHeader>
      <h2 className="mb-3 text-xl">{t.past}</h2>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {audits.map((a) => (
          <li key={a.id}>
            <Link href={`/${locale}/app/audit/${a.id}`} className="card block p-5 hover:border-leaf">
              <StitchScore score={a.score} label={fill(t.scoreOf, { n: a.score })} className="mb-4 w-full max-w-40" />
              <span className="block text-xl font-medium text-forest">{a.score}/100</span><span className="text-ink-soft">{formatDate(a.created_at, locale)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
