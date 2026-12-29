'use server';
import { randomInt } from 'node:crypto';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { courseIcons } from '@/components/ui/icons';
import { auth } from '@/lib/auth';
import { categories } from '@/lib/categories';
import { asSystem } from '@/lib/db';
import { checkbox, email, failure, id, optionalNumber, optionalPhone, phone, requiredText, success, text, webLink, wholeNumber, type ActionState } from '@/lib/forms';
import { youtubeEmbed } from '@/lib/video';
import { adminAction } from './run';

/* asSystem skips the database access rules. It is safe here because adminAction has already checked the role. */

/* ───────── Clients ───────── */
const optionalDate = z.union([z.literal(''), z.iso.date('invalid')]).default('').transform((v) => v || null);

export async function createClientAccount(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ full_name: requiredText(120), business_name: requiredText(120), category: z.enum(categories), city: text(80), phone, email });
  return adminAction(schema, form, async (d, _me, locale) => {
    const letters = 'abcdefghjkmnpqrstuvwxyz23456789'; // no characters that look alike
    const password = Array.from({ length: 12 }, () => letters[randomInt(letters.length)]).join('');
    const { code } = await auth().createUser({ ...d, password, locale });
    if (code !== 'ok') return code === 'email_taken' ? failure('check', { email: code }) : failure('failed');
    return success({ email: d.email, password });
  });
}

export async function saveClient(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ id, name: requiredText(120), category: z.enum(categories), city: text(80), region: text(80), full_name: requiredText(120), phone: optionalPhone, email });
  return adminAction(schema, form, async (d) => {
    const [owner] = await asSystem((sql) => sql<{ id: string; email: string }>`select p.id, p.email from profiles p join cooperatives c on c.owner_id = p.id where c.id = ${d.id}`);
    if (!owner) return failure('generic');
    if (owner.email.toLowerCase() !== d.email.toLowerCase()) {
      const code = await auth().updateEmail(owner.id, d.email); // the address used to log in
      if (code !== 'ok') return failure('check', { email: code === 'email_taken' ? 'email_taken' : 'failed' });
    }
    await asSystem(async (sql) => {
      await sql`update profiles set full_name = ${d.full_name}, phone = ${d.phone}, email = ${d.email} where id = ${owner.id}`;
      await sql`update cooperatives set name = ${d.name}, category = ${d.category}, city = ${d.city}, region = ${d.region} where id = ${d.id}`;
    });
  });
}

export async function saveCrm(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ id, crm_status: z.enum(['new', 'contacted', 'active', 'at_risk', 'lost']), follow_up_date: optionalDate, crm_notes: text(5000) });
  return adminAction(schema, form, async (d) => {
    await asSystem((sql) => sql`update cooperatives set crm_status = ${d.crm_status}, follow_up_date = ${d.follow_up_date}, crm_notes = ${d.crm_notes} where id = ${d.id}`);
  });
}

export async function setClientAccess(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, status: z.enum(['active', 'suspended']) }), form, async (d) => {
    // Only client accounts have a business, so an administrator can never be locked out here.
    await asSystem((sql) => sql`update profiles set status = ${d.status} where id = (select owner_id from cooperatives where id = ${d.id}) and role = 'client'`);
  });
}

export async function saveSubscription(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ id, plan: requiredText(40), status: z.enum(['trial', 'active', 'past_due', 'cancelled']), until: z.iso.date('invalid') });
  return adminAction(schema, form, async (d) => {
    await asSystem((sql) => sql`update subscriptions set plan_id = ${d.plan}, status = ${d.status}, current_period_end = (${d.until}::date + 1)::timestamptz - interval '1 second', updated_at = now() where cooperative_id = ${d.id}`);
  });
}

export async function adjustCredits(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, amount: wholeNumber(-10_000, 10_000).refine((v) => v !== 0, 'invalid'), reason: requiredText(200) }), form, async (d) => {
    return asSystem(async (sql) => {
      await sql`select 1 from subscriptions where cooperative_id = ${d.id} for update`;
      const [{ n }] = await sql<{ n: number }>`select credit_balance(${d.id}) as n`;
      if (n + d.amount < 0) return failure('check', { amount: 'invalid' });
      await sql`insert into credit_ledger (cooperative_id, delta, reason, note) values (${d.id}, ${d.amount}, 'admin', ${d.reason})`;
      return success();
    });
  });
}

/* ───────── Payments ───────── */
export async function createInvoice(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ client: id, plan: text(40), description: requiredText(200), amount: wholeNumber(0, 10_000_000), due: z.iso.date('invalid') });
  return adminAction(schema, form, async (d) => {
    await asSystem((sql) => sql`insert into payments (invoice_number, cooperative_id, plan_id, description, amount_mad, due_date)
      values (next_invoice_number(), ${d.client}, ${d.plan || null}, ${d.description}, ${d.amount}, ${d.due})`);
  });
}

