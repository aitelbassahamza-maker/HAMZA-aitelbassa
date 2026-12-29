'use client';
import { LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { saveProduct } from '@/lib/actions/client';
import { buttonClass, Notice } from '@/components/ui/basic';
import { ActionForm, ImageField, SelectField, SubmitButton, TextArea, TextField } from '@/components/ui/form';
import { fill } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/client';
import { Result } from './result';
import { useGenerate } from './use-generate';

export type Product = { id: string; name: string; description: string; price_mad: number | null; photo_file_id: string | null };

export function ProductForm({ product }: { product?: Product }) {
  const { t } = useI18n();
  return (
    <ActionForm action={saveProduct} okText={t.product.saved} resetOnOk={!product} className="space-y-4">
      {product && <input type="hidden" name="id" value={product.id} />}
      <TextField name="name" label={t.product.name} defaultValue={product?.name} maxLength={120} />
      <TextArea name="description" label={t.product.description} defaultValue={product?.description} rows={3} optional />
      <TextField name="price" label={t.product.price} inputMode="decimal" dir="ltr" defaultValue={product?.price_mad ?? ''} optional />
      <ImageField name="photo" label={t.ui.photo} current={product?.photo_file_id ? `/api/files/${product.photo_file_id}` : undefined} />
      <SubmitButton>{t.ui.save}</SubmitButton>
    </ActionForm>
  );
}

export function ProductTools({ product, credits: start, demo }: { product: Product; credits: number; demo: boolean }) {
  const { t, locale } = useI18n();
  const { generate, credits, busy, error, result } = useGenerate(start);
  const [task, setTask] = useState<string>();
  const [variant, setVariant] = useState(0);
  const form = useRef<HTMLFormElement>(null);
  const output = useRef<HTMLDivElement>(null);

  async function run(type: string, next: number) {
    setTask(type);
    const data = new FormData(form.current!);
    for (const [k, v] of Object.entries({ tool: 'product', content_type: type, product: product.name, details: [product.description, product.price_mad !== null && `${product.price_mad} MAD`].filter(Boolean).join('\n'), variant: String(next) })) data.set(k, v);
    if (product.photo_file_id) data.set('photo_id', product.photo_file_id);
    if (await generate(data)) setVariant(next);
    output.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  return (
    <>
      <h2 className="mb-3 text-lg">{t.product.chooseTask}</h2>
      <form ref={form} onSubmit={(e) => e.preventDefault()} className="mb-4 grid gap-3 sm:grid-cols-3">
        <SelectField name="language" label={t.studio.language} options={t.enums.language} defaultValue={locale} />
        <SelectField name="audience" label={t.studio.audience} options={t.enums.audience} />
        <SelectField name="tone" label={t.studio.tone} options={t.enums.tone} />
      </form>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(t.enums.productTask).map(([key, label]) => (
          <li key={key}>
            <button type="button" disabled={busy} aria-pressed={task === key} onClick={() => run(key, 0)}
              className="h-full w-full rounded-xl border border-line bg-white p-3.5 text-start transition-colors hover:border-leaf disabled:opacity-60 aria-pressed:border-leaf aria-pressed:bg-mist">
              <span className="block font-medium text-forest">{label}</span>
              <span className="block text-[0.92rem] leading-snug text-ink-soft">{t.product.help[key as keyof typeof t.product.help]}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-[0.94rem] text-ink-soft">{fill(demo ? t.studio.costDemo : t.studio.cost, { n: credits })}</p>
      <div ref={output} aria-live="polite" aria-busy={busy} className="mt-5 scroll-mt-20">
        {error && <Notice tone="red">{error}</Notice>}
        {busy && <p className="flex items-center gap-3 py-6"><LoaderCircle className="size-6 animate-spin text-leaf" aria-hidden />{t.studio.writing}</p>}
        {!busy && result && task && (
          <div className="border-t border-line pt-5">
            <Result key={result.id} content={result} />
            <button type="button" className={`${buttonClass('primary')} mt-4`} onClick={() => run(task, variant + 1)}>{t.studio.regenerate}</button>
          </div>
        )}
      </div>
    </>
  );
}
