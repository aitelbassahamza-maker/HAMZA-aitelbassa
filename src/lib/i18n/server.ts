import 'server-only';
import { notFound } from 'next/navigation';
import siteFr from '@/content/site/fr';
import siteAr from '@/content/site/ar';
import siteEn from '@/content/site/en';
import appFr from '@/content/app/fr';
import appAr from '@/content/app/ar';
import appEn from '@/content/app/en';
import type { ClientDict } from './client';
import { isLocale, type Locale } from './config';

const site = { fr: siteFr, ar: siteAr, en: siteEn };
const app = { fr: appFr, ar: appAr, en: appEn };

export const siteDict = (locale: Locale) => site[locale];
export const appDict = (locale: Locale) => app[locale];

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function getLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

/** The words sent to the browser: administration and PDF texts stay on the server. */
export function clientDict(locale: Locale): ClientDict {
  const words: Partial<ReturnType<typeof appDict>> = { ...app[locale] };
  delete words.admin;
  delete words.pdf;
  return words as ClientDict;
}
