import { Check } from 'lucide-react';
import { formatDate, type Locale } from '@/lib/i18n/config';
import { appDict } from '@/lib/i18n/server';

const stages = ['received', 'review', 'design', 'development', 'validation', 'delivered'] as const;
export type Event = { id: string; status: string; message: string; created_at: string };

/** The six stages of a website project, with the messages of the team at the stage where they were written. */
export function Timeline({ status, events, locale }: { status: string; events: Event[]; locale: Locale }) {
  const words = appDict(locale).enums.requestStatus;
  const at = stages.indexOf(status as (typeof stages)[number]);
  // A cancelled project shows only what really happened.
  const list = status === 'cancelled' ? [...new Set(events.map((e) => e.status))] : [...stages];
  return (
    <ol>
      {list.map((stage, i) => {
        const done = status === 'cancelled' || i <= at;
        const notes = events.filter((e) => e.status === stage);
        return (
          <li key={stage} aria-current={stage === status ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0 not-last:before:absolute not-last:before:start-[0.95rem] not-last:before:top-8 not-last:before:bottom-0 not-last:before:w-0.5 not-last:before:bg-line">
            <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg text-[0.95rem] font-medium ${done ? 'bg-leaf text-white' : 'bg-sand text-ink-soft'}`}>{done ? <Check className="size-5" aria-hidden /> : i + 1}</span>
            <div className="pt-0.5">
              <p className={stage === status ? 'font-medium text-forest' : done ? '' : 'text-ink-soft'}>{(words as Record<string, string>)[stage]}</p>
              {notes.map((e) => <p key={e.id} className="mt-1 text-[0.95rem] text-ink-soft">{formatDate(e.created_at, locale)}{e.message && <span className="block whitespace-pre-line text-ink">{e.message}</span>}</p>)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
