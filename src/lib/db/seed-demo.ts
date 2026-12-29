import { areas } from '../../content/audit';
import { hashPassword } from '../auth/password';
import { scoreAudit } from '../audit';
import { demoOutput } from '../ai/demo';
import type { Query } from './seed-reference';

export const DEMO_ACCOUNTS = {
  client: { email: 'client@demo.test', password: 'demo-client' },
  admin: { email: 'admin@demo.test', password: 'demo-admin' },
};

/** Fictional clients so that every screen has something to show. Emails use the reserved .test domain. */
export async function seedDemo(query: Query) {
  const q = async <Row = Record<string, string>>(text: string, params: unknown[] = []) =>
    ((await query(text, params)) as { rows: Row[] }).rows;
  const clientHash = await hashPassword(DEMO_ACCOUNTS.client.password);

  const people = [
    { email: DEMO_ACCOUNTS.client.email, name: 'Amina Tazi', business: 'Coopérative Tafoukt', category: 'women', city: 'Taroudant', region: 'Souss-Massa', plan: 'business', crm: 'active', months: 5 },
    { email: 'atelier@demo.test', name: 'Hassan Idrissi', business: 'Atelier Tizi', category: 'handicraft', city: 'Safi', region: 'Marrakech-Safi', plan: 'starter', crm: 'active', months: 4 },
    { email: 'miel@demo.test', name: 'Rachid Oubella', business: 'Miel d’Azilal', category: 'food', city: 'Azilal', region: 'Béni Mellal-Khénifra', plan: 'starter', crm: 'at_risk', months: 3 },
    { email: 'gite@demo.test', name: 'Salma Bennis', business: 'Gîte Aït Bou', category: 'tourism', city: 'Tabant', region: 'Béni Mellal-Khénifra', plan: 'premium', crm: 'active', months: 2 },
    { email: 'tissage@demo.test', name: 'Zineb Amrani', business: 'Tissage Atlas', category: 'women', city: 'Ifrane', region: 'Fès-Meknès', plan: null, crm: 'contacted', months: 1 },
    { email: 'epicerie@demo.test', name: 'Omar Chafik', business: 'Épicerie du Souk', category: 'merchant', city: 'Meknès', region: 'Fès-Meknès', plan: null, crm: 'new', months: 0 },
  ];
  const coops: string[] = [];
  for (const p of people) {
    const [user] = await q(`insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, $2, $3) returning id`,
      [p.email, clientHash, JSON.stringify({ full_name: p.name, business_name: p.business, category: p.category, city: p.city, phone: '+212 600 000 000', locale: 'fr' })]);
    const [coop] = await q(`update public.cooperatives set region = $2, crm_status = $3,
      follow_up_date = case when $3 = 'at_risk' then current_date - 1 when $3 in ('new', 'contacted') then current_date + 3 end,
      created_at = now() - make_interval(months => $4) where owner_id = $1 returning id`, [user.id, p.region, p.crm, p.months]);
    await q(`update public.profiles set created_at = now() - make_interval(months => $2) where id = $1`, [user.id, p.months]);
    await q(`update public.activities set created_at = now() - make_interval(months => $2) where cooperative_id = $1`, [coop.id, p.months]);
    for (let m = p.plan ? p.months : -1; m >= 0; m--) {
      const late = p.crm === 'at_risk' && m === 0; // one unpaid invoice to follow up
      const [pay] = await q(`insert into public.payments (invoice_number, cooperative_id, plan_id, description, amount_mad, due_date, created_at)
        select public.next_invoice_number(), $1, id, name, price_mad, (now() - make_interval(months => $3))::date + 7, now() - make_interval(months => $3) - interval '1 day'
        from public.plans where id = $2 returning id`, [coop.id, p.plan, m]);
      if (late) continue;
      await q('select public.mark_payment_paid($1, $2)', [pay.id, m % 2 ? 'cash' : 'transfer']);
      await q(`update public.payments set paid_at = created_at + interval '1 day' where id = $1`, [pay.id]);
      await q(`update public.activities set created_at = now() - make_interval(months => $2, days => 6) where type = 'subscription_active' and cooperative_id = $1 and created_at = now()`, [coop.id, m]);
    }
    if (p.plan) {
      await q(`update public.subscriptions set current_period_start = now() - interval '6 days', current_period_end = now() + interval '24 days',
        status = $2 where cooperative_id = $1`, [coop.id, p.crm === 'at_risk' ? 'past_due' : 'active']);
      // Older months are used up, so the balance looks like a real one.
      await q(`insert into public.credit_ledger (cooperative_id, delta, reason, note)
        select $1, least(-1, (select monthly_credits from public.plans where id = $2) - 14 - public.credit_balance($1)), 'generation', ''`, [coop.id, p.plan]);
    }
    coops.push(coop.id);
  }

  const [main, atelier, , gite] = coops;
  await q(`update public.business_profiles set description = $2, products_summary = $3, target_audience = $4, website = $5 where cooperative_id = $1`, [main,
    'Vingt femmes transforment l’argan et préparent l’amlou dans un atelier partagé.', 'Huile d’argan alimentaire et cosmétique, amlou, savon', 'Familles des grandes villes et voyageurs', 'https://example.com']);
  for (const [name, description, price] of [
    ['Huile d’argan alimentaire', 'Pressée après une torréfaction douce. Bouteille de 250 ml.', 120],
    ['Amlou aux amandes', 'Amandes, huile d’argan et miel. Pot de 200 g.', 75],
    ['Savon à l’argan', 'Savon surgras, 100 g.', 35]] as const) {
    await q('insert into public.products (cooperative_id, name, description, price_mad) values ($1, $2, $3, $4)', [main, name, description, price]);
  }

  const samples = [
    ['facebook_post', 'Huile d’argan alimentaire', 'fr', 'warm', 0], ['whatsapp_message', 'Amlou aux amandes', 'darija', 'warm', 1], ['instagram_post', 'Savon à l’argan', 'ar', 'festive', 2],
  ] as const;
  for (const [type, product, language, tone, days] of samples) {
    const inputs = { product, details: '', audience: 'families', network: 'facebook', language, tone } as const;
    const output = demoOutput({ ...inputs, tool: 'studio', contentType: type, variant: 0, business: { name: 'Coopérative Tafoukt', category: 'women', city: 'Taroudant', description: '' } });
    await q(`insert into public.ai_contents (cooperative_id, tool, content_type, title, inputs, output, source, saved, created_at)
      values ($1, 'studio', $2, $3, $4, $5, 'demo', true, now() - make_interval(days => $6))`, [main, type, product, JSON.stringify(inputs), JSON.stringify(output), days]);
  }

  for (const [coop, shift, days] of [[main, 1, 4], [main, 0, 95], [atelier, 0, 20], [gite, 1, 9]] as const) {
    const answers = Object.fromEntries(areas.flatMap((a, i) => a.questions.map((question, n) => [question.id, Math.min(question.options.length - 1, ((i + n) % 2) + shift)])));
    const result = scoreAudit(answers)!;
    await q(`insert into public.audits (cooperative_id, answers, score, area_scores, created_at) values ($1, $2, $3, $4, now() - make_interval(days => $5))`,
      [coop, JSON.stringify(answers), result.score, JSON.stringify(result.areaScores), days]);
  }

  const [site] = await q(`insert into public.website_requests (cooperative_id, business_name, category, website_type, products, description, site_language, contact_name, contact_phone, contact_email, status, quote_mad, created_at)
    values ($1, 'Coopérative Tafoukt', 'women', 'catalog', 'Huile d’argan, amlou, savon', 'Un catalogue simple avec commande par WhatsApp.', 'multi', 'Amina Tazi', '06 00 00 00 00', $2, 'design', 3500, now() - interval '12 days') returning id`, [main, DEMO_ACCOUNTS.client.email]);
  await q(`update public.request_events set created_at = now() - interval '12 days', status = 'received' where request_id = $1`, [site.id]);
  await q(`insert into public.request_events (request_id, status, message, created_at) values
    ($1, 'review', 'Nous avons bien étudié votre demande. Le devis est prêt.', now() - interval '9 days'),
    ($1, 'design', 'La première maquette est en préparation.', now() - interval '3 days')`, [site.id]);
  await q(`insert into public.website_requests (cooperative_id, business_name, category, website_type, products, description, site_language, contact_name, contact_phone, contact_email)
    values ($1, 'Gîte Aït Bou', 'tourism', 'tourism', 'Chambres, randonnées, repas', 'Présenter le gîte et recevoir des demandes de réservation.', 'multi', 'Salma Bennis', '06 00 00 00 00', 'gite@demo.test')`, [gite]);

  const [ticket] = await q(`insert into public.tickets (cooperative_id, subject, topic) values ($1, 'Changer notre logo', 'account') returning id`, [main]);
  await q(`insert into public.ticket_messages (ticket_id, from_admin, body) values ($1, false, 'Bonjour, comment remplacer notre ancien logo ?')`, [ticket.id]);
  await q(`insert into public.ticket_messages (ticket_id, from_admin, body) values ($1, true, 'Bonjour Amina, ouvrez « Mon activité », puis choisissez une nouvelle image dans la partie Logo.')`, [ticket.id]);
  const [open] = await q(`insert into public.tickets (cooperative_id, subject, topic) values ($1, 'Facture du mois dernier', 'billing') returning id`, [atelier]);
  await q(`insert into public.ticket_messages (ticket_id, body) values ($1, 'Bonjour, où puis-je télécharger la facture du mois dernier ?')`, [open.id]);

  await q(`insert into public.appointments (cooperative_id, topic, preferred_date, preferred_slot, channel) values ($1, 'Préparer notre première publicité', current_date + 5, 'morning', 'whatsapp')`, [main]);
  await q(`insert into public.service_requests (cooperative_id, offer_id, message) values ($1, 'photo-pro', 'Nous avons douze modèles de plats à photographier.')`, [atelier]);
  await q(`insert into public.contact_messages (name, email, message) values ('Visiteur de démonstration', 'visiteur@demo.test', 'Bonjour, proposez-vous des formations sur place à Agadir ?')`);
  await q(`insert into public.lesson_progress (cooperative_id, lesson_id) select $1, id from public.lessons where course_id = 'transition-digitale' or (course_id = 'photo-produit' and sort = 0)`, [main]);
  await q(`insert into public.activities (cooperative_id, type, detail, created_at) values
    ($1, 'website_requested', 'Coopérative Tafoukt', now() - interval '12 days'),
    ($1, 'audit_done', '', now() - interval '4 days'),
    ($1, 'content_created', 'Huile d’argan alimentaire', now() - interval '2 hours')`, [main]);

  // Administrators are not clients: they keep no business record.
  const [admin] = await q(`insert into auth.users (email, encrypted_password, raw_user_meta_data) values ($1, $2, $3) returning id`,
    [DEMO_ACCOUNTS.admin.email, await hashPassword(DEMO_ACCOUNTS.admin.password), JSON.stringify({ full_name: 'Équipe Coop Digital Boost' })]);
  await q(`update public.profiles set role = 'admin' where id = $1`, [admin.id]);
  await q(`delete from public.cooperatives where owner_id = $1`, [admin.id]);
}
