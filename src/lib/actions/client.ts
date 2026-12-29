'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { AiError, editedOutputSchema } from '@/lib/ai/types';
import { aiProvider } from '@/lib/ai';
import { spendCredit, refundCredit } from '@/lib/credits';
import { buildReport, scoreAudit, type AreaScores } from '@/lib/audit';
import { asSystem, asUser } from '@/lib/db';
import { email, failure, id, optionalNumber, optionalPhone, phone, requiredText, success, text, upload, webLink, wholeNumber, type ActionState } from '@/lib/forms';
import { categories } from '@/lib/categories';
import { clientAction, storeUpload } from './run';

/* ───────── Business profile ───────── */
export async function saveBusiness(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    name: requiredText(120), category: z.enum(categories), city: text(80), region: text(80), description: text(1500), products_summary: text(800),
    target_audience: text(300), whatsapp: optionalPhone, facebook: webLink, instagram: webLink, website: webLink, logo: upload,
  });
  return clientAction(schema, form, async (d, me) => {
    const logo = await storeUpload(me.coop.id, 'logo', 'logo', d.logo);
    await asUser(me.id, async (sql) => {
      await sql`update cooperatives set name = ${d.name}, category = ${d.category}, city = ${d.city}, region = ${d.region} where id = ${me.coop.id}`;
      await sql`update business_profiles set description = ${d.description}, products_summary = ${d.products_summary}, target_audience = ${d.target_audience},
        whatsapp = ${d.whatsapp}, facebook = ${d.facebook}, instagram = ${d.instagram}, website = ${d.website},
        logo_file_id = coalesce(${logo}::uuid, logo_file_id), updated_at = now() where cooperative_id = ${me.coop.id}`;
    });
  });
}

export async function saveAccount(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ full_name: requiredText(120), phone }), form, async (d, me) => {
    await asUser(me.id, (sql) => sql`update profiles set full_name = ${d.full_name}, phone = ${d.phone} where id = ${me.id}`);
  });
}

/* ───────── Subscription ───────── */
export async function requestPlan(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ plan: requiredText(40) }), form, async ({ plan }, me) => {
    // Clients cannot write invoices themselves: the price is always read from the database here.
    return asSystem(async (sql) => {
      await sql`select 1 from cooperatives where id = ${me.coop.id} for update`;
      const [offer] = await sql<{ name: string; price_mad: number }>`select name, price_mad from plans where id = ${plan} and active`;
      if (!offer) return failure('generic');
      const [waiting] = await sql`select 1 from payments where cooperative_id = ${me.coop.id} and plan_id = ${plan} and status = 'pending'`;
      if (waiting) return success();
      // One open plan request at a time: a new choice replaces the unpaid one.
      await sql`update payments set status = 'cancelled' where cooperative_id = ${me.coop.id} and plan_id is not null and status = 'pending'`;
      await sql`insert into payments (invoice_number, cooperative_id, plan_id, description, amount_mad)
        values (next_invoice_number(), ${me.coop.id}, ${plan}, ${`Coop Digital Boost ${offer.name}`}, ${offer.price_mad})`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'plan_requested', ${offer.name})`;
      return success();
    });
  });
}

/* ───────── Texts and products ───────── */
export async function saveContent(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ id, output: z.string().max(40_000), saved: z.enum(['0', '1']) }), form, async (d, me) => {
    let json: unknown;
    try { json = JSON.parse(d.output); } catch { return failure('generic'); }
    const output = editedOutputSchema.safeParse(json);
    if (!output.success) return failure('check');
    const rows = await asUser(me.id, (sql) => sql`update ai_contents set output = ${JSON.stringify(output.data)}, saved = ${d.saved === '1'}, updated_at = now() where id = ${d.id} returning id`);
    if (!rows.length) return failure('generic');
  });
}

export async function deleteContent(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ id }), form, async (d, me) => {
    await asUser(me.id, (sql) => sql`delete from ai_contents where id = ${d.id}`);
  });
}

export async function saveProduct(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ id: id.optional(), name: requiredText(120), description: text(1500), price: optionalNumber(1_000_000), photo: upload });
  return clientAction(schema, form, async (d, me) => {
    const photo = await storeUpload(me.coop.id, 'product', 'photo', d.photo);
    const rows = await asUser(me.id, (sql) => d.id
      ? sql`update products set name = ${d.name}, description = ${d.description}, price_mad = ${d.price}, photo_file_id = coalesce(${photo}::uuid, photo_file_id) where id = ${d.id} returning id`
      : sql`insert into products (cooperative_id, name, description, price_mad, photo_file_id) values (${me.coop.id}, ${d.name}, ${d.description}, ${d.price}, ${photo}) returning id`);
    if (!rows.length) return failure('generic');
  });
}

export async function deleteProduct(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ id }), form, async (d, me, locale) => {
    await asUser(me.id, (sql) => sql`delete from products where id = ${d.id}`);
    redirect(`/${locale}/app/product`);
  });
}

/* ───────── Advertising plans ───────── */
export async function saveCampaign(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    name: requiredText(120), platform: z.enum(['facebook', 'instagram', 'both']), objective: z.enum(['awareness', 'traffic', 'messages', 'sales']),
    audience: requiredText(300), location: requiredText(120), daily_budget: wholeNumber(1, 100_000), days: wholeNumber(1, 90),
    cpm: z.coerce.number('invalid').min(1).max(1000), ctr: z.coerce.number('invalid').min(0.1).max(100),
  });
  return clientAction(schema, form, async (d, me) => {
    await asUser(me.id, async (sql) => {
      await sql`insert into campaigns (cooperative_id, name, platform, objective, audience, location, daily_budget_mad, days, cpm_mad, ctr_percent)
        values (${me.coop.id}, ${d.name}, ${d.platform}, ${d.objective}, ${d.audience}, ${d.location}, ${d.daily_budget}, ${d.days}, ${d.cpm}, ${d.ctr})`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'campaign_saved', ${d.name})`;
    });
  });
}