export async function confirmPayment(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, method: z.enum(['transfer', 'cash', 'cheque', 'card']) }), form, async (d) => {
    const [row] = await asSystem((sql) => sql<{ ok: boolean }>`select mark_payment_paid(${d.id}, ${d.method}) as ok`);
    if (!row.ok) return failure('generic');
  });
}

export async function cancelInvoice(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id }), form, async (d) => {
    await asSystem((sql) => sql`update payments set status = 'cancelled' where id = ${d.id} and status = 'pending'`);
  });
}

/* ───────── Requests ───────── */
export async function updateWebsite(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ id, status: z.enum(['received', 'review', 'design', 'development', 'validation', 'delivered', 'cancelled']), message: text(3000), quote: optionalNumber(10_000_000), site_url: webLink });
  return adminAction(schema, form, async (d) => {
    await asSystem(async (sql) => {
      const [before] = await sql<{ status: string }>`select status from website_requests where id = ${d.id} for update`;
      if (!before) return;
      await sql`update website_requests set status = ${d.status}, quote_mad = ${d.quote === null ? null : Math.round(d.quote)}, site_url = ${d.site_url}, updated_at = now() where id = ${d.id}`;
      if (before.status !== d.status || d.message) await sql`insert into request_events (request_id, status, message) values (${d.id}, ${d.status}, ${d.message})`;
    });
  });
}

export async function updateService(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, status: z.enum(['new', 'in_progress', 'done', 'cancelled']) }), form, async (d) => {
    await asSystem((sql) => sql`update service_requests set status = ${d.status} where id = ${d.id}`);
  });
}
export async function updateAppointment(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, status: z.enum(['requested', 'confirmed', 'done', 'cancelled']) }), form, async (d) => {
    await asSystem((sql) => sql`update appointments set status = ${d.status} where id = ${d.id}`);
  });
}
export async function handleMessage(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id }), form, async (d) => {
    await asSystem((sql) => sql`update contact_messages set handled = true where id = ${d.id}`);
  });
}

/* ───────── Audits and support ───────── */
export async function saveAuditNote(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, note: text(5000) }), form, async (d) => {
    await asSystem((sql) => sql`update audits set admin_note = ${d.note} where id = ${d.id}`);
  });
}
export async function answerTicket(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ ticket: id, message: requiredText(3000) }), form, async (d) => {
    await asSystem((sql) => sql`insert into ticket_messages (ticket_id, from_admin, body) values (${d.ticket}, true, ${d.message})`);
  });
}
export async function setTicketStatus(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id, status: z.enum(['open', 'closed']) }), form, async (d) => {
    await asSystem((sql) => sql`update tickets set status = ${d.status}, updated_at = now() where id = ${d.id}`);
  });
}

/* ───────── Texts in three languages ───────── */
/** French is required, the others are left out when empty so that French is shown instead. */
const trio = <F extends z.ZodType<string>, O extends z.ZodType<string>>(name: string, required: F, other: O) => ({ [`${name}_fr`]: required, [`${name}_ar`]: other, [`${name}_en`]: other });
const locales3 = ['fr', 'ar', 'en'] as const;
const words = (d: Record<string, unknown>, name: string) =>
  JSON.stringify(Object.fromEntries(locales3.flatMap((l) => (d[`${name}_${l}`] ? [[l, d[`${name}_${l}`]]] : []))));
const lines = (d: Record<string, unknown>, name: string) =>
  JSON.stringify(Object.fromEntries(locales3.flatMap((l) => {
    const items = String(d[`${name}_${l}`] ?? '').split('\n').map((x) => x.trim()).filter(Boolean);
    return items.length ? [[l, items]] : [];
  })));
const rec = <T extends object>(d: T) => d as unknown as Record<string, unknown>;

/* ───────── Courses ───────── */
export async function saveCourse(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    id: z.string().regex(/^[\w-]{0,60}$/).default(''), icon: z.enum(courseIcons as [string, ...string[]]), sort: wholeNumber(0, 1000), published: checkbox,
    ...trio('title', requiredText(150), text(150)), ...trio('description', requiredText(600), text(600)), ...trio('objectives', text(2000), text(2000)),
  });
  return adminAction(schema, form, async (raw, _me, locale) => {
    const d = rec(raw);
    if (raw.id) {
      await asSystem((sql) => sql`update courses set title = ${words(d, 'title')}, description = ${words(d, 'description')}, objectives = ${lines(d, 'objectives')}, icon = ${raw.icon}, sort = ${raw.sort}, published = ${raw.published} where id = ${raw.id}`);
      return;
    }
    const slug = `${String(d.title_fr).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'cours'}-${randomInt(1000, 9999)}`;
    await asSystem((sql) => sql`insert into courses (id, title, description, objectives, icon, sort, published) values (${slug}, ${words(d, 'title')}, ${words(d, 'description')}, ${lines(d, 'objectives')}, ${raw.icon}, ${raw.sort}, ${raw.published})`);
    redirect(`/${locale}/admin/courses/${slug}`);
  });
}
export async function deleteCourse(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id: requiredText(60) }), form, async (d, _me, locale) => {
    await asSystem((sql) => sql`delete from courses where id = ${d.id}`);
    redirect(`/${locale}/admin/courses`);
  });
}

