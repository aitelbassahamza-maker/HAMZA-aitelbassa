import { z } from 'zod';
import type { AppDict } from '@/content/app/fr';

export type ErrorKey = keyof AppDict['errors'];
export type ActionState = {
  ok?: boolean;
  error?: ErrorKey;
  fields?: Record<string, ErrorKey>;
  /** Free data for the component, for example a new id or a temporary password. */
  data?: Record<string, string>;
  /** Changes on every answer, so the same message can be announced twice. */
  at?: number;
};

export const success = (data?: Record<string, string>): ActionState => ({ ok: true, data, at: Date.now() });
export const failure = (error: ErrorKey, fields?: Record<string, ErrorKey>): ActionState => ({ error, fields, at: Date.now() });

/** Zod messages are keys of the "errors" dictionary; anything else becomes "invalid". */
export function parseForm<S extends z.ZodType>(schema: S, form: FormData): { data: z.output<S>; state?: undefined } | { data?: undefined; state: ActionState } {
  const input: Record<string, unknown> = {};
  for (const key of new Set(form.keys())) {
    if (key.startsWith('$')) continue;
    const value = form.get(key);
    input[key] = value instanceof File ? (value.size > 0 ? value : undefined) : value;
  }
  const result = schema.safeParse(input);
  if (result.success) return { data: result.data };
  const fields: Record<string, ErrorKey> = {};
  const known = ['required', 'email', 'password', 'mismatch', 'past'];
  for (const issue of result.error.issues) {
    const name = String(issue.path[0] ?? '');
    fields[name] ??= (known.includes(issue.message) ? issue.message : 'invalid') as ErrorKey;
  }
  return { state: failure('check', fields) };
}

export const text = (max = 200) => z.string().trim().max(max).default('');
export const requiredText = (max = 200) => z.string('required').trim().min(1, 'required').max(max);
export const email = z.string('required').trim().min(1, 'required').max(200).pipe(z.email('email'));
export const phone = z.string('required').trim().min(1, 'required').regex(/^[+\d][\d\s().-]{7,24}$/, 'invalid');
export const optionalPhone = z.string().trim().regex(/^([+\d][\d\s().-]{7,24})?$/, 'invalid').default('');
export const newPassword = z.string('required').min(8, 'password').max(72);
/** People type "monsite.ma" or "@moncompte": both become full addresses. */
export const webLink = z.string().trim().max(300).default('')
  .transform((v) => (v === '' || /^https?:\/\//i.test(v) ? v : /^@[\w.]+$/.test(v) ? `https://www.instagram.com/${v.slice(1)}` : `https://${v}`))
  .refine((v) => v === '' || (/^https?:\/\/[^\s/]+\.[^\s]+$/i.test(v) && URL.canParse(v)), 'invalid');
export const id = z.uuid();
export const upload = z.instanceof(File).optional();
export const checkbox = z.literal('on').optional().transform((v) => v === 'on');
export const wholeNumber = (min: number, max: number) => z.coerce.number('invalid').int().min(min).max(max);
/** An empty box means "no value", not zero. */
export const optionalNumber = (max: number) =>
  z.string().trim().default('').transform((v) => (v === '' ? null : Number(v.replace(',', '.')))).refine((v) => v === null || (Number.isFinite(v) && v >= 0 && v <= max), 'invalid');
export const isId = (value: string) => z.uuid().safeParse(value).success;
