import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { buildReport, scoreAudit } from '@/lib/audit';
import { areas } from '@/content/audit';
import { estimateCampaign } from '@/lib/campaign';
import { toCsv } from '@/lib/csv';
import { optionalNumber, parseForm, requiredText, webLink, checkbox } from '@/lib/forms';
import { formatMad } from '@/lib/i18n/config';
import { sameOrigin } from '@/lib/same-origin';
import { sniffImage } from '@/lib/storage/image';
import { youtubeEmbed } from '@/lib/video';
import { demoOutput } from '@/lib/ai/demo';
import { studioTypes, productTasks } from '@/lib/ai/tools';
import { contentLanguages, networks, outputSchema, tones } from '@/lib/ai/types';
import fr from '@/content/app/fr';
import ar from '@/content/app/ar';
import en from '@/content/app/en';
import sFr from '@/content/site/fr';
import sAr from '@/content/site/ar';
import sEn from '@/content/site/en';

const answer = (best: boolean) => Object.fromEntries(areas.flatMap((a) => a.questions.map((q) => {
  const points = q.options.map((o) => o.points);
  return [q.id, points.indexOf(best ? Math.max(...points) : Math.min(...points))];
})));

describe('audit', () => {
  it('goes from 0 to 100', () => {
    expect(scoreAudit(answer(false))!.score).toBe(0);
    expect(scoreAudit(answer(true))!.score).toBe(100);
  });
  it('refuses incomplete or invented answers', () => {
    expect(scoreAudit({})).toBeNull();
    expect(scoreAudit({ ...answer(true), [areas[0].questions[0].id]: 99 })).toBeNull();
    expect(scoreAudit({ ...answer(true), [areas[0].questions[0].id]: -1 })).toBeNull();
  });
  it('writes a complete report in each language', () => {
    for (const locale of ['fr', 'ar', 'en'] as const) for (const best of [true, false]) {
      const r = scoreAudit(answer(best))!;
      const report = buildReport(r.score, r.areaScores, locale);
      expect(report.areas).toHaveLength(9);
      expect(report.roadmap.every((s) => s.actions.length > 0)).toBe(true);
      expect(report.priorities).toHaveLength(best ? 0 : 3);
      expect(JSON.stringify(report)).not.toContain('undefined');
    }
  });
});

describe('forms and files', () => {
  it('explains each mistake', () => {
    const f = new FormData(); f.set('name', '  '); f.set('n', '-2');
    expect(parseForm(z.object({ name: requiredText(), n: optionalNumber(10) }), f).state?.fields).toEqual({ name: 'required', n: 'invalid' });
  });
  it('reads empty numbers, decimal commas and boxes', () => {
    expect(optionalNumber(100).parse('')).toBeNull();
    expect(optionalNumber(100).parse('12,5')).toBe(12.5);
    expect(checkbox.parse(undefined)).toBe(false);
  });
  it('completes web addresses and refuses scripts', () => {
    expect(webLink.parse('monsite.ma')).toBe('https://monsite.ma');
    expect(webLink.parse('@compte')).toBe('https://www.instagram.com/compte');
    expect(webLink.parse('')).toBe('');
    expect(webLink.safeParse('javascript:alert(1)').success && webLink.parse('javascript:alert(1)').startsWith('javascript')).toBe(false);
    expect(webLink.safeParse('pas un site').success).toBe(false);
  });
  it('recognises images by content only', () => {
    const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
    expect(sniffImage(png)?.ext).toBe('png');
    expect(sniffImage(new TextEncoder().encode('<svg onload=alert(1)>'))).toBeNull();
  });
  it('protects spreadsheets from formulas', () => {
    expect(toCsv([['=1+1', '@x', 'ok "a"', -5]])).toBe('\ufeff"\'=1+1";"\'@x";"ok ""a""";"-5"\r\n');
  });
  it('accepts YouTube only', () => {
    expect(youtubeEmbed('https://youtu.be/dQw4w9WgXcQ')).toContain('youtube-nocookie.com/embed/dQw4w9WgXcQ');
    expect(youtubeEmbed('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=3')).toContain('dQw4w9WgXcQ');
    for (const bad of ['https://evil.test/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)', 'https://youtube.com.evil.test/watch?v=dQw4w9WgXcQ', '']) expect(youtubeEmbed(bad)).toBeNull();
  });
  it('refuses requests from other sites', () => {
    const r = (origin?: string) => new Request('https://a.test/api', { headers: { host: 'a.test', ...(origin ? { origin } : {}) } });
    expect(sameOrigin(r('https://a.test'))).toBe(true);
    expect(sameOrigin(r('https://b.test'))).toBe(false);
    expect(sameOrigin(r())).toBe(false);
  });
});

describe('campaign estimate', () => {
  it('calculates views, clicks and cost', () => {
    expect(estimateCampaign(50, 7, 20, 1)).toEqual({ total: 350, views: 17500, clicks: 175, costPerClick: 2 });
    expect(estimateCampaign(0, 7, 20, 1).costPerClick).toBeNull();
  });
});

describe('demo texts', () => {
  it('covers every tool, language and tone without leftovers', () => {
    for (const language of contentLanguages) for (const tone of tones) for (const variant of [0, 1, 2])
      for (const [tool, types] of [['studio', studioTypes], ['product', productTasks]] as const) for (const contentType of types) {
        const out = demoOutput({ tool, contentType, language, tone, variant, product: 'Amlou', details: '', audience: 'families', network: networks[0], business: { name: 'Coop', category: 'food', city: '', description: '' } });
        expect(outputSchema.safeParse(out).success).toBe(true);
        expect(out.body.length + out.ideas.join('').length).toBeGreaterThan(20);
        expect(JSON.stringify(out)).not.toMatch(/undefined|\{\w\}/);
      }
  });
});

describe('translations', () => {
  const keys = (o: unknown, p = ''): string[] => (o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => keys(v, `${p}.${k}`)) : [`${p}${String(o) === '' ? ' EMPTY' : ''}`]);
  const slots = (o: unknown, p = ''): string[] => (typeof o === 'string' ? [`${p}:${(o.match(/\{\w+\}/g) ?? []).sort().join()}`] : Object.entries(o as object).flatMap(([k, v]) => slots(v, `${p}.${k}`)));
  it('have the same words and the same blanks everywhere', () => {
    for (const [a, b] of [[fr, ar], [fr, en], [sFr, sAr], [sFr, sEn]]) {
      expect(keys(b)).toEqual(keys(a));
      expect(slots(b)).toEqual(slots(a));
    }
  });
  it('separate thousands with a space', () => expect(formatMad(1197, 'fr')).toBe('1\u00a0197 MAD'));
});
