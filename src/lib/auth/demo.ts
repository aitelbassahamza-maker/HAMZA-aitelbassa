import 'server-only';
import { createHash, randomBytes } from 'node:crypto';
import { appendFile } from 'node:fs/promises';
import path from 'node:path';
import { cookies } from 'next/headers';
import { asSystem } from '@/lib/db';
import { demoDir } from '@/lib/db/demo';
import { env } from '@/lib/env';
import { checkPassword, hashPassword } from './password';
import type { AuthProvider, SignUpInput } from './types';

const COOKIE = 'cdb_session';
const WEEK = 7 * 24 * 3600;
const sha = (value: string) => createHash('sha256').update(value).digest('hex');

async function issue(userId: string, kind: 'session' | 'recovery', seconds: number) {
  const token = randomBytes(32).toString('base64url');
  await asSystem((sql) => sql`insert into auth.demo_tokens (hash, user_id, kind, expires_at)
    values (${sha(token)}, ${userId}, ${kind}, now() + make_interval(secs => ${seconds}))`);
  return token;
}

async function openSession(userId: string) {
  (await cookies()).set(COOKIE, await issue(userId, 'session', WEEK), {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: WEEK, secure: env.siteUrl.startsWith('https://'),
  });
}

async function insertUser(input: SignUpInput) {
  const { email, password, ...meta } = input;
  const hash = await hashPassword(password);
  const [row] = await asSystem((sql) => sql<{ id: string }>`
    insert into auth.users (email, encrypted_password, raw_user_meta_data)
    values (${email.toLowerCase()}, ${hash}, ${JSON.stringify(meta)}) on conflict (email) do nothing returning id`);
  return row?.id;
}

// Compared against when the email is unknown, so both cases take the same time.
const decoy = hashPassword(randomBytes(16).toString('hex'));
const failures = new Map<string, { count: number; until: number }>();

/** Accounts of the embedded demo database. Supabase Auth replaces this file once it is connected. */
export const demoAuth: AuthProvider = {
  async currentUserId() {
    const token = (await cookies()).get(COOKIE)?.value;
    if (!token) return null;
    const [row] = await asSystem((sql) => sql<{ user_id: string }>`
      select user_id from auth.demo_tokens where hash = ${sha(token)} and kind = 'session' and expires_at > now()`);
    return row?.user_id ?? null;
  },

  async signUp(input) {
    const id = await insertUser(input);
    if (!id) return 'email_taken';
    await openSession(id);
    return 'ok';
  },

  async signIn(email, password) {
    const key = email.toLowerCase();
    const seen = failures.get(key);
    if (seen && seen.count >= 8 && seen.until > Date.now()) return 'too_many';
    const [user] = await asSystem((sql) => sql<{ id: string; encrypted_password: string }>`
      select id, encrypted_password from auth.users where email = ${key}`);
    const valid = await checkPassword(password, user?.encrypted_password ?? (await decoy));
    if (!user || !valid) {
      const count = seen && seen.until > Date.now() ? seen.count + 1 : 1;
      failures.set(key, { count, until: Date.now() + 15 * 60_000 });
      return 'bad_credentials';
    }
    failures.delete(key);
    await openSession(user.id);
    return 'ok';
  },

  async signOut() {
    const jar = await cookies();
    const token = jar.get(COOKIE)?.value;
    if (token) await asSystem((sql) => sql`delete from auth.demo_tokens where hash = ${sha(token)}`);
    jar.delete(COOKIE);
  },

  async requestReset(email, locale) {
    const [user] = await asSystem((sql) => sql<{ id: string }>`select id from auth.users where email = ${email.toLowerCase()}`);
    if (user) {
      // The demo sends no email: the link is written to a local file that only the operator can read.
      const link = `${env.siteUrl}/${locale}/auth/confirm?type=recovery&token_hash=${await issue(user.id, 'recovery', 3600)}`;
      await appendFile(path.join(demoDir(), 'outbox.log'), `${new Date().toISOString()} ${email} ${link}\n`, { mode: 0o600 });
    }
    return 'ok';
  },

  async verifyLink(token, type) {
    if (type !== 'recovery') return 'expired';
    const [row] = await asSystem((sql) => sql<{ user_id: string }>`
      delete from auth.demo_tokens where hash = ${sha(token)} and kind = 'recovery' and expires_at > now() returning user_id`);
    if (!row) return 'expired';
    await openSession(row.user_id);
    return 'ok';
  },

  async updatePassword(password) {
    const id = await demoAuth.currentUserId();
    if (!id) return 'expired';
    const hash = await hashPassword(password);
    await asSystem(async (sql) => {
      await sql`update auth.users set encrypted_password = ${hash} where id = ${id}`;
      await sql`delete from auth.demo_tokens where user_id = ${id}`; // signs out every other device
    });
    await openSession(id);
    return 'ok';
  },

  async createUser(input) {
    const id = await insertUser(input);
    return id ? { code: 'ok', id } : { code: 'email_taken' };
  },

  async updateEmail(userId, email) {
    const rows = await asSystem((sql) => sql`
      update auth.users set email = ${email.toLowerCase()} where id = ${userId}
      and not exists (select 1 from auth.users where email = ${email.toLowerCase()} and id <> ${userId}) returning id`);
    return rows.length ? 'ok' : 'email_taken';
  },
};
