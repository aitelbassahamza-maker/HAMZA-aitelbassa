import Link from 'next/link';
import { ProductForm, ProductTools, type Product } from '@/components/dash/product';
import { buttonClass, Card, Disclosure, Empty, Notice, PageHeader } from '@/components/ui/basic';
import { DeleteButton } from '@/components/ui/form';
import { Icon } from '@/components/ui/icons';
import { deleteProduct } from '@/lib/actions/client';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { hasAi } from '@/lib/env';
import { formatMad } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function ProductPage({ params, searchParams }: LocaleParams & { searchParams: Promise<{ id?: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const { product: t, studio, ui } = appDict(locale);
  const { products, credits } = await asUser(me.id, async (sql) => ({
    products: await sql<Product>`select id, name, description, price_mad::float8 as price_mad, photo_file_id from products order by created_at desc limit 200`,
    credits: (await sql<{ n: number }>`select credit_balance(${me.coop.id}) as n`)[0].n,
  }));
  const wanted = (await searchParams).id;
  const current = products.find((p) => p.id === wanted) ?? products[0];
  const pdf = (path: string, label: string) => <a href={`/api/pdf/${path}lang=${locale}`} className={buttonClass('secondary', true)}>{label}</a>;
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />
      {!hasAi() && <div className="mb-5"><Notice>{studio.demoNotice}</Notice></div>}
      <div className="grid items-start gap-5 lg:grid-cols-[1fr_1.9fr]">
        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 text-lg">{t.mine}</h2>
            {products.length === 0 ? <p className="text-ink-soft">{t.empty}</p> : (
              <ul className="space-y-1">
                {products.map((p) => (
                  <li key={p.id}>
                    <Link href={`?id=${p.id}`} scroll={false} aria-current={p.id === current?.id ? 'true' : undefined} className="flex items-center gap-3 rounded-xl p-2 hover:bg-mist aria-[current=true]:bg-mist">
                      {p.photo_file_id
                        // eslint-disable-next-line @next/next/no-img-element -- private file, served by our own route
                        ? <img src={`/api/files/${p.photo_file_id}`} alt="" className="size-12 rounded-lg object-cover" />
                        : <span className="flex size-12 items-center justify-center rounded-lg bg-sand text-leaf"><Icon name="product" /></span>}
                      <span className="min-w-0"><span className="block truncate font-medium text-forest">{p.name}</span>{p.price_mad !== null && <span className="text-[0.92rem] text-ink-soft">{formatMad(p.price_mad, locale)}</span>}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {products.length > 0 && <div className="mt-4 border-t border-line pt-4">{pdf('catalog/all?', `${t.tplCatalog} (PDF)`)}</div>}
          </Card>
          <Card><Disclosure title={t.addProduct} open={products.length === 0}><ProductForm key={products.length} /></Disclosure></Card>
        </div>
        {current ? (
          <div className="space-y-4" key={current.id}>
            <Card>
              <h2 className="mb-5 text-2xl">{current.name}</h2>
              <ProductTools product={current} credits={credits} demo={!hasAi()} />
            </Card>
            <Card>
              <h2 className="text-lg">{t.templates}</h2><p className="mt-1 mb-4 text-ink-soft">{t.templatesHelp}</p>
              <div className="flex flex-wrap gap-2">{pdf(`product/${current.id}?`, `${t.tplSheet} (PDF)`)}{pdf(`product/${current.id}?look=price&`, `${t.tplPrice} (PDF)`)}</div>
            </Card>
            <Card>
              <Disclosure title={ui.edit}><ProductForm key={JSON.stringify(current)} product={current} /><div className="mt-3"><DeleteButton action={deleteProduct} fields={{ id: current.id }} /></div></Disclosure>
            </Card>
          </div>
        ) : <Empty>{t.empty}</Empty>}
      </div>
    </>
  );
}
