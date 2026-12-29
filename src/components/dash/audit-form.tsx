'use client';
import { useState } from 'react';
import { submitAudit } from '@/lib/actions/client';
import { ActionForm, ChoiceField, Steps } from '@/components/ui/form';
import { useI18n } from '@/lib/i18n/client';

export function AuditForm({ areas }: { areas: { name: string; questions: { id: string; text: string; options: string[] }[] }[] }) {
  const { t } = useI18n();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  return (
    <ActionForm action={submitAudit} className="card max-w-2xl p-5 md:p-7">
      <input type="hidden" name="answers" value={JSON.stringify(answers)} />
      <Steps names={areas.map((a) => a.name)} submit={t.audit.finish}>
        {areas.map((area) => (
          <div key={area.name} className="space-y-7">
            {area.questions.map((q) => (
              <ChoiceField key={q.id} name={q.id} label={q.text} columns="grid-cols-1" required value={q.id in answers ? String(answers[q.id]) : undefined}
                options={Object.fromEntries(q.options.map((o, i) => [String(i), o]))} onChange={(v) => setAnswers({ ...answers, [q.id]: Number(v) })} />
            ))}
          </div>
        ))}
      </Steps>
    </ActionForm>
  );
}
