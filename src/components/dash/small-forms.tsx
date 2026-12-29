'use client';
import type { ComponentProps, ReactNode } from 'react';
import { analyzeAudit, markLesson, requestPlan } from '@/lib/actions/client';
import { ActionForm, SubmitButton } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

/** One button that runs one action. */
type Look = ComponentProps<typeof SubmitButton>['look'];
export const PlanButton = ({ plan, look, children }: { plan: string; look: Look; children: ReactNode }) => {
  const { t } = useI18n();
  return <ActionForm action={requestPlan} okText={t.billing.requested}><input type="hidden" name="plan" value={plan} /><SubmitButton look={look} className="w-full">{children}</SubmitButton></ActionForm>;
};
export const AnalyzeButton = ({ audit }: { audit: string }) => {
  const { t } = useI18n();
  return <ActionForm action={analyzeAudit}><input type="hidden" name="id" value={audit} /><SubmitButton look="secondary">{t.audit.getAnalysis}</SubmitButton></ActionForm>;
};
export const LessonButton = ({ lesson, done }: { lesson: string; done: boolean }) => {
  const { t } = useI18n();
  return (
    <ActionForm action={markLesson}>
      <input type="hidden" name="lesson" value={lesson} /><input type="hidden" name="done" value={done ? '0' : '1'} />
      <SubmitButton look={done ? 'quiet' : 'primary'}>{done ? t.training.undo : t.training.markDone}</SubmitButton>
    </ActionForm>
  );
};
