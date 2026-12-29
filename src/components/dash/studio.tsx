'use client';
import { LoaderCircle } from 'lucide-react';
import { useRef, useState } from 'react';
import { Badge, buttonClass, Notice } from '@/components/ui/basic';
import { ChoiceField, ImageField, TextArea, TextField } from '@/components/ui/form';
import { fill } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/client';
import { Result } from './result';
import { useGenerate } from './use-generate';

export function Studio({ credits: start, demo, products }: { credits: number; demo: boolean; products: { name: string; description: string }[] }) {
  const { t, locale } = useI18n();
  const s = t.studio;
  const { generate, credits, busy, error, result, photoId, reset } = useGenerate(start);
  const [step, setStep] = useState(0);
  const [variant, setVariant] = useState(0);
  const [missing, setMissing] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const output = useRef<HTMLDivElement>(null);
  const names = [s.s1, s.s2, s.s3];

  const go = (to: number) => {
    if (to > 0 && !String(new FormData(form.current!).get('product') ?? '').trim()) { setMissing(true); setStep(0); return; }
    setMissing(false);
    setStep(to);
  };

  async function run(next: number) {
    const data = new FormData(form.current!);
    data.set('variant', String(next));
    if (photoId && next > 0) { data.delete('photo'); data.set('photo_id', photoId); }
    const done = await generate(data);
    if (done) setVariant(next);
    output.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.15fr_1fr]">
      <form ref={form} className="card p-5 md:p-6" onSubmit={(e) => { e.preventDefault(); if (step < 2) go(step + 1); else run(0); }}>
        <input type="hidden" name="tool" value="studio" />
        <ol className="mb-6 grid grid-cols-3 gap-2">
          {names.map((name, i) => (
            <li key={name}>
              <button type="button" onClick={() => go(i)} aria-current={i === step ? 'step' : undefined}
                className="w-full border-t-4 border-sand pt-2 text-start text-[0.95rem] text-ink-soft aria-[current=step]:border-leaf aria-[current=step]:font-medium aria-[current=step]:text-forest">{name}</button>
            </li>
          ))}
        </ol>

        <div hidden={step !== 0} className="space-y-5">
          <div>
            <TextField name="product" label={s.product} placeholder={s.productPh} maxLength={120} list="my-products" autoComplete="off"
              onChange={(e) => {
                const known = products.find((p) => p.name === e.target.value);
                const details = form.current?.elements.namedItem('details') as HTMLTextAreaElement | null;
                if (known && details && !details.value) details.value = known.description;
              }} />
            {missing && <p role="alert" className="mt-1.5 text-[0.95rem] text-clay">{t.errors.required}</p>}
            <datalist id="my-products">{products.map((p) => <option key={p.name} value={p.name} />)}</datalist>
          </div>
          <TextArea name="details" label={s.details} placeholder={s.detailsPh} rows={3} maxLength={1500} optional />
          <ImageField name="photo" label={s.photo} hint={`${demo ? s.photoHelpDemo : s.photoHelpAi} ${t.ui.photoHelp}`} />
        </div>
        <div hidden={step !== 1} className="space-y-6">
          <ChoiceField name="audience" label={s.audience} options={t.enums.audience} defaultValue="families" columns="grid-cols-2 sm:grid-cols-3" />
          <ChoiceField name="network" label={s.network} options={t.enums.network} defaultValue="facebook" />
        </div>
        <div hidden={step !== 2} className="space-y-6">
          <ChoiceField name="content_type" label={s.type} options={t.enums.studioType} defaultValue="facebook_post" />
          <ChoiceField name="language" label={s.language} options={t.enums.language} defaultValue={locale} />
          <ChoiceField name="tone" label={s.tone} options={t.enums.tone} defaultValue="warm" />
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className={buttonClass('quiet')}>{t.ui.previous}</button>}
          {step < 2 ? <button className={buttonClass('primary')}>{t.ui.next}</button> : <button disabled={busy} className={buttonClass('primary')}>{busy ? t.ui.saving : s.generate}</button>}
        </div>
        <p className="mt-4 text-[0.94rem] text-ink-soft">{fill(demo ? s.costDemo : s.cost, { n: credits })}</p>
      </form>

      <section ref={output} aria-live="polite" aria-busy={busy} className="card scroll-mt-20 p-5 md:p-6">
        <h2 className="mb-4 flex items-center justify-between gap-2 text-lg">{s.result}{variant > 0 && result && <Badge>{variant + 1}</Badge>}</h2>
        {error && <div className="mb-4"><Notice tone="red">{error}</Notice></div>}
        {busy ? (
          <div className="py-10 text-center"><LoaderCircle className="mx-auto size-8 animate-spin text-leaf" aria-hidden /><p className="mt-3 font-medium text-forest">{s.writing}</p><p className="text-ink-soft">{s.writingHelp}</p></div>
        ) : result ? (
          <>
            <Result key={result.id} content={result} />
            <div className="mt-5 flex flex-wrap gap-2 border-t border-line pt-5">
              <button type="button" onClick={() => run(variant + 1)} className={buttonClass('primary')}>{s.regenerate}</button>
              <button type="button" onClick={() => { form.current?.reset(); reset(); setVariant(0); setStep(0); }} className={buttonClass('quiet')}>{s.restart}</button>
            </div>
          </>
        ) : <p className="rounded-xl bg-sand/60 px-4 py-12 text-center text-ink-soft">{s.empty}</p>}
      </section>
    </div>
  );
}
