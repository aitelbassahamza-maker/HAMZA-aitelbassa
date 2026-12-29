import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Shell } from '@/components/dash/shell';
import { requireClient } from '@/lib/auth';
import { isDemo } from '@/lib/env';
import { appDict, getLocale, siteDict, type LocaleParams } from '@/lib/i18n/server';

export const metadata: Metadata = { robots: { index: false } };

export default async function AppLayout({ children, params }: LocaleParams & { children: ReactNode }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { nav } = appDict(locale);
  const items = Object.entries(nav).map(([key, label]) => ({ key, label, href: `/${locale}/app${key === 'overview' ? '' : `/${key}`}` }));
  return (
    <Shell items={items} main={['overview', 'studio', 'training', 'support']} who={{ name: me.full_name, detail: me.coop.name }} demoBar={isDemo() ? siteDict(locale).demoBar : undefined}>
      {children}
    </Shell>
  );
}
