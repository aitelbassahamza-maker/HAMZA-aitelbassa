import { AuditForm } from '@/components/dash/audit-form';
import { PageHeader } from '@/components/ui/basic';
import { areas } from '@/content/audit';
import { requireClient } from '@/lib/auth';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function NewAudit({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireClient(locale);
  const t = appDict(locale).audit;
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />
      <AuditForm areas={areas.map((a) => ({ name: a.name[locale], questions: a.questions.map((q) => ({ id: q.id, text: q.text[locale], options: q.options.map((o) => o.label[locale]) })) }))} />
    </>
  );
}
