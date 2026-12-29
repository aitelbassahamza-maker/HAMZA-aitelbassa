import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '@/components/dash/shell';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { isDemo } from '@/lib/env';
import { appDict, getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export const metadata: Metadata = { robots: { index: false } };

export default async function AdminLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = await getLocale(params);
  const me = await requireAdmin(locale);
  const t = appDict(locale).admin;
  const [count] = await asSystem((sql) => sql<{ requests: number; support: number; billing: number }>`select
    ((select count(*) from website_requests where status = 'received') + (select count(*) from service_requests where status = 'new')
      + (select count(*) from appointments where status = 'requested') + (select count(*) from contact_messages where not handled))::int as requests,
    (select count(*) from tickets where status = 'open')::int as support, (select count(*) from payments where status = 'pending')::int as billing`);
  const items = Object.entries(t.nav).map(([key, label]) => ({ key, label, href: `/${locale}/admin${key === 'overview' ? '' : `/${key}`}`, count: (count as Record<string, number>)[key] }));
  return <Shell items={items} main={['overview', 'clients', 'requests', 'support']} who={{ name: me.full_name, detail: t.title }} demoBar={isDemo() ? siteDict(locale).demoBar : undefined}>{children}</Shell>;
}
