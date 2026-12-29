import 'server-only';
import { cache } from 'react';
import { notFound, redirect } from 'next/navigation';
import { asUser, asSystem } from '@/lib/db';
import { isDemo } from '@/lib/env';
import type { Locale } from '@/lib/i18n/config';
import { demoAuth } from './demo';
import { supabaseAuth } from './supabase';
import type { AuthProvider } from './types';

export const auth = (): AuthProvider => (isDemo() ? demoAuth : supabaseAuth);

export type Viewer = {
  id: string; role: 'client' | 'admin'; status: 'active' | 'suspended'; full_name: string; email: string; phone: string;
};
export type Client = Viewer & { coop: { id: string; name: string; category: string; city: string; region: string } };

export const getViewer = cache(async (): Promise<Viewer | null> => {
  const id = await auth().currentUserId();
  if (!id) return null;
  const [row] = await asSystem((sql) => sql<Viewer>`
    select id, role, status, full_name, email, phone from profiles where id = ${id}`);
  return row ?? null;
});

/** Call at the top of every client page and action: layouts alone do not protect data. */
export const requireClient = cache(async (locale: Locale): Promise<Client> => {
  const viewer = await getViewer();
  if (!viewer) redirect(`/${locale}/login`);
  if (viewer.status !== 'active') redirect(`/${locale}/suspended`);
  if (viewer.role === 'admin') redirect(`/${locale}/admin`);
  const [coop] = await asUser(viewer.id, (sql) => sql<Client['coop']>`select id, name, category, city, region from cooperatives`);
  if (!coop) redirect(`/${locale}/login`);
  return { ...viewer, coop };
});

/** Call at the top of every administration page and action. Others see a plain "not found". */
export const requireAdmin = cache(async (locale: Locale): Promise<Viewer> => {
  const viewer = await getViewer();
  if (!viewer) redirect(`/${locale}/login`);
  if (viewer.role !== 'admin' || viewer.status !== 'active') notFound();
  return viewer;
});
