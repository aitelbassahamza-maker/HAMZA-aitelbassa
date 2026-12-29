import Link from 'next/link';
import { Result } from '@/components/dash/result';
import { ButtonLink, Card, Empty, PageHeader } from '@/components/ui/basic';
import type { AiOutput } from '@/lib/ai/types';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

const PAGE = 12;
type Row = { id: string; tool: 'studio' | 'product'; content_type: string; title: string; output: AiOutput; source: 'ai' | 'demo'; saved: boolean; created_at: string; language: string };

export default async function History({ params, searchParams }: LocaleParams & { searchParams: Promise<{ saved?: string; page?: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { studio: t, enums, ui } = appDict(locale);
  const q = await searchParams;
  const only = q.saved === '1';
  const page = Math.max(1, Math.min(1000, Math.trunc(Number(q.page)) || 1));
  const rows = await asUser(me.id, (sql) => sql<Row>`select id, tool, content_type, title, output, source, saved, created_at, inputs->>'language' as language
    from ai_contents where (${only} = false or saved) order by created_at desc limit ${PAGE + 1} offset ${(page - 1) * PAGE}`);
  const tab = 'inline-flex min-h-11 items-center rounded-xl px-4 aria-[current=true]:bg-forest aria-[current=true]:text-white hover:bg-mist';
  const href = (p: number) => `?${only ? 'saved=1&' : ''}page=${p}`;
  return (
    <>
      <PageHeader title={t.history} lead={t.historyLead}><ButtonLink href={`/${locale}/app/studio`}>{t.restart}</ButtonLink></PageHeader>
      <nav className="mb-5 flex gap-2"><Link href="?" aria-current={!only} className={tab}>{ui.all}</Link><Link href="?saved=1" aria-current={only} className={tab}>{t.savedOnly}</Link></nav>
      {rows.length === 0 ? <Empty action={<ButtonLink href={`/${locale}/app/studio`}>{t.createFirst}</ButtonLink>}>{t.historyEmpty}</Empty> : (
        <ul className="grid items-start gap-5 lg:grid-cols-2">
          {rows.slice(0, PAGE).map((r) => (
            <li key={r.id}>
              <Card>
                <p className="mb-3 text-[0.94rem] text-ink-soft">{list(locale, ((r.tool === 'studio' ? enums.studioType : enums.productTask) as Record<string, string>)[r.content_type], r.title, formatDate(r.created_at, locale))}</p>
                <Result content={r} removable />
              </Card>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-6 flex justify-between">
        {page > 1 ? <ButtonLink look="secondary" href={href(page - 1)}>{ui.previous}</ButtonLink> : <span />}
        {rows.length > PAGE && <ButtonLink look="secondary" href={href(page + 1)}>{ui.next}</ButtonLink>}
      </div>
    </>
  );
}
