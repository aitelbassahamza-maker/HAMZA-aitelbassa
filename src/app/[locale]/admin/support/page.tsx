import Link from 'next/link';
import { Badge, Card, Empty, PageHeader, statusTone } from '@/components/ui/basic';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { formatDate, list } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function AdminSupport({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { support: t }, enums } = appDict(locale);
  const rows = await asSystem((sql) => sql<{ id: string; subject: string; client: string; topic: keyof typeof enums.ticketTopic; status: keyof typeof enums.ticketStatus; updated_at: string }>`
    select t.id, t.subject, c.name as client, t.topic, t.status, t.updated_at from tickets t join cooperatives c on c.id = t.cooperative_id
    order by case t.status when 'open' then 0 when 'answered' then 1 else 2 end, t.updated_at desc limit 200`);
  return (
    <>
      <PageHeader title={t.title} />
      {rows.length === 0 ? <Empty>{t.empty}</Empty> : (
        <Card className="py-1 md:py-1"><ul className="divide-y divide-line">
          {rows.map((r) => (
            <li key={r.id}><Link href={`/${locale}/admin/support/${r.id}`} className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-3 hover:text-leaf-dark">
              <span><span className="block font-medium">{r.subject}</span><span className="text-ink-soft">{list(locale, r.client, enums.ticketTopic[r.topic], formatDate(r.updated_at, locale))}</span></span><Badge tone={statusTone(r.status)}>{enums.ticketStatus[r.status]}</Badge>
            </Link></li>
          ))}
        </ul></Card>
      )}
    </>
  );
}
