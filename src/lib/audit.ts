import { areas, keepGoing, levels, stageNames, type Area, type AreaId } from '@/content/audit';
import type { Locale } from '@/lib/i18n/config';

export type Answers = Record<string, number>; // question id -> index of the chosen option
export type AreaScores = Record<AreaId, number>;

/** Returns null when an answer is missing or out of range. */
export function scoreAudit(answers: Answers): { score: number; areaScores: AreaScores } | null {
  const areaScores = {} as AreaScores;
  for (const area of areas) {
    let total = 0;
    for (const question of area.questions) {
      const option = question.options[answers[question.id]];
      if (!option) return null;
      total += option.points;
    }
    areaScores[area.id] = Math.round(total / area.questions.length);
  }
  const values = Object.values(areaScores);
  return { score: Math.round(values.reduce((a, b) => a + b, 0) / values.length), areaScores };
}

/** The whole report comes from the area scores, so an old audit can be shown again in any language. */
export function buildReport(score: number, areaScores: AreaScores, locale: Locale) {
  const ranked = [...areas].sort((a, b) => areaScores[a.id] - areaScores[b.id]);
  const strong = ranked.filter((a) => areaScores[a.id] >= 70).reverse();
  const weak = ranked.filter((a) => areaScores[a.id] < 70);
  // Foundations first: a shop without photos or an active page does not sell.
  const priorities = [...weak].sort((a, b) => a.stage - b.stage || areaScores[a.id] - areaScores[b.id]);
  const level = levels.find((item) => score >= item.min)!;
  const view = (area: Area) => ({ id: area.id, name: area.name[locale], score: areaScores[area.id] });

  // At most three actions per stage; what does not fit moves to the next one.
  const stages: Record<1 | 2 | 3, Area[]> = { 1: [], 2: [], 3: [] };
  for (const area of priorities) {
    const slot = ([1, 2, 3] as const).find((s) => s >= area.stage && stages[s].length < 3) ?? 3;
    stages[slot].push(area);
  }
  return {
    level: { name: level.name[locale], text: level.text[locale] },
    areas: areas.map(view),
    strengths: strong.map((a) => ({ ...view(a), text: a.strength[locale] })),
    weaknesses: weak.map((a) => ({ ...view(a), text: a.weakness[locale] })),
    priorities: priorities.slice(0, 3).map((a) => ({ ...view(a), text: a.action[locale], service: a.service })),
    services: [...new Set(priorities.map((a) => a.service))],
    roadmap: ([1, 2, 3] as const).map((s) => ({
      stage: stageNames[s][locale],
      actions: stages[s].length ? stages[s].map((a) => a.action[locale]) : [keepGoing[locale]],
    })),
  };
}
export type AuditReport = ReturnType<typeof buildReport>;
