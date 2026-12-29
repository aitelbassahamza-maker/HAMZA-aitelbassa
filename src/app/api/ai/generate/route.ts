import { z } from 'zod';
import { aiProvider } from '@/lib/ai';
import { taskBrief } from '@/lib/ai/tools';
import { AiError, audiences, contentLanguages, networks, tones, type AiRequest } from '@/lib/ai/types';
import { getViewer } from '@/lib/auth';
import { PER_MINUTE, recentGenerations, refundCredit, spendCredit } from '@/lib/credits';
import { asSystem, asUser } from '@/lib/db';
import { isDemo } from '@/lib/env';
import { parseForm, requiredText, text, upload, wholeNumber, type ErrorKey } from '@/lib/forms';
import { allow } from '@/lib/rate-limit';
import { sameOrigin } from '@/lib/same-origin';
import { readStored, saveImage } from '@/lib/storage';

export const maxDuration = 120;

const schema = z.object({
  tool: z.enum(['studio', 'product']), content_type: requiredText(40), product: requiredText(120), details: text(1500),
  audience: z.enum(audiences).default('families'), tone: z.enum(tones).default('warm'), network: z.enum(networks).default('facebook'),
  language: z.enum(contentLanguages), variant: wholeNumber(0, 1000).default(0),
  photo: upload, photo_id: z.uuid().optional(),
});
const fail = (error: ErrorKey, status: number) => Response.json({ error }, { status });

/** The only door to the AI. The key stays on the server and every text is counted before it is written. */
export async function POST(request: Request) {
  if (!sameOrigin(request)) return fail('generic', 403);
  const viewer = await getViewer();
  if (!viewer || viewer.role !== 'client' || viewer.status !== 'active') return fail('expired', 401);

  const form = await request.formData().catch(() => null);
  if (!form) return fail('check', 400);
  const { data, state } = parseForm(schema, form);
  if (state) return Response.json({ error: state.error, fields: state.fields }, { status: 400 });
  if (!taskBrief(data.tool, data.content_type)) return fail('check', 400);

  const [me] = await asUser(viewer.id, (sql) => sql<AiRequest['business'] & { id: string }>`
    select c.id, c.name, c.category, c.city, b.description from cooperatives c join business_profiles b on b.cooperative_id = c.id`);
  if (!me) return fail('generic', 403);
  if (!allow(`ai:${me.id}`, PER_MINUTE, 60_000) || (await recentGenerations(me.id)) >= PER_MINUTE) return fail('rate', 429);

  let photoId = data.photo_id ?? null;
  if (data.photo) {
    const saved = await saveImage(me.id, 'product', data.photo);
    if ('error' in saved) return Response.json({ error: saved.error, fields: { photo: saved.error } }, { status: 400 });
    photoId = saved.id;
  }
  // Read with the person's own rights: someone else's photo id finds nothing.
  const [file] = photoId ? await asUser(viewer.id, (sql) => sql<{ path: string; mime: 'image/jpeg' | 'image/png' }>`select path, mime from files where id = ${photoId}`) : [];
  if (photoId && !file) return fail('check', 400);

  const provider = aiProvider();
  // Prepared texts are free on a real installation without an AI key; the local demo counts them to show how credits work.
  const charged = provider.source === 'ai' || isDemo();
  if (charged && !(await spendCredit(me.id, data.content_type))) return fail('no_credits', 402);

  try {
    const bytes = file && provider.source === 'ai' ? await readStored(file.path) : null;
    const { id: coopId, ...business } = me;
    const output = await provider.generate({
      tool: data.tool, contentType: data.content_type, product: data.product, details: data.details, audience: data.audience,
      tone: data.tone, network: data.network, language: data.language, variant: data.variant, business,
      photo: bytes && file ? { mime: file.mime, base64: bytes.toString('base64') } : undefined,
    });
    const inputs = { product: data.product, details: data.details, audience: data.audience, tone: data.tone, network: data.network, language: data.language, photo_id: photoId };
    const { id, credits } = await asSystem(async (sql) => {
      const [row] = await sql<{ id: string }>`insert into ai_contents (cooperative_id, tool, content_type, title, inputs, output, source, model)
        values (${coopId}, ${data.tool}, ${data.content_type}, ${data.product}, ${JSON.stringify(inputs)}, ${JSON.stringify(output)}, ${provider.source}, ${provider.model}) returning id`;
      await sql`insert into activities (cooperative_id, type, detail) values (${coopId}, 'content_created', ${data.product})`;
      const [balance] = await sql<{ n: number }>`select credit_balance(${coopId}) as n`;
      return { id: row.id, credits: balance.n };
    });
    return Response.json({ id, output, source: provider.source, credits, photo_id: photoId });
  } catch (error) {
    if (charged) await refundCredit(me.id, data.content_type);
    if (error instanceof AiError) {
      console.error('AI request failed:', error.code, error.cause instanceof Error ? error.cause.message : '');
      return fail(error.code, error.code === 'refused' ? 422 : 503);
    }
    console.error(error);
    return fail('generic', 500);
  }
}
