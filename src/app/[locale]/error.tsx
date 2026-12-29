'use client';
import { useI18n } from '@/lib/i18n/client';
import { buttonClass } from '@/components/ui/basic';

const words = {
  fr: ['Un problème est survenu', 'Réessayez dans un instant. Vos données sont conservées.', 'Réessayer'],
  ar: ['وقع مشكل', 'حاول مرة أخرى بعد لحظات. بياناتك محفوظة.', 'إعادة المحاولة'],
  en: ['Something went wrong', 'Try again in a moment. Your data is safe.', 'Try again'],
};
export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { locale } = useI18n();
  const [title, body, retry] = words[locale];
  return (
    <main className="container-page py-24 text-center">
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-2 mb-7 text-ink-soft">{body}</p>
      <button type="button" onClick={reset} className={buttonClass()}>{retry}</button>
    </main>
  );
}
