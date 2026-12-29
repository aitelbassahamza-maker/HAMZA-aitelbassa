import 'server-only';
import { cache } from 'react';
import { isDemo } from '@/lib/env';
import { demoDatabase } from './demo';
import { postgresDatabase } from './postgres';
import type { Database, Sql } from './types';

export type { Sql } from './types';

const db = (): Database => (isDemo() ? demoDatabase : postgresDatabase);

/** Runs queries as the signed-in user: the database access rules apply to every row. */
export function asUser<T>(userId: string, work: (sql: Sql) => Promise<T>): Promise<T> {
  return db().transaction(async (sql) => {
    await sql`select set_config('request.jwt.claims', ${JSON.stringify({ sub: userId, role: 'authenticated' })}, true)`;
    await sql`select set_config('role', 'authenticated', true)`;
    return work(sql);
  });
}

/** Runs queries as an anonymous visitor. */
export function asVisitor<T>(work: (sql: Sql) => Promise<T>): Promise<T> {
  return db().transaction(async (sql) => {
    await sql`select set_config('role', 'anon', true)`;
    return work(sql);
  });
}

/**
 * Bypasses the access rules. Only for server code that has already checked the role
 * (see requireAdmin) or that acts for the system, such as spending a credit.
 */
export function asSystem<T>(work: (sql: Sql) => Promise<T>): Promise<T> {
  return db().transaction(work);
}

export type PublicSettings = {
  whatsapp_number: string; contact_email: string; contact_phone: string; contact_address: string;
  trial_days: number; trial_credits: number;
};
export const getSettings = cache(async (): Promise<PublicSettings> => {
  const [row] = await asVisitor((sql) => sql<PublicSettings>`
    select whatsapp_number, contact_email, contact_phone, contact_address, trial_days, trial_credits from settings`);
  return row ?? { whatsapp_number: '', contact_email: '', contact_phone: '', contact_address: '', trial_days: 14, trial_credits: 10 };
});
