import { Image, Rect, Svg, View } from '@react-pdf/renderer';
import { buildReport, type AreaScores } from '@/lib/audit';
import { fill, formatDate, formatMad, type Locale, list } from '@/lib/i18n/config';
import { appDict, siteDict } from '@/lib/i18n/server';
import { ink, kit, Sheet } from './base';

type Img = { data: Buffer; format: 'jpg' | 'png' } | null;

export function InvoicePdf({ locale, invoice, client, seller }: {
  locale: Locale;
  invoice: { invoice_number: string; description: string; amount_mad: number; status: string; due_date: string; paid_at: string | null; created_at: string };
  client: { name: string; person: string; city: string; email: string };
  seller: { payment_instructions: string; company_legal: string; contact_email: string; contact_phone: string; contact_address: string };
}) {
  const { T, Row, H } = kit(locale);
  const { pdf: t, enums, billing } = appDict(locale);
  return (
    <Sheet locale={locale} title={invoice.invoice_number}>
      <T style={{ fontSize: 20, fontWeight: 600, color: ink.forest }}>{`${t.invoice} ${invoice.invoice_number}`}</T>
      <T style={{ color: ink.soft, marginBottom: 16 }}>{formatDate(invoice.created_at, locale)}</T>
      <Row style={{ justifyContent: 'space-between', gap: 24 }}>
        <View style={{ flex: 1 }}>
          <H>Coop Digital Boost</H>
          {[seller.company_legal, seller.contact_address, seller.contact_email, seller.contact_phone].filter(Boolean).map((line) => <T key={line}>{line}</T>)}
          {!seller.company_legal && <T style={{ color: ink.amber }}>{t.provisional}</T>}
        </View>
        <View style={{ flex: 1 }}>
          <H>{t.billedTo}</H>
          {[client.name, client.person, client.city, client.email].filter(Boolean).map((line) => <T key={line}>{line}</T>)}
        </View>
      </Row>
      <Row style={{ marginTop: 26, backgroundColor: ink.mist, padding: 9, justifyContent: 'space-between' }}>
        <T style={{ fontWeight: 600 }}>{t.description}</T><T style={{ fontWeight: 600 }}>{appDict(locale).ui.amount}</T>
      </Row>
      <Row style={{ padding: 9, justifyContent: 'space-between', borderBottomWidth: 1, borderBottomColor: ink.line }}>
        <T>{invoice.description}</T><T>{formatMad(invoice.amount_mad, locale)}</T>
      </Row>
      <Row style={{ padding: 9, justifyContent: 'space-between' }}>
        <T style={{ fontSize: 13, fontWeight: 600 }}>{t.total}</T><T style={{ fontSize: 13, fontWeight: 600 }}>{formatMad(invoice.amount_mad, locale)}</T>
      </Row>
      <T style={{ marginTop: 10, color: ink.leaf, fontWeight: 600 }}>
        {invoice.status === 'paid' && invoice.paid_at ? fill(t.paidOn, { date: formatDate(invoice.paid_at, locale) })
          : invoice.status === 'cancelled' ? enums.paymentStatus.cancelled : fill(t.dueOn, { date: formatDate(invoice.due_date, locale) })}
      </T>
      {invoice.status === 'pending' && <><H>{billing.howToPay}</H><T>{seller.payment_instructions || billing.noInstructions}</T></>}
    </Sheet>
  );
}

