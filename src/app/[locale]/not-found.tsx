'use client';
import { useI18n } from '@/lib/i18n/client';
import { ButtonLink } from '@/components/ui/basic';
import { LogoMark } from '@/components/ui/motif';

// Kept here: this page cannot read the address on the server.
const words = {
  fr: ['Cette page n’existe pas', 'Le lien est peut-être ancien.', 'Retour à l’accueil'],
  ar: ['هذه الصفحة غير موجودة', 'ربما الرابط قديم.', 'العودة إلى الرئيسية'],
  en: ['This page does not exist', 'The link may be old.', 'Back to home'],
};
export default function NotFound() {
  const { locale } = useI18n();
  const [title, body, back] = words[locale];
  return (
    <main className="container-page flex min-h-dvh flex-col items-center justify-center text-center">
      <LogoMark className="mb-6 h-20 w-auto" />
      <h1 className="text-3xl">{title}</h1>
      <p className="mt-2 mb-7 text-ink-soft">{body}</p>
      <ButtonLink href={`/${locale}`}>{back}</ButtonLink>
    </main>
  );
}
