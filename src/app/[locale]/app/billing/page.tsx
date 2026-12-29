import { PlanButton } from '@/components/dash/small-forms';
import { getOffer, PlanCards } from '@/components/site/sections';
import { Badge, buttonClass, Card, Disclosure, Empty, Notice, PageHeader, statusTone } from '@/components/ui/basic';
import { requireClient } from '@/lib/auth';
import { asSystem, asUser } from '@/lib/db';
import { fill, formatDate, formatMad } from '@/lib/i18n/config';
import { appDict, getLocale, type LocaleParams } from '@/lib/i18n/server';
import { readSubscription } from '@/lib/subscription';

type Payment = { id: string; invoice_number: string; plan_id: string | null; description: string; amount_mad: number; status: 'pending' | 'paid' | 'cancelled'; due_date: string; created_at: string };

export default async function Billing({ params, searchParams }: LocaleParams & { searchParams: Promise<{ plan?: string }> }) {
  const locale = await getLocale(params);
  const me = await requireClient(locale);
  const wanted = (await searchParams).plan;
  const { billing: t, overview, enums, ui } = appDict(locale);
  const { plans } = await getOffer();
  const [{ sub, payments, moves }, [settings]] = await Promise.all([
    asUser(me.id, async (sql) => ({
      sub: await readSubscription(sql, me.coop.id),
      payments: await sql<Payment>`select id, invoice_number, plan_id, description, amount_mad, status, due_date, created_at from payments order by created_at desc limit 50`,
      moves: await sql<{ id: string; delta: number; reason: keyof typeof enums.creditReason; created_at: string }>`select id::text, delta, reason, created_at from credit_ledger order by created_at desc, id desc limit 30`,
    })),
    asSystem((sql) => sql<{ payment_instructions: string }>`select payment_instructions from settings`),
  ]);
  const waiting = payments.find((p) => p.status === 'pending' && p.plan_id);

  return (
    <>
      <PageHeader title={t.title} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="text-base">{t.current}</h2>
          <p className="mt-2 flex flex-wrap items-center gap-2 text-2xl font-medium text-forest">{sub?.plan_name} {sub && <Badge tone={statusTone(sub.status)}>{enums.subStatus[sub.status]}</Badge>}</p>
          {sub && <p className="mt-1 text-ink-soft">{fill(overview.until, { date: formatDate(sub.current_period_end, locale) })}</p>}
        </Card>
        <Card><h2 className="text-base">{t.credits}</h2><p className="mt-2 text-2xl font-medium text-forest">{sub?.credits ?? 0}</p></Card>
      </div>

      {payments.some((p) => p.status === 'pending') && (
        <Card className="mt-4 border-wool bg-sand">
          <h2 className="text-lg">{t.howToPay}</h2>
          <p className="mt-2 whitespace-pre-line">{settings?.payment_instructions || t.noInstructions}</p>
          <p className="mt-2 text-ink-soft">{t.cardSoon}</p>
        </Card>
      )}

      <section className="mt-9" id="plans">
        {waiting && <div className="mb-5"><Notice>{t.requested}</Notice></div>}
        <PlanCards locale={locale} plans={wanted && plans.some((p) => p.id === wanted) ? plans.map((p) => ({ ...p, highlighted: p.id === wanted })) : plans}
          button={(p) => waiting?.plan_id === p.id
            ? <p className="rounded-xl bg-amber-soft px-4 py-3 text-amber">{t.alreadyPending}</p>
            : <PlanButton plan={p.id} look={p.highlighted ? 'primary' : 'secondary'}>{sub?.plan_id === p.id && sub.status !== 'trial' ? t.renew : t.choose}</PlanButton>} />
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-xl">{t.invoices}</h2>
        {payments.length === 0 ? <Empty>{t.noInvoices}</Empty> : (
          <ul className="card divide-y divide-line px-5">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-4">
                <div>
                  <p className="font-medium text-forest">{p.description}</p>
                  <p className="text-[0.94rem] text-ink-soft"><span dir="ltr">{p.invoice_number}</span>, {formatDate(p.created_at, locale)}{p.status === 'pending' && `. ${fill(t.due, { date: formatDate(p.due_date, locale) })}`}</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Badge tone={statusTone(p.status)}>{enums.paymentStatus[p.status]}</Badge><strong>{formatMad(p.amount_mad, locale)}</strong>
                  <a href={`/api/pdf/invoice/${p.id}?lang=${locale}`} className={buttonClass('secondary', true)} aria-label={`${ui.download} ${p.invoice_number}`}>PDF</a>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Disclosure title={t.history} className="card mt-6 p-5">
        <ul className="divide-y divide-line">
          {moves.map((m) => (
            <li key={m.id} className="flex justify-between gap-3 py-2"><span>{enums.creditReason[m.reason]} <span className="text-ink-soft">{formatDate(m.created_at, locale)}</span></span><span dir="ltr" className="font-medium">{m.delta > 0 ? `+${m.delta}` : m.delta}</span></li>
          ))}
        </ul>
      </Disclosure>
    </>
  );
}
