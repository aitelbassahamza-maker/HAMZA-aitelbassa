import 'server-only';
import type { Sql } from '@/lib/db';

export type Subscription = { plan_id: string; plan_name: string; monthly_credits: number; status: 'trial' | 'active' | 'past_due' | 'cancelled'; current_period_end: string; credits: number };

/** A month that has ended without a new payment is shown as waiting for payment. */
export async function readSubscription(sql: Sql, coopId: string): Promise<Subscription | undefined> {
  const [row] = await sql<Subscription>`
    select s.plan_id, p.name as plan_name, p.monthly_credits, s.current_period_end, credit_balance(s.cooperative_id) as credits,
      case when s.status in ('trial', 'active') and s.current_period_end < now() then 'past_due' else s.status end as status
    from subscriptions s join plans p on p.id = s.plan_id where s.cooperative_id = ${coopId}`;
  return row;
}
