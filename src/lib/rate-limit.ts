/** Simple limiter kept in memory: one count per server process. Paid actions are limited in the database instead. */
const hits = new Map<string, number[]>();

export function allow(key: string, max: number, windowMs: number, now = Date.now()): boolean {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) return false;
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) for (const [k, list] of hits) if (now - list[list.length - 1] > windowMs) hits.delete(k);
  return true;
}
