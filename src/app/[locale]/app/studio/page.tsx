import { Studio } from '@/components/dash/studio';
import { ButtonLink, Notice, PageHeader } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { hasAi } from '@/lib/env';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function StudioPage({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const t = appDict(locale).studio;
  const { credits, products } = await asUser(me.id, async (sql) => ({
    credits: (await sql<{ n: number }>`select credit_balance(${me.coop.id}) as n`)[0].n,
    products: await sql<{ name: string; description: string }>`select name, description from products order by created_at desc limit 50`,
  }));
  return (
    <>
      <PageHeader title={t.title} lead={t.lead}><ButtonLink href={`/${locale}/app/studio/history`} look="secondary">{t.history}</ButtonLink></PageHeader>
      {!hasAi() && <div className="mb-5"><Notice>{t.demoNotice}</Notice></div>}
      <Studio credits={credits} demo={!hasAi()} products={products} />
    </>
  );
}
