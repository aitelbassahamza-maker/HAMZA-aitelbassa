import { Trio } from '@/components/dash/trio';
import { Badge, Card, Disclosure, PageHeader } from '@/components/ui/basic';
import { ActionForm, CheckField, SelectField, SubmitButton, TextField } from '@/components/ui/form';
import type { Offer, Plan } from '@/components/site/sections';
import { saveOffer, savePlan } from '@/lib/actions/admin';
import { requireAdmin } from '@/lib/auth';
import { asSystem } from '@/lib/db';
import { formatMad, pick } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';

export default async function AdminPlans({ params }: LocaleParams) {
  const locale = await getLocale(params);
  await requireAdmin(locale);
  const { admin: { plans: t, courses }, enums, ui } = appDict(locale);
  const { plans, offers } = await asSystem(async (sql) => ({
    plans: await sql<Plan & { active: boolean }>`select * from plans order by sort`, offers: await sql<Offer & { active: boolean }>`select * from service_offers order by sort, id`,
  }));
  const offerForm = (o?: Offer & { active: boolean }) => (
    <ActionForm key={o?.id ?? `new${offers.length}`} action={saveOffer} resetOnOk={!o} className="space-y-5">
      {o && <input type="hidden" name="id" value={o.id} />}
      <Trio name="name" label={t.name} value={o?.name} /><Trio name="description" label={courses.description} value={o?.description} rows={2} />
      <div className="grid gap-4 sm:grid-cols-3">
        <SelectField name="category" label={t.category} options={enums.offerCategory} defaultValue={o?.category} />
        <TextField name="price" label={t.priceFrom} hint={t.priceHelp} inputMode="numeric" dir="ltr" defaultValue={o?.price_from_mad ?? ''} optional />
        <SelectField name="unit" label={t.unit} options={enums.unit} defaultValue={o?.unit} />
      </div>
      <CheckField name="active" label={t.active} defaultChecked={o?.active ?? true} /><SubmitButton>{ui.save}</SubmitButton>
    </ActionForm>
  );
  const title = (name: string, price: string, active: boolean) => <span className="flex flex-wrap items-center gap-2">{name} <span className="font-normal text-ink-soft">{price}</span>{!active && <Badge>{courses.hidden}</Badge>}</span>;
  return (
    <>
      <PageHeader title={t.title} lead={t.help} />
      <h2 className="mb-3 text-xl">{t.plans}</h2>
      <div className="space-y-3">
        {plans.map((p) => (
          <Card key={p.id}>
            <Disclosure title={title(p.name, formatMad(p.price_mad, locale), p.active)}>
              <ActionForm action={savePlan} className="space-y-5">
                <input type="hidden" name="id" value={p.id} />
                <div className="grid gap-4 sm:grid-cols-3"><TextField name="name" label={t.name} defaultValue={p.name} /><TextField name="price" label={t.price} type="number" min="0" dir="ltr" defaultValue={p.price_mad} /><TextField name="credits" label={t.credits} type="number" min="0" dir="ltr" defaultValue={p.monthly_credits} /></div>
                <Trio name="tagline" label={t.tagline} value={p.tagline} /><Trio name="features" label={t.features} value={p.features} rows={5} />
                <div className="flex flex-wrap gap-6"><CheckField name="active" label={t.active} defaultChecked={p.active} /><CheckField name="highlighted" label={t.highlighted} defaultChecked={p.highlighted} /></div>
                <SubmitButton>{ui.save}</SubmitButton>
              </ActionForm>
            </Disclosure>
          </Card>
        ))}
      </div>
      <h2 className="mt-9 mb-3 text-xl">{t.offers}</h2>
      <div className="space-y-3">
        {offers.map((o) => <Card key={o.id}><Disclosure title={title(pick(o.name, locale) ?? '', o.price_from_mad === null ? '' : formatMad(o.price_from_mad, locale), o.active)}>{offerForm(o)}</Disclosure></Card>)}
        <Card className="bg-mist"><Disclosure title={t.newOffer}>{offerForm()}</Disclosure></Card>
      </div>
    </>
  );
}
