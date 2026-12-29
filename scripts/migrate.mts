/**
 * Prepares a Supabase project: tables, access rules, starting content and the private storage bucket.
 * Safe to run again: only new migrations are applied and existing content is never overwritten.
 */
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { seedReference } from '../src/lib/db/seed-reference';
import { connect, need } from './connect';

const url = need('NEXT_PUBLIC_SUPABASE_URL');
const secret = need('SUPABASE_SECRET_KEY');
const db = await connect();
try {
  await db.query('create schema if not exists private');
  await db.query('create table if not exists private.migrations (name text primary key, applied_at timestamptz not null default now())');
  const dir = path.join(process.cwd(), 'supabase', 'migrations');
  for (const name of (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort()) {
    if ((await db.query('select 1 from private.migrations where name = $1', [name])).rowCount) continue;
    await db.query('begin');
    try {
      await db.query(await readFile(path.join(dir, name), 'utf8'));
      await db.query('insert into private.migrations (name) values ($1)', [name]);
      await db.query('commit');
      console.log(`Applied ${name}`);
    } catch (error) {
      await db.query('rollback');
      throw error;
    }
  }
  await seedReference((text, params) => db.query(text, params));
  console.log('Plans, services and courses are ready.');
} finally {
  await db.end();
}

const { error } = await createClient(url, secret, { auth: { persistSession: false } }).storage
  .createBucket('uploads', { public: false, fileSizeLimit: '5MB', allowedMimeTypes: ['image/jpeg', 'image/png'] });
if (error && !/already exists/i.test(error.message)) throw error;
console.log('Private storage bucket is ready.');
