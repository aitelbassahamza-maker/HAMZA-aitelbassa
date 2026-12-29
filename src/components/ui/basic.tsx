import Link from 'next/link';
import { clsx } from 'clsx';
import type { ComponentProps, ReactNode } from 'react';

type Look = 'primary' | 'secondary' | 'quiet' | 'danger' | 'light';
export const buttonClass = (look: Look = 'primary', small = false) =>
  clsx(
    'inline-flex items-center justify-center gap-2 rounded-xl text-center font-medium transition-colors disabled:opacity-60',
    small ? 'min-h-10 px-3.5 py-1.5 text-[0.94rem]' : 'min-h-12 px-5 py-2.5',
    look === 'primary' && 'bg-leaf text-white hover:bg-leaf-dark',
    look === 'secondary' && 'border border-leaf bg-white text-leaf-dark hover:bg-mist',
    look === 'quiet' && 'text-leaf-dark hover:bg-mist',
    look === 'danger' && 'border border-clay bg-white text-clay hover:bg-clay-soft',
    look === 'light' && 'bg-white text-forest hover:bg-mist',
  );

export function ButtonLink({ look, small, className, ...props }: ComponentProps<typeof Link> & { look?: Look; small?: boolean }) {
  return <Link className={clsx(buttonClass(look, small), className as string)} {...props} />;
}

export const Card = ({ className, ...props }: ComponentProps<'section'>) => <section className={clsx('card min-w-0 p-5 md:p-6', className)} {...props} />;

export function PageHeader({ title, lead, children }: { title: string; lead?: string; children?: ReactNode }) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-2xl">
        <h1 className="text-[1.75rem] md:text-[2.1rem]">{title}</h1>
        {lead && <p className="mt-1.5 text-ink-soft">{lead}</p>}
      </div>
      {children}
    </header>
  );
}

const badgeTones = { green: 'bg-mist text-leaf-dark', sand: 'bg-sand text-ink', amber: 'bg-amber-soft text-amber', red: 'bg-clay-soft text-clay' };
export type Tone = keyof typeof badgeTones;
export const Badge = ({ tone = 'sand', children }: { tone?: Tone; children: ReactNode }) => (
  <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.84rem] font-medium whitespace-nowrap', badgeTones[tone])}>{children}</span>
);

export const statusTone = (status: string): Tone =>
  ['active', 'paid', 'delivered', 'done', 'answered', 'confirmed'].includes(status) ? 'green'
    : ['cancelled', 'suspended', 'lost'].includes(status) ? 'red'
      : ['pending', 'past_due', 'open', 'new', 'requested', 'at_risk', 'received'].includes(status) ? 'amber' : 'sand';

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-sand-line bg-sand/50 px-5 py-8 text-center text-ink-soft">
      <p>{children}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Notice({ tone = 'amber', children }: { tone?: 'amber' | 'green' | 'red'; children: ReactNode }) {
  return <p className={clsx('rounded-xl px-4 py-3 text-[0.96rem]', badgeTones[tone])}>{children}</p>;
}

export function Progress({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-sand">
      <div className="h-full rounded-full bg-leaf" style={{ width: `${value}%` }} />
    </div>
  );
}

/** A native disclosure: works without JavaScript and with a keyboard. */
export function Disclosure({ title, children, className, open }: { title: ReactNode; children: ReactNode; className?: string; open?: boolean }) {
  return (
    <details open={open} className={clsx('group', className)}>
      <summary className="flex list-none items-center justify-between gap-3 font-medium text-forest [&::-webkit-details-marker]:hidden">
        <span>{title}</span>
        <span aria-hidden className="text-xl leading-none text-leaf transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="pt-3">{children}</div>
    </details>
  );
}
