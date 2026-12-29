'use client';
import { clsx } from 'clsx';
import { LoaderCircle } from 'lucide-react';
import { createContext, startTransition, use, useActionState, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { fill } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/client';
import type { ActionState } from '@/lib/forms';
import { buttonClass } from './basic';

type Action = (state: ActionState, form: FormData) => Promise<ActionState>;
export const FormContext = createContext<{ state: ActionState; pending: boolean }>({ state: {}, pending: false });

export function ActionForm({ action, children, okText, className, resetOnOk, onOk }: {
  action: Action; children: ReactNode; okText?: string; className?: string; resetOnOk?: boolean; onOk?: (state: ActionState) => void;
}) {
  const { locale, t } = useI18n();
  const [state, run, pending] = useActionState(action, {});
  const form = useRef<HTMLFormElement>(null);
  const done = useRef(onOk);
  useEffect(() => { done.current = onOk; });

  useEffect(() => {
    if (state.ok) {
      if (resetOnOk) form.current?.reset();
      done.current?.(state);
    } else if (state.fields) {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"], [data-invalid="true"]')?.focus();
    }
  }, [state, resetOnOk]);

  return (
    <FormContext value={{ state, pending }}>
      <form
        ref={form} action={run} className={className} noValidate
        // Sending it ourselves keeps what the person typed when the server finds a mistake.
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter);
          startTransition(() => run(data));
        }}
      >
        <input type="hidden" name="locale" value={locale} />
        {children}
        <div aria-live="polite" key={state.at}>
          {state.error && <p role="alert" className="mt-4 rounded-xl bg-clay-soft px-4 py-3 text-clay">{t.errors[state.error]}</p>}
          {state.ok && <p className="mt-4 rounded-xl bg-mist px-4 py-3 text-leaf-dark">{okText ?? t.ui.saved}</p>}
        </div>
      </form>
    </FormContext>
  );
}

/** Splits a long form into short screens. Everything stays in one form, so nothing is lost when going back. */
export function Steps({ names, children, submit }: { names: string[]; children: ReactNode[]; submit: string }) {
  const { state } = use(FormContext);
  const { t } = useI18n();
  const [step, setStep] = useState(0);
  const [seen, setSeen] = useState(state.at);
  const [failed, setFailed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const last = names.length - 1;
  if (state.at !== seen) { setSeen(state.at); setFailed(!!state.fields); }
  useEffect(() => {
    // The server found a mistake: open the screen that contains it.
    if (!failed) return;
    const screens = [...(box.current?.children ?? [])];
    const wrong = screens.findIndex((s) => s.querySelector('[aria-invalid="true"], [data-invalid="true"]'));
    if (wrong >= 0) setStep(wrong);
    setFailed(false);
  }, [failed]);

  function next() {
    const fields = box.current?.children[step].querySelectorAll<HTMLInputElement>('input, select, textarea') ?? [];
    for (const field of fields) if (!field.reportValidity()) return;
    setStep(step + 1);
    box.current?.scrollIntoView({ block: 'nearest' });
  }
  return (
    <>
      <p className="mb-1 text-[0.94rem] text-ink-soft">{fill(t.ui.step, { n: step + 1, total: names.length })}</p>
      <div aria-hidden className="mb-4 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${names.length}, 1fr)` }}>
        {names.map((name, i) => <span key={name} className={clsx('h-1.5 rounded-full', i <= step ? 'bg-leaf' : 'bg-sand')} />)}
      </div>
      <h2 className="mb-5 text-xl" aria-live="polite">{names[step]}</h2>
      <div ref={box} onKeyDown={(e) => { if (e.key === 'Enter' && step < last && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); next(); } }}>
        {children.map((screen, i) => <div key={names[i]} hidden={i !== step} className="space-y-6">{screen}</div>)}
      </div>
      <div className="mt-7 flex flex-wrap gap-3">
        {step > 0 && <button type="button" onClick={() => setStep(step - 1)} className={buttonClass('quiet')}>{t.ui.previous}</button>}
        {step < last ? <button type="button" key="next" onClick={next} className={buttonClass('primary')}>{t.ui.next}</button> : <SubmitButton key="send">{submit}</SubmitButton>}
      </div>
    </>
  );
}