export function AuditPdf({ locale, business, audit }: {
  locale: Locale; business: string; audit: { score: number; area_scores: AreaScores; summary: string; admin_note: string; created_at: string };
}) {
  const { T, Row, H, rtl } = kit(locale);
  const { pdf, audit: t } = appDict(locale);
  const report = buildReport(audit.score, audit.area_scores, locale);
  const services = siteDict(locale).services.items as Record<string, { name: string }>;
  const Item = ({ title, text }: { title: string; text: string }) => (
    <View wrap={false} style={{ marginBottom: 6 }}><T style={{ fontWeight: 600 }}>{title}</T><T>{text}</T></View>
  );
  return (
    <Sheet locale={locale} title={pdf.auditTitle}>
      <T style={{ fontSize: 20, fontWeight: 600, color: ink.forest }}>{pdf.auditTitle}</T>
      <T style={{ color: ink.soft, marginBottom: 14 }}>{list(locale, business, formatDate(audit.created_at, locale))}</T>
      <Row style={{ backgroundColor: ink.sand, borderRadius: 8, padding: 14, gap: 16, alignItems: 'center' }}>
        <T style={{ fontSize: 30, fontWeight: 600, color: ink.forest, lineHeight: 1.1 }}>{`${audit.score}/100`}</T>
        <View style={{ flex: 1 }}><T style={{ fontSize: 13, fontWeight: 600, color: ink.leaf }}>{report.level.name}</T><T>{report.level.text}</T></View>
      </Row>
      <H>{t.areas}</H>
      {report.areas.map((area) => (
        <Row key={area.id} style={{ alignItems: 'center', gap: 8, marginBottom: 3 }}>
          <T style={{ width: 170 }}>{area.name}</T>
          <Svg viewBox="0 0 100 4" style={{ flex: 1, height: 9 }} preserveAspectRatio="none">
            <Rect x={0} y={0} width={100} height={4} fill={ink.sand} />
            <Rect x={rtl ? 100 - area.score : 0} y={0} width={area.score} height={4} fill={ink.leaf} />
          </Svg>
          <T style={{ width: 30, textAlign: rtl ? 'left' : 'right' }}>{String(area.score)}</T>
        </Row>
      ))}
      {audit.summary && <><H>{t.aiAnalysis}</H><T>{audit.summary}</T></>}
      {audit.admin_note && <><H>{t.analysis}</H><T>{audit.admin_note}</T></>}
      <H>{t.strengths}</H>
      {report.strengths.length ? report.strengths.map((s) => <Item key={s.id} title={s.name} text={s.text} />) : <T>{t.noStrengths}</T>}
      <H>{t.weaknesses}</H>
      {report.weaknesses.length ? report.weaknesses.map((s) => <Item key={s.id} title={s.name} text={s.text} />) : <T>{t.noWeaknesses}</T>}
      {report.priorities.length > 0 && <><H>{t.priorities}</H>{report.priorities.map((p, i) => <Item key={p.id} title={`${i + 1}. ${p.name}`} text={p.text} />)}</>}
      {report.services.length > 0 && <><H>{t.services}</H>{report.services.map((s) => <T key={s}>{`• ${services[s].name}`}</T>)}</>}
      <H>{t.roadmap}</H>
      {report.roadmap.map((s) => (
        <View key={s.stage} wrap={false} style={{ marginBottom: 7 }}>
          <T style={{ fontWeight: 600, color: ink.leaf }}>{s.stage}</T>
          {s.actions.map((a) => <T key={a}>{`• ${a}`}</T>)}
        </View>
      ))}
    </Sheet>
  );
}

export function ChecklistPdf({ locale, title, course, items }: { locale: Locale; title: string; course: string; items: string[] }) {
  const { T, Row } = kit(locale);
  return (
    <Sheet locale={locale} title={title}>
      <T style={{ color: ink.soft }}>{course}</T>
      <T style={{ fontSize: 19, fontWeight: 600, color: ink.forest, marginBottom: 16 }}>{title}</T>
      {items.map((item) => (
        <Row key={item} style={{ gap: 11, marginBottom: 11, alignItems: 'flex-start' }}>
          <View style={{ width: 14, height: 14, borderWidth: 1.4, borderColor: ink.leaf, borderRadius: 3, marginTop: 2 }} />
          <T style={{ flex: 1, fontSize: 12 }}>{item}</T>
        </Row>
      ))}
    </Sheet>
  );
}

export type PdfProduct = { name: string; description: string; price_mad: number | null; photo: Img };
export type PdfSeller = { name: string; city: string; whatsapp: string; phone: string; website: string; logo: Img };

const Photo = ({ img, style }: { img: Img; style: object }) =>
  // eslint-disable-next-line jsx-a11y/alt-text -- images of @react-pdf have no alt attribute
  (img ? <Image src={img} style={{ objectFit: 'cover', borderRadius: 6, ...style }} /> : <View style={{ backgroundColor: ink.mist, borderRadius: 6, ...style }} />);

