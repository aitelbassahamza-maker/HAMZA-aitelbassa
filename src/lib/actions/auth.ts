'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { auth, getViewer } from '@/lib/auth';
import { DEMO_ACCOUNTS } from '@/lib/db/seed-demo';
import { isDemo } from '@/lib/env';
import { email, failure, newPassword, parseForm, phone, requiredText, success, text, type ActionState, type ErrorKey } from '@/lib/forms';
import { formLocale } from './run';
import type { AuthCode } from '@/lib/auth/types';

const errorOf = (code: AuthCode): ErrorKey => (code === 'ok' || code === 'confirm_email' ? 'generic' : code);

export async function login(_: ActionState, form: FormData): Promise<ActionState> {
  const { data, state } = parseForm(z.object({ email, password: requiredText(200) }), form);
  if (state) return state;
  const code = await auth().signIn(data.email, data.password);
  if (code !== 'ok') return failure(errorOf(code));
  redirect(`/${formLocale(form)}/enter`);
}

export async function demoLogin(_: ActionState, form: FormData): Promise<ActionState> {
  if (!isDemo()) return failure('generic');
  const account = DEMO_ACCOUNTS[form.get('who') === 'admin' ? 'admin' : 'client'];
  const code = await auth().signIn(account.email, account.password);
  if (code !== 'ok') return failure(errorOf(code));
  redirect(`/${formLocale(form)}/enter`);
}

export async function register(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    full_name: requiredText(120), business_name: requiredText(120), category: requiredText(30), city: requiredText(80),
    phone, email, password: newPassword, plan: text(40),
  });
  const { data, state } = parseForm(schema, form);
  if (state) return state;
  const locale = formLocale(form);
  const { plan, ...input } = data;
  const code = await auth().signUp({ ...input, locale });
  if (code === 'confirm_email') return success();
  if (code !== 'ok') return failure(errorOf(code), code === 'email_taken' ? { email: 'email_taken' } : undefined);
  redirect(`/${locale}/app${/^[\w-]+$/.test(plan) ? `/billing?plan=${plan}` : ''}`);
}

export async function forgotPassword(_: ActionState, form: FormData): Promise<ActionState> {
  const { data, state } = parseForm(z.object({ email }), form);
  if (state) return state;
  const code = await auth().requestReset(data.email, formLocale(form));
  return code === 'ok' ? success() : failure(errorOf(code));
}

export async function setPassword(_: ActionState, form: FormData): Promise<ActionState> {
  const { data, state } = parseForm(z.object({ password: newPassword, repeat: requiredText(200) })
    .refine((v) => v.password === v.repeat, { path: ['repeat'], message: 'mismatch' }), form);
  if (state) return state;
  if (!(await getViewer())) return failure('expired');
  const code = await auth().updatePassword(data.password);
  if (code !== 'ok') return failure(errorOf(code));
  if (form.get('stay')) return success();
  redirect(`/${formLocale(form)}/enter`);
}

export async function logout(form: FormData) {
  await auth().signOut();
  redirect(`/${formLocale(form)}`);
}
