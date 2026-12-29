import 'server-only';
import type { Sql } from '@/lib/db';

export type ClientFilter = { q?: string; crm?: string; category?: string; plan?: string };
export type ClientRow = {
  id: string; name: string; category: string; city: string; region: string; crm_status: string; follow_up_date: string | null; created_at: string;
  full_name: string; phone: string; email: string; account: string; plan: string; sub_status: string; period_end: string; credits: number; paid_total: number;
};

/** The CRM list, shared by the screen and the CSV export. Call only after requireAdmin. */
export function listClients(sql: Sql, f: ClientFilter, limit: number, offset = 0) {
  const like = `%${(f.q ?? '').trim().slice(0, 100).replace(/[\\%_]/g, '\\$&')}%`;
  return sql<ClientRow>`
    select c.id, c.name, c.category, c.city, c.region, c.crm_status, c.follow_up_date::text, c.created_at, p.full_name, p.phone, p.email, p.status as account,
      s.plan_id as plan, case when s.status in ('trial', 'active') and s.current_period_end < now() then 'past_due' else s.status end as sub_status,
      s.current_period_end as period_end, credit_balance(c.id) as credits,
      (select coalesce(sum(amount_mad), 0)::int from payments y where y.cooperative_id = c.id and y.status = 'paid') as paid_total
    from cooperatives c join profiles p on p.id = c.owner_id left join subscriptions s on s.cooperative_id = c.id
    where (c.name ilike ${like} or c.city ilike ${like} or p.full_name ilike ${like} or p.email ilike ${like} or p.phone ilike ${like})
      and (${f.crm ?? ''} = '' or c.crm_status = ${f.crm ?? ''}) and (${f.category ?? ''} = '' or c.category = ${f.category ?? ''}) and (${f.plan ?? ''} = '' or s.plan_id = ${f.plan ?? ''})
    order by c.created_at desc, c.id limit ${limit} offset ${offset}`;
}
