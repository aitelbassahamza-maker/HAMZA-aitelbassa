import 'server-only';
import { revalidatePath } from 'next/cache';
import { unstable_rethrow } from 'next/navigation';
import type { z } from 'zod';
import { requireAdmin, requireClient, type Client, type Viewer } from '@/lib/auth';
import { failure, parseForm, success, type ActionState } from '@/lib/forms';
import { defaultLocale, isLocale, type Locale } from '@/lib/i18n/config';
import { saveImage } from '@/lib/storage';

export const formLocale = (form: FormData): Locale => {
  const value = form.get('locale');
  return isLocale(value) ? value : defaultLocale;
};

class UploadProblem extends Error {
  constructor(public field: string, public code: 'too_big' | 'bad_type' | 'too_many') { super(code); }
}

/** Stores an optional image of a form. A refused file becomes a message under its field. */
export async function storeUpload(coopId: string, kind: 'logo' | 'product', field: string, file?: File): Promise<string | null> {
  if (!file) return null;
  const result = await saveImage(coopId, kind, file);
  if ('error' in result) throw new UploadProblem(field, result.error);
  return result.id;
}

type Outcome = Promise<ActionState | void>;
async function run<S extends z.ZodType, Me>(me: Me, schema: S, form: FormData, locale: Locale, work: (data: z.output<S>, me: Me, locale: Locale) => Outcome): Promise<ActionState> {
  const { data, state } = parseForm(schema, form);
  if (state) return state;
  try {
    const result = (await work(data, me, locale)) ?? success();
    if (result.ok) revalidatePath('/', 'layout');
    return result;
  } catch (error) {
    unstable_rethrow(error); // redirects travel as exceptions
    if (error instanceof UploadProblem) return failure('check', { [error.field]: error.code });
    console.error(error);
    return failure('generic');
  }
}

/** Every client action goes through here: check the person, check the fields, then work. */
export async function clientAction<S extends z.ZodType>(schema: S, form: FormData, work: (data: z.output<S>, me: Client, locale: Locale) => Outcome) {
  const locale = formLocale(form);
  return run(await requireClient(locale), schema, form, locale, work);
}

export async function adminAction<S extends z.ZodType>(schema: S, form: FormData, work: (data: z.output<S>, me: Viewer, locale: Locale) => Outcome) {
  const locale = formLocale(form);
  return run(await requireAdmin(locale), schema, form, locale, work);
}
