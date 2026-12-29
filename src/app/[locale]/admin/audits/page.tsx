import Link from 'next/link';
import { Card, Empty, PageHeader } from '@/components/ui/basic';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function AdminAudits({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { audits: t }, enums } = appDict(locale);
  const rows = await asSystem((sql) => sql<{ id: string; client: string; category: keyof typeof enums.category; score: number; noted: boolean; created_at: string }>`
    select a.id, c.name as client, c.category, a.score, a.admin_note <> '' as noted, a.created_at from audits a join cooperatives c on c.id = a.cooperative_id order by a.created_at desc limit 200`);
  return (
    <>
      <PageHeader title={t.title} />
      {rows.length === 0 ? <Empty>{t.empty}</Empty> : (
        <Card className="py-1 md:py-1"><ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id}><Link href={`/${locale}/admin/audits/${r.id}`} className="flex min-h-16 items-center justify-between gap-3 py-3 hover:text-leaf-dark">
              <span><span className="block font-medium">{r.client}</span><span className="text-ink-soft">{list(locale, enums.category[r.category], formatDate(r.created_at, locale), r.noted && t.note)}</span></span><span className="text-xl font-medium text-forest">{r.score}/100</span>
            </Link></li>
          ))}
        </ul></Card>
      )}
    </>
  );
}