export function SubmitButton({ children, look, small, className, ...props }: ComponentProps<'button'> & { look?: Parameters<typeof buttonClass>[0]; small?: boolean }) {
  const { pending } = use(FormContext);
  const { t } = useI18n();
  return (
    <button type="submit" disabled={pending} className={clsx(buttonClass(look, small), className)} {...props}>
      {pending ? <><LoaderCircle className="size-5 animate-spin" aria-hidden />{t.ui.saving}</> : children}
    </button>
  );
}

function useField(name: string) {
  const { state } = use(FormContext);
  const { t } = useI18n();
  const id = useId();
  const key = state.fields?.[name];
  return { id, error: key && t.errors[key] };
}

function Shell({ id, label, hint, error, optional, className, children }: {
  id: string; label: string; hint?: string; error?: string; optional?: boolean; className?: string; children: ReactNode;
}) {
  const { t } = useI18n();
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block font-medium text-forest">
        {label}{optional && <span className="font-normal text-ink-soft"> ({t.ui.optional})</span>}
      </label>
      {children}
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-[0.92rem] text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-error`} className="mt-1.5 text-[0.95rem] text-clay">{error}</p>}
    </div>
  );
}

type Common = { name: string; label: string; hint?: string; optional?: boolean; wrap?: string };
const describe = (id: string, hint?: string, error?: string) => [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;

export function TextField({ name, label, hint, optional, wrap, ...props }: Common & ComponentProps<'input'>) {
  const { id, error } = useField(name);
  return (
    <Shell {...{ id, label, hint, error, optional }} className={wrap}>
      <input id={id} name={name} type="text" className="field" aria-invalid={!!error} aria-describedby={describe(id, hint, error)} {...props} />
    </Shell>
  );
}

export function TextArea({ name, label, hint, optional, wrap, rows = 4, ...props }: Common & ComponentProps<'textarea'>) {
  const { id, error } = useField(name);
  return (
    <Shell {...{ id, label, hint, error, optional }} className={wrap}>
      <textarea id={id} name={name} rows={rows} className="field" aria-invalid={!!error} aria-describedby={describe(id, hint, error)} {...props} />
    </Shell>
  );
}

export function SelectField({ name, label, hint, optional, wrap, options, placeholder, ...props }: Common & ComponentProps<'select'> & { options: Record<string, string>; placeholder?: string }) {
  const { id, error } = useField(name);
  return (
    <Shell {...{ id, label, hint, error, optional }} className={wrap}>
      <select id={id} name={name} className="field" aria-invalid={!!error} aria-describedby={describe(id, hint, error)} {...props}>
        {placeholder !== undefined && <option value="">{placeholder}</option>}
        {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </Shell>
  );
}

export function CheckField({ name, label, hint, defaultChecked }: { name: string; label: string; hint?: string; defaultChecked?: boolean }) {
  return (
    <label className="flex items-start gap-3 py-1">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} className="mt-1 size-5 accent-leaf" />
      <span><span className="font-medium text-forest">{label}</span>{hint && <span className="block text-[0.92rem] text-ink-soft">{hint}</span>}</span>
    </label>
  );
}

/** Large tappable choices instead of a drop-down list. */
export function ChoiceField({ name, label, options, help, value, defaultValue, onChange, columns = 'grid-cols-2', required }: {
  name: string; label: string; options: Record<string, string>; help?: Record<string, string>;
  value?: string; defaultValue?: string; onChange?: (value: string) => void; columns?: string; required?: boolean;
}) {
  const { id, error } = useField(name);
  return (
    <fieldset aria-describedby={error ? `${id}-error` : undefined}>
      <legend className="mb-2 font-medium text-forest">{label}</legend>
      <div className={clsx('grid gap-2', columns)}>
        {Object.entries(options).map(([key, text]) => (
          <label key={key} className="relative flex min-h-12 items-center rounded-xl border border-line bg-white px-3.5 py-2.5 transition-colors hover:border-sage has-checked:border-leaf has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-leaf">
            <input type="radio" name={name} value={key} className="sr-only" data-invalid={!!error} required={required}
              {...(onChange ? { checked: value === key, onChange: () => onChange(key) } : { defaultChecked: defaultValue === key })} />
            <span><span className="font-medium text-forest">{text}</span>{help && <span className="mt-0.5 block text-[0.92rem] leading-snug text-ink-soft">{help[key]}</span>}</span>
          </label>
        ))}
      </div>
      {error && <p id={`${id}-error`} className="mt-1.5 text-[0.95rem] text-clay">{error}</p>}
    </fieldset>
  );
}

/** Image picker with an instant preview and a check before sending. */
export function ImageField({ name, label, hint, current }: { name: string; label: string; hint?: string; current?: string }) {
  const { id, error } = useField(name);
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string>();
  const [problem, setProblem] = useState<string>();
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const clear = () => { if (input.current) input.current.value = ''; setPreview(undefined); };
  const src = preview ?? current;
  return (
    <Shell id={id} label={label} hint={hint ?? t.ui.photoHelp} error={problem ?? error} optional>
      <div className="flex items-center gap-4">
        {src && (
          // Private file served by our own route: the image optimizer cannot fetch it with the user's session.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={src} alt="" className="size-20 shrink-0 rounded-xl border border-line object-cover" />
        )}
        <div className="min-w-0 grow">
          {/* The browser writes "Choose file" in its own language, so our label stands in for the native button. */}
          <label htmlFor={id} className={clsx(buttonClass('secondary', true), 'relative has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-leaf')}>
            {t.ui.choose}
          <input ref={input} id={id} name={name} type="file" accept="image/jpeg,image/png,image/webp" aria-label={label} aria-describedby={describe(id, 'hint', problem ?? error)}
            className="absolute inset-0 size-full opacity-0 file:hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              setProblem(undefined);
              if (!file) return setPreview(undefined);
              if (file.size > 5 * 1024 * 1024) { clear(); return setProblem(t.errors.too_big); }
              if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) { clear(); return setProblem(t.errors.bad_type); }
              setPreview(URL.createObjectURL(file));
            }} />
          </label>
          {preview && <button type="button" onClick={clear} className={clsx(buttonClass('quiet', true), 'ms-2')}>{t.ui.remove}</button>}
        </div>
      </div>
    </Shell>
  );
}

/** Two taps to delete: the first one asks. */
export function DeleteButton({ action, fields }: { action: Action; fields: Record<string, string> }) {
  const { t } = useI18n();
  const [asking, setAsking] = useState(false);
  if (!asking) return <button type="button" onClick={() => setAsking(true)} className={buttonClass('quiet', true)}>{t.ui.delete}</button>;
  return (
    <ActionForm action={action} className="inline-flex flex-wrap items-center gap-2">
      {Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
      <span className="text-[0.95rem]">{t.ui.confirmDelete}</span>
      <SubmitButton look="danger" small>{t.ui.delete}</SubmitButton>
      <button type="button" onClick={() => setAsking(false)} className={buttonClass('quiet', true)}>{t.ui.cancel}</button>
    </ActionForm>
  );
}

export function CopyButton({ text, small }: { text: string; small?: boolean }) {
  const { t } = useI18n();
  const [copied, setCopied] = useState(false);
  return (
    <button type="button" className={buttonClass('secondary', small)} onClick={async () => {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }}><span aria-live="polite">{copied ? t.ui.copied : t.ui.copy}</span></button>
  );
}
