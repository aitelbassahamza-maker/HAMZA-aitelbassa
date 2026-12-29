import { formatDate, type Locale } from '@/lib/i18n/config';
import { appDict } from '@/lib/i18n/server';

export type Message = { id: string; from_admin: boolean; body: string; created_at: string };

export function Thread({ messages, locale, clientName }: { messages: Message[]; locale: Locale; clientName?: string }) {
  const t = appDict(locale).support;
  return (
    <ul className="space-y-4">
      {messages.map((m) => (
        <li key={m.id} className={`max-w-[88%] rounded-card p-4 ${m.from_admin ? 'bg-mist' : 'ms-auto bg-sand'}`}>
          <p className="mb-1 text-[0.92rem] text-ink-soft"><strong className="text-forest">{m.from_admin ? t.us : clientName ?? t.you}</strong>, {formatDate(m.created_at, locale)}</p>
          <p className="break-words whitespace-pre-line">{m.body}</p>
        </li>
      ))}
    </ul>
  );
}