export async function deleteCampaign(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ id }), form, async (d, me) => {
    await asUser(me.id, (sql) => sql`delete from campaigns where id = ${d.id}`);
  });
}

/* ───────── Websites and other services ───────── */
export async function requestWebsite(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    website_type: z.enum(['showcase', 'catalog', 'ecommerce', 'tourism'], 'required'), site_language: z.enum(['fr', 'ar', 'en', 'multi'], 'required'),
    business_name: requiredText(120), category: z.enum(categories, 'required'), products: requiredText(1500), description: requiredText(3000), logo: upload,
    contact_name: requiredText(120), contact_phone: phone, contact_email: email,
  });
  return clientAction(schema, form, async (d, me, locale) => {
    const own = await storeUpload(me.coop.id, 'logo', 'logo', d.logo);
    const newId = await asUser(me.id, async (sql) => {
      const [profile] = await sql<{ logo_file_id: string | null }>`select logo_file_id from business_profiles`;
      const [row] = await sql<{ id: string }>`insert into website_requests (cooperative_id, business_name, category, website_type, products, description, site_language, contact_name, contact_phone, contact_email, logo_file_id)
        values (${me.coop.id}, ${d.business_name}, ${d.category}, ${d.website_type}, ${d.products}, ${d.description}, ${d.site_language}, ${d.contact_name}, ${d.contact_phone}, ${d.contact_email}, ${own ?? profile?.logo_file_id ?? null}) returning id`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'website_requested', ${d.business_name})`;
      return row.id;
    });
    redirect(`/${locale}/app/websites/${newId}?sent=1`);
  });
}

export async function requestService(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ offer: requiredText(60), message: text(1500) }), form, async (d, me) => {
    return asUser(me.id, async (sql) => {
      const [offer] = await sql<{ fr: string }>`select name->>'fr' as fr from service_offers where id = ${d.offer} and active`;
      if (!offer) return failure('generic');
      await sql`insert into service_requests (cooperative_id, offer_id, message) values (${me.coop.id}, ${d.offer}, ${d.message})`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'service_requested', ${offer.fr})`;
      return success();
    });
  });
}

