import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { PGlite, types } from '@electric-sql/pglite';
import { seedReference } from './seed-reference';
import { seedDemo } from './seed-demo';

/** The small part of Supabase that the migrations rely on. */
const SUPABASE_SHIM = `
  create role anon; create role authenticated;
  create schema auth;
  create table auth.users (
    id uuid primary key default gen_random_uuid(),
    email text unique, encrypted_password text,
    raw_user_meta_data jsonb default '{}', created_at timestamptz default now()
  );
  create table auth.demo_tokens (
    hash text primary key, user_id uuid not null references auth.users (id) on delete cascade,
    kind text not null check (kind in ('session', 'recovery')), expires_at timestamptz not null
  );
  create function auth.uid() returns uuid language sql stable as $$
    select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated;
  grant execute on function auth.uid() to anon, authenticated;
`;

export const migrationsDir = path.join(/* turbopackIgnore: true */ process.cwd(), 'supabase', 'migrations');

export async function migrationFiles() {
  return (await readdir(migrationsDir)).filter((f) => f.endsWith('.sql')).sort();
}

/** Opens (and on first use creates and fills) an embedded database. No directory = in memory, for tests. */
export async function bootstrap(dataDir?: string, { demoData = true } = {}): Promise<PGlite> {
  const db = await PGlite.create({
    dataDir,
    parsers: { [types.INT8]: Number, [types.NUMERIC]: Number, [types.DATE]: (value: string) => value },
  });
  const { rows } = await db.query<{ ready: boolean }>(`select to_regclass('public.settings') is not null as ready`);
  if (!rows[0].ready) {
    await db.transaction(async (tx) => {
      await tx.exec(SUPABASE_SHIM);
      for (const file of await migrationFiles()) await tx.exec(await readFile(path.join(migrationsDir, file), 'utf8'));
      const query = (text: string, params: unknown[]) => tx.query(text, params as unknown[]);
      await seedReference(query);
      if (demoData) await seedDemo(query);
    });
  }
  return db;
}
