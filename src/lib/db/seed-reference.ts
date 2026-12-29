import { courses } from '../../content/courses';

export type Query = (text: string, params: unknown[]) => Promise<unknown>;

/** Starting content for every installation. Never overwrites what administrators have changed. */
export async function seedReference(q: Query) {
  await q('insert into public.settings (id) values (true) on conflict do nothing', []);

  const plans = [
    { id: 'starter', name: 'Starter', price: 149, credits: 50, hot: false,
      tagline: { fr: 'Pour commencer à publier', ar: 'للبدء في النشر', en: 'To start posting' },
      features: { fr: ['Studio de contenu et assistant produit', 'Audit digital et rapport PDF', 'Tous les cours', 'Support par message'], ar: ['استوديو المحتوى ومساعد المنتجات', 'التشخيص الرقمي وتقرير PDF', 'كل الدورات', 'الدعم عبر الرسائل'], en: ['Content Studio and Product Assistant', 'Digital audit and PDF report', 'All courses', 'Support by message'] } },
    { id: 'business', name: 'Business', price: 349, credits: 200, hot: true,
      tagline: { fr: 'Pour communiquer chaque semaine', ar: 'للتواصل كل أسبوع', en: 'To communicate every week' },
      features: { fr: ['Tout ce qui est dans Starter', 'Un rendez-vous par mois avec un conseiller', 'Relecture de vos plans de campagne', 'Réponse prioritaire'], ar: ['كل ما في Starter', 'موعد شهري مع مستشار', 'مراجعة خطط حملاتكم', 'أولوية في الرد'], en: ['Everything in Starter', 'One appointment a month with an adviser', 'Review of your campaign plans', 'Priority replies'] } },
    { id: 'premium', name: 'Premium', price: 699, credits: 600, hot: false,
      tagline: { fr: 'Pour être accompagné de près', ar: 'لمرافقة عن قرب', en: 'For close support' },
      features: { fr: ['Tout ce qui est dans Business', 'Un rendez-vous par semaine', 'Audit suivi chaque trimestre', 'Conseiller attitré'], ar: ['كل ما في Business', 'موعد كل أسبوع', 'تشخيص متابَع كل ثلاثة أشهر', 'مستشار مخصص'], en: ['Everything in Business', 'One appointment a week', 'Audit followed up every quarter', 'Dedicated adviser'] } },
  ];
  for (const [i, p] of plans.entries()) {
    await q(`insert into public.plans (id, name, price_mad, monthly_credits, tagline, features, highlighted, sort)
      values ($1, $2, $3, $4, $5, $6, $7, $8) on conflict do nothing`, [p.id, p.name, p.price, p.credits, JSON.stringify(p.tagline), JSON.stringify(p.features), p.hot, i]);
  }

  const offers: [string, string, Record<string, string>, Record<string, string>, number | null, string][] = [
    ['site-vitrine', 'website', { fr: 'Site de présentation', ar: 'موقع تعريفي', en: 'Presentation website' }, { fr: 'Jusqu’à cinq pages, formulaire et WhatsApp', ar: 'إلى خمس صفحات مع استمارة وواتساب', en: 'Up to five pages, form and WhatsApp' }, 2500, 'project'],
    ['site-catalogue', 'website', { fr: 'Catalogue de produits', ar: 'كتالوغ المنتجات', en: 'Product catalog' }, { fr: 'Vos produits classés, commande par WhatsApp', ar: 'منتجاتكم مرتبة والطلب عبر واتساب', en: 'Your products organised, orders by WhatsApp' }, 3500, 'project'],
    ['site-tourisme', 'website', { fr: 'Site de tourisme', ar: 'موقع سياحي', en: 'Tourism website' }, { fr: 'Expériences, photos et demandes de réservation', ar: 'تجارب وصور وطلبات الحجز', en: 'Experiences, photos and booking requests' }, 4500, 'project'],
    ['boutique', 'ecommerce', { fr: 'Boutique en ligne', ar: 'متجر إلكتروني', en: 'Online store' }, { fr: 'Produits, commandes, livraison et paiement à la livraison', ar: 'منتجات وطلبات وتوصيل وأداء عند الاستلام', en: 'Products, orders, delivery and cash on delivery' }, 6500, 'project'],
    ['boutique-plus', 'ecommerce', { fr: 'Boutique sur mesure', ar: 'متجر حسب الطلب', en: 'Custom store' }, { fr: 'Paiement par carte, plusieurs langues, stock', ar: 'أداء بالبطاقة ولغات متعددة وتدبير المخزون', en: 'Card payment, several languages, stock' }, null, 'project'],
    ['gestion-marketing', 'custom', { fr: 'Gestion de vos réseaux', ar: 'تدبير شبكاتكم', en: 'Digital marketing management' }, { fr: 'Nous préparons et publions pour vous', ar: 'نحضّر وننشر مكانكم', en: 'We prepare and publish for you' }, 1200, 'month'],
    ['photo-pro', 'custom', { fr: 'Photos professionnelles', ar: 'صور احترافية', en: 'Professional product photography' }, { fr: 'Un photographe vient chez vous', ar: 'يزوركم مصور محترف', en: 'A photographer comes to you' }, 900, 'day'],
    ['formation-perso', 'custom', { fr: 'Formation personnalisée', ar: 'تكوين مخصص', en: 'Personalized training' }, { fr: 'Pour votre équipe, sur place ou à distance', ar: 'لفريقكم حضورياً أو عن بعد', en: 'For your team, on site or remote' }, 400, 'session'],
    ['conseil', 'custom', { fr: 'Conseil digital', ar: 'استشارة رقمية', en: 'Digital consulting' }, { fr: 'Une heure avec un conseiller', ar: 'ساعة مع مستشار', en: 'One hour with an adviser' }, 350, 'session'],
  ];
  for (const [i, o] of offers.entries()) {
    await q(`insert into public.service_offers (id, category, name, description, price_from_mad, unit, sort)
      values ($1, $2, $3, $4, $5, $6, $7) on conflict do nothing`, [o[0], o[1], JSON.stringify(o[2]), JSON.stringify(o[3]), o[4], o[5], i]);
  }

  for (const [i, c] of courses.entries()) {
    // Lessons are only added together with their course, so a deleted lesson does not come back.
    const added = (await q(`insert into public.courses (id, title, description, objectives, icon, sort)
      values ($1, $2, $3, $4, $5, $6) on conflict do nothing returning id`,
      [c.id, JSON.stringify(c.title), JSON.stringify(c.description), JSON.stringify(c.objectives), c.icon, i])) as { rows: unknown[] };
    if (added.rows.length === 0) continue;
    for (const [n, lesson] of c.lessons.entries()) {
      await q('insert into public.lessons (course_id, title, body, minutes, sort) values ($1, $2, $3, $4, $5)',
        [c.id, JSON.stringify(lesson.title), JSON.stringify(lesson.body), lesson.minutes, n]);
    }
    await q('insert into public.course_resources (course_id, title, items) values ($1, $2, $3)',
      [c.id, JSON.stringify(c.resource.title), JSON.stringify(c.resource.items)]);
  }
}