/* ───────── Audit ───────── */
export async function submitAudit(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ answers: z.string().max(4000) }), form, async (d, me, locale) => {
    let answers: Record<string, number>;
    try { answers = z.record(z.string(), z.number().int()).parse(JSON.parse(d.answers)); } catch { return failure('generic'); }
    const result = scoreAudit(answers);
    if (!result) return failure('check');
    // The score is calculated here, so clients have no right to write audits directly.
    const [row] = await asSystem(async (sql) => {
      const rows = await sql<{ id: string }>`insert into audits (cooperative_id, answers, score, area_scores)
        values (${me.coop.id}, ${JSON.stringify(answers)}, ${result.score}, ${JSON.stringify(result.areaScores)}) returning id`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'audit_done', ${`${result.score}/100`})`;
      return rows;
    });
    redirect(`/${locale}/app/audit/${row.id}`);
  });
}

export async function analyzeAudit(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ id }), form, async (d, me, locale) => {
    const provider = aiProvider();
    if (provider.source !== 'ai') return failure('generic');
    const [audit] = await asUser(me.id, (sql) => sql<{ score: number; area_scores: AreaScores; summary: string }>`select score, area_scores, summary from audits where id = ${d.id}`);
    if (!audit) return failure('generic');
    if (audit.summary) return success();
    if (!(await spendCredit(me.coop.id, 'audit'))) return failure('no_credits');
    try {
      const { areas } = buildReport(audit.score, audit.area_scores, locale);
      const summary = await provider.summarizeAudit({ language: locale, business: me.coop.name, score: audit.score, areas: areas.map(({ name, score }) => ({ name, score })) });
      await asSystem((sql) => sql`update audits set summary = ${summary}, summary_source = 'ai' where id = ${d.id} and cooperative_id = ${me.coop.id}`);
    } catch (error) {
      await refundCredit(me.coop.id, 'audit');
      if (error instanceof AiError) return failure(error.code);
      throw error;
    }
  });
}

/* ───────── Training ───────── */
export async function markLesson(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ lesson: id, done: z.enum(['0', '1']) }), form, async (d, me) => {
    await asUser(me.id, async (sql) => {
      if (d.done === '0') return void (await sql`delete from lesson_progress where lesson_id = ${d.lesson}`);
      const added = await sql`insert into lesson_progress (cooperative_id, lesson_id) values (${me.coop.id}, ${d.lesson}) on conflict do nothing returning lesson_id`;
      if (!added.length) return;
      const [left] = await sql<{ n: number; title: string }>`select count(*) filter (where p.lesson_id is null)::int as n, max(c.title->>'fr') as title
        from lessons l join courses c on c.id = l.course_id left join lesson_progress p on p.lesson_id = l.id
        where l.course_id = (select course_id from lessons where id = ${d.lesson})`;
      if (left.n === 0) await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'course_completed', ${left.title})`;
    });
  });
}

/* ───────── Support ───────── */
export async function openTicket(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ subject: requiredText(150), topic: z.enum(['account', 'billing', 'ai', 'website', 'training', 'other']), message: requiredText(3000) });
  return clientAction(schema, form, async (d, me, locale) => {
    const newId = await asUser(me.id, async (sql) => {
      const [ticket] = await sql<{ id: string }>`insert into tickets (cooperative_id, subject, topic) values (${me.coop.id}, ${d.subject}, ${d.topic}) returning id`;
      await sql`insert into ticket_messages (ticket_id, body) values (${ticket.id}, ${d.message})`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'ticket_opened', ${d.subject})`;
      return ticket.id;
    });
    redirect(`/${locale}/app/support/${newId}`);
  });
}

export async function replyTicket(_: ActionState, form: FormData): Promise<ActionState> {
  return clientAction(z.object({ ticket: id, message: requiredText(3000) }), form, async (d, me) => {
    await asUser(me.id, (sql) => sql`insert into ticket_messages (ticket_id, body) values (${d.ticket}, ${d.message})`);
  });
}

export async function requestAppointment(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    topic: requiredText(300), date: z.iso.date('required').refine((v) => v > new Date().toISOString().slice(0, 10), 'past'),
    slot: z.enum(['morning', 'afternoon', 'evening']), channel: z.enum(['phone', 'whatsapp', 'video']),
  });
  return clientAction(schema, form, async (d, me) => {
    await asUser(me.id, async (sql) => {
      await sql`insert into appointments (cooperative_id, topic, preferred_date, preferred_slot, channel) values (${me.coop.id}, ${d.topic}, ${d.date}, ${d.slot}, ${d.channel})`;
      await sql`insert into activities (cooperative_id, type, detail) values (${me.coop.id}, 'appointment_requested', ${d.topic})`;
    });
  });
}
