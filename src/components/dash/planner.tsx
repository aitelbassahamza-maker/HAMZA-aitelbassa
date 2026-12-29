'use client';
import { useState } from 'react';
import { saveCampaign } from '@/lib/actions/client';
import { DEFAULT_CPM, DEFAULT_CTR, estimateCampaign } from '@/lib/campaign';
import { Disclosure } from '@/components/ui/basic';
import { ActionForm, ChoiceField, SubmitButton, TextField } from '@/components/ui/form';
import { formatMad, formatNumber } from '@/lib/i18n/config';
import { useI18n } from '@/lib/i18n/client';

export type Plan = { name: string; platform: string; objective: string; audience: string; location: string; dailyBudget: number; days: number };

export function Estimate({ budget, days, cpm, ctr }: { budget: number; days: number; cpm: number; ctr: number }) {
  const { t, locale } = useI18n();
  const e = estimateCampaign(budget, days, cpm, ctr);
  const items = [[t.ads.total, formatMad(e.total, locale)], [t.ads.views, formatNumber(e.views, locale)], [t.ads.clicks, formatNumber(e.clicks, locale)], [t.ads.cpc, e.costPerClick === null ? '-' : formatMad(e.costPerClick, locale)]];
  return <dl className="grid grid-cols-2 gap-x-4 gap-y-3">{items.map(([k, v]) => <div key={k}><dt className="text-[0.92rem] text-ink-soft">{k}</dt><dd className="text-xl font-medium text-forest">{v}</dd></div>)}</dl>;
}

export function Planner({ start }: { start: Plan }) {
  const { t } = useI18n();
  const a = t.ads;
  const [n, setN] = useState({ budget: String(start.dailyBudget), days: String(start.days), cpm: String(DEFAULT_CPM), ctr: String(DEFAULT_CTR) });
  const value = (key: keyof typeof n) => { const v = Number(n[key]); return Number.isFinite(v) && v > 0 ? v : 0; };
  const number = (name: string, key: keyof typeof n, label: string, step = '1') =>
    <TextField name={name} label={label} type="number" min={step} step={step} inputMode="decimal" dir="ltr" value={n[key]} onChange={(e) => setN({ ...n, [key]: e.target.value })} />;
  return (
    <ActionForm action={saveCampaign} className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
      <div className="space-y-5">
        <TextField name="name" label={a.name} defaultValue={start.name} maxLength={120} />
        <ChoiceField name="objective" label={a.objective} options={t.enums.objective} defaultValue={start.objective} />
        <ChoiceField name="platform" label={a.platform} options={t.enums.platform} defaultValue={start.platform} columns="sm:grid-cols-3" />
        <TextField name="audience" label={a.audience} defaultValue={start.audience} maxLength={300} />
        <TextField name="location" label={a.location} defaultValue={start.location} maxLength={120} />
        <div className="grid grid-cols-2 gap-4">{number('daily_budget', 'budget', a.budget)}{number('days', 'days', a.days)}</div>
        <Disclosure title={a.assumptions}><div className="grid grid-cols-2 gap-4">{number('cpm', 'cpm', a.cpm)}{number('ctr', 'ctr', a.ctr, '0.1')}</div></Disclosure>
      </div>
      <div className="rounded-card bg-sand p-5 lg:sticky lg:top-6">
        <h3 className="mb-4 text-lg">{a.expected}</h3>
        {value('cpm') > 0 && <Estimate budget={value('budget')} days={value('days')} cpm={value('cpm')} ctr={value('ctr')} />}
        <p className="my-4 text-[0.92rem] text-ink-soft">{a.estimate}</p>
        <SubmitButton className="w-full">{a.savePlan}</SubmitButton>
      </div>
    </ActionForm>
  );
}
