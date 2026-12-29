import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { createClient, type AuthError } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { env } from '@/lib/env';
import { cookieOptions } from './cookie-options';
import type { AuthCode, AuthProvider, SignUpInput } from './types';

async function client() {
  const jar = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseKey, {
    cookieOptions,
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (list) => {
        try {
          for (const { name, value, options } of list) jar.set(name, value, options);
        } catch {
          // Pages cannot write cookies; proxy.ts refreshes the session instead.
        }
      },
    },
  });
}

/** Uses the secret key: server only, administrator actions only. */
export const supabaseAdmin = () =>
  createClient(env.supabaseUrl, env.supabaseSecret, { auth: { persistSession: false, autoRefreshToken: false } });

function codeOf(error: AuthError | null): AuthCode {
  if (!error) return 'ok';
  if (error.code === 'user_already_exists' || error.code === 'email_exists') return 'email_taken';
  if (error.code === 'invalid_credentials' || error.code === 'email_not_confirmed') return 'bad_credentials';
  if (error.status === 429) return 'too_many';
  if (error.code === 'otp_expired') return 'expired';
  console.error('Supabase Auth:', error.code, error.message);
  return 'failed';
}

const split = ({ email, password, ...data }: SignUpInput) => ({ email, password, data });

export const supabaseAuth: AuthProvider = {
  async currentUserId() {
    const { data } = await (await client()).auth.getClaims();
    return data?.claims.sub ?? null;
  },
  async signUp(input) {
    const { email, password, data } = split(input);
    const result = await (await client()).auth.signUp({ email, password, options: { data, emailRedirectTo: `${env.siteUrl}/${input.locale}` } });
    if (result.error) return codeOf(result.error);
    // Supabase hides existing accounts by returning a user without identities: same answer for both.
    return result.data.session ? 'ok' : 'confirm_email';
  },
  async signIn(email, password) {
    return codeOf((await (await client()).auth.signInWithPassword({ email, password })).error);
  },
  async signOut() {
    await (await client()).auth.signOut({ scope: 'local' });
  },
  async requestReset(email, locale) {
    const { error } = await (await client()).auth.resetPasswordForEmail(email, { redirectTo: `${env.siteUrl}/${locale}` });
    return error?.status === 429 ? 'too_many' : 'ok'; // never reveals whether the address exists
  },
  async verifyLink(token, type) {
    return codeOf((await (await client()).auth.verifyOtp({ token_hash: token, type: type === 'signup' ? 'email' : 'recovery' })).error);
  },
  async updatePassword(password) {
    return codeOf((await (await client()).auth.updateUser({ password })).error);
  },
  async createUser(input) {
    const { email, password, data } = split(input);
    const result = await supabaseAdmin().auth.admin.createUser({ email, password, email_confirm: true, user_metadata: data });
    return { code: codeOf(result.error), id: result.data.user?.id };
  },
  async updateEmail(userId, email) {
    return codeOf((await supabaseAdmin().auth.admin.updateUserById(userId, { email, email_confirm: true })).error);
  },
};
