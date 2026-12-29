import type { PGlite } from '@electric-sql/pglite';
import { beforeAll, describe, expect, it } from 'vitest';
import { bootstrap } from '@/lib/db/bootstrap';

let db: PGlite;
type Person = { user: string; coop: string };
let amina: Person, hassan: Person, admin: string;

async function as<T = Record<string, unknown>>(role: 'authenticated' | 'anon', user: string | null, text: string, params: unknown[] = []): Promise<T[]> {
  return db.transaction(async (tx) => {
    await tx.query(`select set_config('request.jwt.claims', $1, true)`, [JSON.stringify(user ? { sub: user } : {})]);
    await tx.query(`select set_config('role', $1, true)`, [role]);
    return (await tx.query<T>(text, params)).rows;
  });
}
const person = async (email: string) => (await db.query<Person>(`select p.id as user, c.id as coop from profiles p join cooperatives c on c.owner_id = p.id where p.email = $1`, [email])).rows[0];
const balance = async (coop: string) => (await db.query<{ n: number }>('select credit_balance($1) as n', [coop])).rows[0].n;

beforeAll(async () => {
  db = await bootstrap();
  amina = await person('client@demo.test');
  hassan = await person('atelier@demo.test');
  admin = (await db.query<{ id: string }>(`select id from profiles where role = 'admin'`)).rows[0].id;
});

describe('access rules', () => {
  const owned = ['business_profiles', 'files', 'subscriptions', 'payments', 'credit_ledger', 'products', 'ai_contents', 'campaigns', 'website_requests', 'service_requests', 'appointments', 'audits', 'lesson_progress', 'tickets', 'activities'];
  it('every table is protected', async () => {
    const { rows } = await db.query(`select relname from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r' and not relrowsecurity`);
    expect(rows).toEqual([]);
  });
  it('a client sees only its own rows', async () => {
    for (const table of owned) {
      const rows = await as<{ cooperative_id: string }>('authenticated', amina.user, `select cooperative_id from ${table}`);
      expect(rows.every((r) => r.cooperative_id === amina.coop), table).toBe(true);
    }
    expect(await as('authenticated', amina.user, 'select id from profiles')).toHaveLength(1);
    expect(await as('authenticated', amina.user, 'select id from cooperatives')).toHaveLength(1);
    expect(await as('authenticated', amina.user, 'select id from contact_messages')).toHaveLength(0);
  });
  it('a visitor sees offers and public settings only', async () => {
    expect(await as('anon', null, 'select id from plans')).toHaveLength(3);
    for (const q of ['select * from profiles', 'select * from cooperatives', 'select * from payments', 'select payment_instructions from settings', 'select * from contact_messages', 'select * from lessons'])
      await expect(as('anon', null, q), q).rejects.toThrow(/permission denied/);
  });
  it('a client cannot raise its own rights', async () => {
    const forbidden: [string, unknown[]][] = [
      [`update profiles set role = 'admin'`, []], [`update profiles set status = 'active'`, []], [`select crm_notes from cooperatives`, []], [`update cooperatives set crm_status = 'lost'`, []],
      [`insert into credit_ledger (cooperative_id, delta, reason) values ($1, 100, 'admin')`, [amina.coop]], [`update subscriptions set plan_id = 'premium'`, []], [`update payments set status = 'paid'`, []],
      [`insert into payments (invoice_number, cooperative_id, description, amount_mad) values ('x', $1, 'x', 1)`, [amina.coop]], [`select consume_credit($1, 'x')`, [amina.coop]], [`select mark_payment_paid($1, 'cash')`, [amina.coop]],
      [`update website_requests set status = 'delivered'`, []], [`insert into audits (cooperative_id, answers, score, area_scores) values ($1, '{}', 100, '{}')`, [amina.coop]],
      [`insert into ticket_messages (ticket_id, from_admin, body) select id, true, 'x' from tickets limit 1`, []], [`update plans set price_mad = 0`, []], [`insert into files (cooperative_id, kind, path, mime, size_bytes) values ($1, 'logo', 'x', 'image/png', 1)`, [amina.coop]], [`select * from auth.users`, []],
    ];
    for (const [q, p] of forbidden) await expect(as('authenticated', amina.user, q, p), q).rejects.toThrow(/permission denied/);
  });
  it('a client cannot write for someone else', async () => {
    await expect(as('authenticated', amina.user, `insert into products (cooperative_id, name) values ($1, 'x')`, [hassan.coop])).rejects.toThrow(/row-level security/);
    expect(await as('authenticated', hassan.user, `update products set name = 'x' returning id`)).toHaveLength(0);
    expect(await as('authenticated', hassan.user, `delete from ai_contents returning id`)).toHaveLength(0);
    await expect(as('authenticated', amina.user, `insert into ticket_messages (ticket_id, body) values ($1, 'x')`,
      [(await db.query<{ id: string }>('select id from tickets where cooperative_id = $1', [hassan.coop])).rows[0].id])).rejects.toThrow(/row-level security/);
  });
  it('a client cannot point to the file of another', async () => {
    const { rows: [f] } = await db.query<{ id: string }>(`insert into files (cooperative_id, kind, path, mime, size_bytes) values ($1, 'logo', 'h', 'image/png', 1) returning id`, [hassan.coop]);
    await expect(as('authenticated', amina.user, 'update business_profiles set logo_file_id = $1', [f.id])).rejects.toThrow(/own_file/);
  });
  it('a suspended client loses access', async () => {
    await db.query(`update profiles set status = 'suspended' where id = $1`, [hassan.user]);
    expect(await as('authenticated', hassan.user, 'select id from tickets')).toHaveLength(0);
    await db.query(`update profiles set status = 'active' where id = $1`, [hassan.user]);
    expect(await as('authenticated', hassan.user, 'select id from tickets')).toHaveLength(1);
  });
  it('an administrator reads everything', async () => {
    expect((await as('authenticated', admin, 'select id from cooperatives')).length).toBe(6);
  });
});

