/**
 * Rough estimate from the budget and two assumptions the user can change.
 * CPM = price of 1,000 views, CTR = share of views that lead to a click or message.
 */
export const DEFAULT_CPM = 20; // MAD. Working assumption: published 2026 ranges for comparable markets are about 1 to 3 USD.
export const DEFAULT_CTR = 1; // %

export function estimateCampaign(dailyBudget: number, days: number, cpm: number, ctr: number) {
  const total = dailyBudget * days;
  const views = Math.round((total / cpm) * 1000);
  const clicks = Math.round((views * ctr) / 100);
  return { total, views, clicks, costPerClick: clicks > 0 ? total / clicks : null };
}
