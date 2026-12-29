import 'server-only';
import { asSystem } from '@/lib/db';

/** False when the subscription has ended or the balance is empty. The database locks the row, so double clicks are safe. */
export const spendCredit = (coopId: string, what: string) =>
  asSystem(async (sql) => (await sql<{ ok: boolean }>`select consume_credit(${coopId}, ${what}) as ok`)[0].ok);

export const refundCredit = (coopId: string, what: string) =>
  asSystem((sql) => sql`insert into credit_ledger (cooperative_id, delta, reason, note) values (${coopId}, 1, 'refund', ${what})`);

export const PER_MINUTE = 8;
export const recentGenerations = (coopId: string) =>
  asSystem(async (sql) => (await sql<{ n: number }>`select count(*)::int as n from ai_contents where cooperative_id = ${coopId} and created_at > now() - interval '1 minute'`)[0].n);