describe('credits and payments', () => {
  it('counts down and stops at zero', async () => {
    const { coop } = await person('tissage@demo.test');
    const start = await balance(coop);
    const spend = async () => (await db.query<{ ok: boolean }>(`select consume_credit($1, 'x') as ok`, [coop])).rows[0].ok;
    for (let i = 0; i < start; i++) expect(await spend()).toBe(true);
    expect(await spend()).toBe(false);
    expect(await balance(coop)).toBe(0);
  });
  it('gives nothing after the end of the period', async () => {
    const { coop } = await person('epicerie@demo.test');
    await db.query(`update subscriptions set current_period_end = now() - interval '1 minute' where cooperative_id = $1`, [coop]);
    expect((await db.query<{ ok: boolean }>(`select consume_credit($1, 'x') as ok`, [coop])).rows[0].ok).toBe(false);
  });
  it('activates a plan once per payment', async () => {
    const { coop } = await person('epicerie@demo.test');
    const before = await balance(coop);
    const { rows: [pay] } = await db.query<{ id: string }>(`insert into payments (invoice_number, cooperative_id, plan_id, description, amount_mad) values (next_invoice_number(), $1, 'business', 'x', 349) returning id`, [coop]);
    const paid = async () => (await db.query<{ ok: boolean }>(`select mark_payment_paid($1, 'cash') as ok`, [pay.id])).rows[0].ok;
    expect(await paid()).toBe(true);
    expect(await paid()).toBe(false);
    expect(await balance(coop)).toBe(before + 200);
    const { rows: [sub] } = await db.query<{ plan_id: string; status: string; ok: boolean }>('select plan_id, status, current_period_end > now() + interval \'27 days\' as ok from subscriptions where cooperative_id = $1', [coop]);
    expect(sub).toEqual({ plan_id: 'business', status: 'active', ok: true });
  });
  it('registration never accepts a role', async () => {
    const { rows: [u] } = await db.query<{ id: string }>(`insert into auth.users (email, raw_user_meta_data) values ('x@demo.test', '{"role":"admin","category":"???","locale":"xx"}') returning id`);
    const { rows: [p] } = await db.query('select p.role, p.locale, c.category from profiles p join cooperatives c on c.owner_id = p.id where p.id = $1', [u.id]);
    expect(p).toEqual({ role: 'client', locale: 'fr', category: 'other' });
  });
});
