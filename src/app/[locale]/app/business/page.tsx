import { AccountForm, BusinessForm } from '@/components/dash/business-forms';
import { PasswordForm } from '@/components/dash/auth-forms';
import { Card, PageHeader } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asUser } from '@/lib/db';
import { isDemo } from '@/lib/env';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function Business({ params }: LocaleParams) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const t = appDict(locale).business;
  const [profile] = await asUser(me.id, (sql) => sql<Record<string, string>>`
    select description, products_summary, target_audience, whatsapp, facebook, instagram, website, logo_file_id from business_profiles`);
  return (
    <>
      <PageHeader title={t.title} lead={t.lead} />
      <div className="grid items-start gap-5 lg:grid-cols-[1.6fr_1fr]">
        <Card><BusinessForm coop={me.coop} profile={profile} /></Card>
        <div className="space-y-5">
          <Card><h2 className="mb-4 text-lg">{t.account}</h2><AccountForm name={me.full_name} phone={me.phone} email={me.email} /></Card>
          {/* The shared demo account keeps its public password. */}
          {!(isDemo() && me.email.endsWith('@demo.test')) && <Card><h2 className="mb-4 text-lg">{t.password}</h2><PasswordForm stay /></Card>}
        </div>
      </div>
    </>
  );
}
