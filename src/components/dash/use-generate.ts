'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ErrorKey } from '@/lib/forms';
import { useI18n } from '@/lib/i18n/client';
import type { Content } from './result';

type Answer = { id: string; output: Content['output']; source: Content['source']; credits: number; photo_id: string | null };

/** Calls our own AI route. The browser never talks to the AI service and never sees a key. */
export function useGenerate(startCredits: number) {
  const { t } = useI18n();
  const router = useRouter();
  const [credits, setCredits] = useState(startCredits);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [result, setResult] = useState<Content>();
  const [photoId, setPhotoId] = useState<string>();

  async function generate(form: FormData): Promise<boolean> {
    setBusy(true);
    setError(undefined);
    try {
      const response = await fetch('/api/ai/generate', { method: 'POST', body: form });
      const data = (await response.json()) as Answer & { error?: ErrorKey };
      if (!response.ok || data.error) {
        setError(t.errors[data.error ?? 'generic']);
        return false;
      }
      setCredits(data.credits);
      setPhotoId(data.photo_id ?? undefined);
      setResult({ id: data.id, output: data.output, source: data.source, saved: false, language: String(form.get('language')), title: String(form.get('product')) });
      router.refresh();
      return true;
    } catch {
      setError(t.errors.generic);
      return false;
    } finally {
      setBusy(false);
    }
  }
  return { generate, credits, busy, error, result, photoId, reset: () => { setResult(undefined); setPhotoId(undefined); setError(undefined); } };
}
