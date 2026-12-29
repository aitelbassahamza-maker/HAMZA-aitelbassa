'use server';
import { headers } from 'next/headers';
import { z } from 'zod';
import { asSystem } from '@/lib/db';
import { allow } from '@/lib/rate-limit';
import { email, failure, optionalPhone, parseForm, requiredText, success, type ActionState } from '@/lib/forms';

export async function sendContact(_: ActionState, form: FormData): Promise<ActionState> {
  if (form.get('company_url')) return success(); // a robot: pretend it worked
  const { data, state } = parseForm(z.object({ name: requiredText(120), email, phone: optionalPhone, message: requiredText(3000) }), form);
  if (state) return state;
  const from = (await headers()).get('x-forwarded-for')?.split(',')[0] ?? 'local';
  if (!allow(`contact:${from}`, 5, 10 * 60_000)) return failure('too_many');
  await asSystem((sql) => sql`insert into contact_messages (name, email, phone, message) values (${data.name}, ${data.email}, ${data.phone}, ${data.message})`);
  return success();
}
