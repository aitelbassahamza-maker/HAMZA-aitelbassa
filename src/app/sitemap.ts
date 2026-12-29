import type { MetadataRoute } from 'next';
import { env } from '@/lib/env';
import { locales } from '@/lib/i18n/config';
import siteFr from '@/content/site/fr';

export const dynamic = 'force-dynamic';
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ['', '/about', '/services', ...Object.keys(siteFr.services.items).map((s) => `/services/${s}`), '/pricing', '/contact'];
  return pages.flatMap((page) => locales.map((l) => ({ url: `${env.siteUrl}/${l}${page}`, alternates: { languages: Object.fromEntries(locales.map((x) => [x, `${env.siteUrl}/${x}${page}`])) } })));
}
