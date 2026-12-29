export const locales = ['fr', 'ar', 'en'] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = 'fr';
export const localeNames: Record<Locale, string> = { fr: 'Français', ar: 'العربية', en: 'English' };

export const isLocale = (value: unknown): value is Locale => locales.includes(value as Locale);
export const dirOf = (locale: Locale) => (locale === 'ar' ? 'rtl' : 'ltr');

/** Text stored in the database in three languages. */
export type Localized<T = string> = Partial<Record<Locale, T>>;
export const pick = <T,>(value: Localized<T> | null | undefined, locale: Locale): T | undefined =>
  value?.[locale] ?? value?.fr ?? value?.en ?? value?.ar;

// Thousands are separated by a space: in Morocco 1.200 could be read as a decimal number.
const intl: Record<Locale, string> = { fr: 'fr-FR', ar: 'fr-FR', en: 'en-GB' };
export const formatNumber = (n: number, locale: Locale) => new Intl.NumberFormat(intl[locale], { maximumFractionDigits: 2 }).format(n).replace(/\u202f/g, '\u00a0');
export const formatMad = (n: number, locale: Locale) => `${formatNumber(n, locale)} ${locale === 'ar' ? 'درهم' : 'MAD'}`;
export const formatDate = (d: string | Date, locale: Locale) =>
  new Intl.DateTimeFormat(locale === 'ar' ? 'ar-MA-u-nu-latn' : intl[locale], { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Casablanca' }).format(new Date(d));

/** Short facts on one line, with the comma of the language. */
export const list = (locale: Locale, ...parts: (string | null | undefined | false)[]) => parts.filter(Boolean).join(locale === 'ar' ? '، ' : ', ');

/** fill('Bonjour {name}', { name }) */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