export async function saveLesson(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    id: id.optional(), course: requiredText(60), minutes: wholeNumber(1, 600), sort: wholeNumber(0, 1000),
    video_url: z.string().trim().max(300).refine((v) => v === '' || youtubeEmbed(v) !== null, 'invalid').default(''),
    ...trio('title', requiredText(150), text(150)), ...trio('body', requiredText(20_000), text(20_000)),
  });
  return adminAction(schema, form, async (raw) => {
    const d = rec(raw);
    await asSystem((sql) => raw.id
      ? sql`update lessons set title = ${words(d, 'title')}, body = ${words(d, 'body')}, video_url = ${raw.video_url}, minutes = ${raw.minutes}, sort = ${raw.sort} where id = ${raw.id}`
      : sql`insert into lessons (course_id, title, body, video_url, minutes, sort) values (${raw.course}, ${words(d, 'title')}, ${words(d, 'body')}, ${raw.video_url}, ${raw.minutes}, ${raw.sort})`);
  });
}
export async function deleteLesson(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id }), form, async (d) => { await asSystem((sql) => sql`delete from lessons where id = ${d.id}`); });
}

export async function saveResource(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({ id: id.optional(), course: requiredText(60), ...trio('title', requiredText(150), text(150)), ...trio('items', requiredText(5000), text(5000)) });
  return adminAction(schema, form, async (raw) => {
    const d = rec(raw);
    await asSystem((sql) => raw.id
      ? sql`update course_resources set title = ${words(d, 'title')}, items = ${lines(d, 'items')} where id = ${raw.id}`
      : sql`insert into course_resources (course_id, title, items) values (${raw.course}, ${words(d, 'title')}, ${lines(d, 'items')})`);
  });
}
export async function deleteResource(_: ActionState, form: FormData): Promise<ActionState> {
  return adminAction(z.object({ id }), form, async (d) => { await asSystem((sql) => sql`delete from course_resources where id = ${d.id}`); });
}

/* ───────── Offer ───────── */
export async function savePlan(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    id: requiredText(40), name: requiredText(60), price: wholeNumber(0, 1_000_000), credits: wholeNumber(0, 100_000), active: checkbox, highlighted: checkbox,
    ...trio('tagline', text(200), text(200)), ...trio('features', text(3000), text(3000)),
  });
  return adminAction(schema, form, async (raw) => {
    const d = rec(raw);
    await asSystem(async (sql) => {
      if (raw.highlighted) await sql`update plans set highlighted = false`; // one recommended plan at a time
      await sql`update plans set name = ${raw.name}, price_mad = ${raw.price}, monthly_credits = ${raw.credits}, active = ${raw.active}, highlighted = ${raw.highlighted}, tagline = ${words(d, 'tagline')}, features = ${lines(d, 'features')} where id = ${raw.id}`;
    });
  });
}

export async function saveOffer(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    id: text(60), category: z.enum(['website', 'ecommerce', 'custom']), unit: z.enum(['project', 'month', 'session', 'day']), price: optionalNumber(10_000_000), active: checkbox,
    ...trio('name', requiredText(120), text(120)), ...trio('description', requiredText(400), text(400)),
  });
  return adminAction(schema, form, async (raw) => {
    const d = rec(raw);
    const price = raw.price === null ? null : Math.round(raw.price);
    await asSystem((sql) => raw.id
      ? sql`update service_offers set category = ${raw.category}, unit = ${raw.unit}, price_from_mad = ${price}, active = ${raw.active}, name = ${words(d, 'name')}, description = ${words(d, 'description')} where id = ${raw.id}`
      : sql`insert into service_offers (id, category, unit, price_from_mad, active, name, description, sort) values (gen_random_uuid()::text, ${raw.category}, ${raw.unit}, ${price}, ${raw.active}, ${words(d, 'name')}, ${words(d, 'description')}, 100)`);
  });
}

/* ───────── Settings ───────── */
export async function saveSettings(_: ActionState, form: FormData): Promise<ActionState> {
  const schema = z.object({
    whatsapp: z.string().default('').transform((v) => v.replace(/[^\d]/g, '').replace(/^00/, '')).refine((v) => v === '' || /^[1-9]\d{7,14}$/.test(v), 'invalid'),
    email: z.union([z.literal(''), z.string().trim().pipe(z.email('email'))]).default(''), phone: optionalPhone, address: text(300),
    payment: text(2000), legal: text(500), trial_days: wholeNumber(0, 365), trial_credits: wholeNumber(0, 10_000),
  });
  return adminAction(schema, form, async (d) => {
    await asSystem((sql) => sql`update settings set whatsapp_number = ${d.whatsapp}, contact_email = ${d.email}, contact_phone = ${d.phone}, contact_address = ${d.address},
      payment_instructions = ${d.payment}, company_legal = ${d.legal}, trial_days = ${d.trial_days}, trial_credits = ${d.trial_credits}`);
  });
}
