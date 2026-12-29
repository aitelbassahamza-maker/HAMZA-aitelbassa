'use client';
import { createContext, use, type ReactNode } from 'react';
import type { AppDict } from '@/content/app/fr';
import type { Locale } from './config';

/** Interactive components get their words here, so only one language reaches the browser. */
export type ClientDict = Omit<AppDict, 'admin' | 'pdf'>;
const Context = createContext<{ locale: Locale; t: ClientDict } | null>(null);

export function I18nProvider({ locale, t, children }: { locale: Locale; t: ClientDict; children: ReactNode }) {
  return <Context value={{ locale, t }}>{children}</Context>;
}

export function useI18n() {
  const value = use(Context);
  if (!value) throw new Error('I18nProvider is missing');
  return value;
}