function Contact({ locale, seller, size = 10 }: { locale: Locale; seller: PdfSeller; size?: number }) {
  const { T, Row } = kit(locale);
  return (
    <Row style={{ alignItems: 'center', gap: 10, marginTop: 12 }}>
      {seller.logo && <Photo img={seller.logo} style={{ width: 38, height: 38 }} />}
      <View style={{ flex: 1 }}>
        <T style={{ fontWeight: 600, fontSize: size + 1, color: ink.forest }}>{list(locale, seller.name, seller.city)}</T>
        <T style={{ fontSize: size }}>{[`${appDict(locale).pdf.contact} : ${seller.whatsapp || seller.phone}`, seller.website].filter(Boolean).join('  ')}</T>
      </View>
    </Row>
  );
}

export function ProductPdf({ locale, product, seller }: { locale: Locale; product: PdfProduct; seller: PdfSeller }) {
  const { T } = kit(locale);
  return (
    <Sheet locale={locale} title={product.name} size="A5" brand={false}>
      {product.photo && <Photo img={product.photo} style={{ width: '100%', height: 250, marginBottom: 14 }} />}
      <T style={{ fontSize: 21, fontWeight: 600, color: ink.forest, lineHeight: 1.25 }}>{product.name}</T>
      {product.price_mad !== null && <T style={{ fontSize: 15, fontWeight: 600, color: ink.leaf, marginTop: 4 }}>{formatMad(product.price_mad, locale)}</T>}
      <T style={{ marginTop: 8, fontSize: 11 }}>{product.description}</T>
      <View style={{ borderTopWidth: 1, borderTopColor: ink.wool, marginTop: 14 }}><Contact locale={locale} seller={seller} /></View>
    </Sheet>
  );
}

export function PriceCardPdf({ locale, product, seller }: { locale: Locale; product: PdfProduct; seller: PdfSeller }) {
  const { T } = kit(locale);
  return (
    <Sheet locale={locale} title={product.name} size="A6" brand={false}>
      <View style={{ borderWidth: 1.5, borderColor: ink.leaf, borderRadius: 10, padding: 18, flexGrow: 1, justifyContent: 'center' }}>
        <T style={{ textAlign: 'center', fontSize: 19, fontWeight: 600, color: ink.forest, lineHeight: 1.25 }}>{product.name}</T>
        {product.price_mad !== null && <T style={{ textAlign: 'center', fontSize: 30, fontWeight: 600, color: ink.leaf, marginTop: 14, lineHeight: 1.2 }}>{formatMad(product.price_mad, locale)}</T>}
        <T style={{ textAlign: 'center', marginTop: 16, color: ink.soft }}>{list(locale, seller.name, seller.city)}</T>
        <T style={{ textAlign: 'center', color: ink.soft }}>{seller.whatsapp || seller.phone}</T>
      </View>
    </Sheet>
  );
}

export function CatalogPdf({ locale, products, seller }: { locale: Locale; products: PdfProduct[]; seller: PdfSeller }) {
  const { T, Row } = kit(locale);
  const title = `${appDict(locale).pdf.catalog} ${seller.name}`;
  return (
    <Sheet locale={locale} title={title} brand={false}>
      <T style={{ fontSize: 22, fontWeight: 600, color: ink.forest }}>{title}</T>
      <Contact locale={locale} seller={seller} size={11} />
      <View style={{ marginTop: 18 }}>
        {products.map((p, i) => (
          <View key={i} wrap={false} style={{ borderTopWidth: 1, borderTopColor: ink.line, paddingVertical: 11 }}>
            <Row style={{ gap: 14 }}>
              <Photo img={p.photo} style={{ width: 92, height: 92 }} />
              <View style={{ flex: 1 }}>
                <T style={{ fontSize: 13, fontWeight: 600, color: ink.forest }}>{p.name}</T>
                {p.price_mad !== null && <T style={{ fontWeight: 600, color: ink.leaf }}>{formatMad(p.price_mad, locale)}</T>}
                <T>{p.description.length > 420 ? `${p.description.slice(0, 419)}…` : p.description}</T>
              </View>
            </Row>
          </View>
        ))}
      </View>
    </Sheet>
  );
}
