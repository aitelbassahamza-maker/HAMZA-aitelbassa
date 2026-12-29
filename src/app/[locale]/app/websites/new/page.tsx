import { WebsiteForm } from '@/components/dash/website-forms';
import { PageHeader } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function NewWebsite({ params, searchParams }: LocaleParams & { searchParams: Promise<{ type?: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const t = appDict(locale).websites;
  const [p] = await asUser(me.id, (sql) => sql<{ description: string; products_summary: string; logo_file_id: string | null }>`select description, products_summary, logo_file_id from business_profiles`);
  return (
    <>
      <PageHeader title={t.new} lead={t.after} />
      <WebsiteForm values={{ business: me.coop.name, category: me.coop.category, products: p.products_summary, description: p.description, name: me.full_name, phone: me.phone, email: me.email,
        logo: p.logo_file_id ? `/api/files/${p.logo_file_id}` : undefined, type: (await searchParams).type }} />
    </>
  );
}
