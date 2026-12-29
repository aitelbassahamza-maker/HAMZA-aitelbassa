-- Coop Digital Boost: schema, access rules and business functions.
-- Runs unchanged on Supabase and on the embedded demo database.
-- Convention: clients only get the narrow GRANTs + RLS policies below. Every privileged write
-- (credits, subscriptions, roles, statuses) goes through the server after a role check.

create schema if not exists private;

-- ───────────── People and businesses ─────────────
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'client' check (role in ('client', 'admin')),
  status text not null default 'active' check (status in ('active', 'suspended')),
  full_name text not null default '',
  email text not null,
  phone text not null default '',
  locale text not null default 'fr' check (locale in ('fr', 'ar', 'en')),
  created_at timestamptz not null default now()
);

create table public.cooperatives (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles (id) on delete cascade,
  name text not null,
  category text not null default 'other' check (category in
    ('women', 'agriculture', 'handicraft', 'food', 'tourism', 'merchant', 'artisan', 'other')),
  city text not null default '',
  region text not null default '',
  -- CRM fields, visible to administrators only
  crm_status text not null default 'new' check (crm_status in ('new', 'contacted', 'active', 'at_risk', 'lost')),
  follow_up_date date,
  crm_notes text not null default '',
  created_at timestamptz not null default now()
);

create table public.business_profiles (
  cooperative_id uuid primary key references public.cooperatives (id) on delete cascade,
  description text not null default '',
  products_summary text not null default '',
  target_audience text not null default '',
  whatsapp text not null default '',
  facebook text not null default '',
  instagram text not null default '',
  website text not null default '',
  logo_file_id uuid,
  updated_at timestamptz not null default now()
);

create table public.files (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  kind text not null check (kind in ('logo', 'product')),
  path text not null unique,
  mime text not null,
  size_bytes integer not null check (size_bytes > 0),
  original_name text not null default '',
  created_at timestamptz not null default now()
);
create index on public.files (cooperative_id);
alter table public.business_profiles
  add foreign key (logo_file_id) references public.files (id) on delete set null;

-- ───────────── Offer and billing ─────────────
create table public.plans (
  id text primary key,
  name text not null,
  price_mad integer not null check (price_mad >= 0),
  monthly_credits integer not null check (monthly_credits >= 0),
  tagline jsonb not null default '{}',
  features jsonb not null default '{}',   -- { fr: [...], ar: [...], en: [...] }
  highlighted boolean not null default false,
  active boolean not null default true,
  sort integer not null default 0
);

create table public.service_offers (
  id text primary key,
  category text not null check (category in ('website', 'ecommerce', 'custom')),
  name jsonb not null,
  description jsonb not null,
  price_from_mad integer check (price_from_mad >= 0),  -- null = on quotation
  unit text not null default 'project' check (unit in ('project', 'month', 'session', 'day')),
  active boolean not null default true,
  sort integer not null default 0
);

create table public.subscriptions (
  cooperative_id uuid primary key references public.cooperatives (id) on delete cascade,
  plan_id text not null references public.plans (id),
  status text not null default 'trial' check (status in ('trial', 'active', 'past_due', 'cancelled')),
  current_period_start timestamptz not null default now(),
  current_period_end timestamptz not null,
  updated_at timestamptz not null default now()
);

create sequence public.invoice_seq;
create table public.payments (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  plan_id text references public.plans (id),        -- set when the invoice is for a subscription
  description text not null,
  amount_mad integer not null check (amount_mad >= 0),
  status text not null default 'pending' check (status in ('pending', 'paid', 'cancelled')),
  method text not null default 'transfer' check (method in ('transfer', 'cash', 'cheque', 'card')),
  due_date date not null default (now() + interval '7 days')::date,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.payments (cooperative_id, created_at desc);

-- The balance is always the sum of this ledger; nothing stores it separately.
create table public.credit_ledger (
  id bigint generated always as identity primary key,
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  delta integer not null check (delta <> 0),
  reason text not null check (reason in ('trial', 'subscription', 'generation', 'refund', 'admin')),
  note text not null default '',
  created_at timestamptz not null default now()
);
create index on public.credit_ledger (cooperative_id);

-- ───────────── AI and marketing ─────────────
create table public.products (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  name text not null,
  description text not null default '',
  price_mad numeric(10, 2) check (price_mad >= 0),
  photo_file_id uuid references public.files (id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.products (cooperative_id);

create table public.ai_contents (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  tool text not null,                    -- key in the tool registry (studio, product, audit...)
  content_type text not null,
  title text not null default '',
  inputs jsonb not null default '{}',
  output jsonb not null default '{}',
  source text not null check (source in ('demo', 'ai')),
  model text,
  saved boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.ai_contents (cooperative_id, created_at desc);

create table public.campaigns (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  name text not null,
  platform text not null check (platform in ('facebook', 'instagram', 'both')),
  objective text not null check (objective in ('awareness', 'traffic', 'messages', 'sales')),
  audience text not null,
  location text not null,
  daily_budget_mad integer not null check (daily_budget_mad > 0),
  days integer not null check (days between 1 and 90),
  cpm_mad numeric(8, 2) not null check (cpm_mad > 0),
  ctr_percent numeric(5, 2) not null check (ctr_percent > 0 and ctr_percent <= 100),
  created_at timestamptz not null default now()
);
create index on public.campaigns (cooperative_id);

-- ───────────── Services ─────────────
create table public.website_requests (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  business_name text not null,
  category text not null,
  website_type text not null check (website_type in ('showcase', 'catalog', 'ecommerce', 'tourism')),
  products text not null default '',
  description text not null default '',
  site_language text not null check (site_language in ('fr', 'ar', 'en', 'multi')),
  contact_name text not null,
  contact_phone text not null,
  contact_email text not null,
  logo_file_id uuid references public.files (id) on delete set null,
  status text not null default 'received' check (status in
    ('received', 'review', 'design', 'development', 'validation', 'delivered', 'cancelled')),
  quote_mad integer check (quote_mad >= 0),
  site_url text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.website_requests (cooperative_id);

create table public.request_events (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.website_requests (id) on delete cascade,
  status text not null,
  message text not null default '',
  created_at timestamptz not null default now()
);
create index on public.request_events (request_id);

create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  offer_id text not null references public.service_offers (id),
  message text not null default '',
  status text not null default 'new' check (status in ('new', 'in_progress', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);
create index on public.service_requests (cooperative_id);

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  topic text not null,
  preferred_date date not null,
  preferred_slot text not null check (preferred_slot in ('morning', 'afternoon', 'evening')),
  channel text not null check (channel in ('phone', 'whatsapp', 'video')),
  status text not null default 'requested' check (status in ('requested', 'confirmed', 'done', 'cancelled')),
  created_at timestamptz not null default now()
);
create index on public.appointments (cooperative_id);

-- ───────────── Audit and training ─────────────
create table public.audits (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  answers jsonb not null,
  score integer not null check (score between 0 and 100),
  area_scores jsonb not null,
  summary text not null default '',       -- optional AI analysis
  summary_source text check (summary_source in ('demo', 'ai')),
  admin_note text not null default '',    -- advice from a consultant, visible to the client
  created_at timestamptz not null default now()
);
create index on public.audits (cooperative_id, created_at desc);

create table public.courses (
  id text primary key,
  title jsonb not null,
  description jsonb not null,
  objectives jsonb not null default '{}',
  icon text not null default 'graduation-cap',
  published boolean not null default true,
  sort integer not null default 0
);

create table public.lessons (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses (id) on delete cascade,
  title jsonb not null,
  body jsonb not null,
  video_url text not null default '',
  minutes integer not null default 5 check (minutes > 0),
  sort integer not null default 0
);
create index on public.lessons (course_id, sort);

create table public.course_resources (
  id uuid primary key default gen_random_uuid(),
  course_id text not null references public.courses (id) on delete cascade,
  title jsonb not null,
  items jsonb not null default '{}',      -- checklist lines per language, downloadable as PDF
  sort integer not null default 0
);
create index on public.course_resources (course_id);

create table public.lesson_progress (
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  lesson_id uuid not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (cooperative_id, lesson_id)
);

-- ───────────── Support ─────────────
create table public.tickets (
  id uuid primary key default gen_random_uuid(),
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  subject text not null,
  topic text not null check (topic in ('account', 'billing', 'ai', 'website', 'training', 'other')),
  status text not null default 'open' check (status in ('open', 'answered', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.tickets (cooperative_id);

create table public.ticket_messages (
  id bigint generated always as identity primary key,
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  from_admin boolean not null default false,
  body text not null,
  created_at timestamptz not null default now()
);
create index on public.ticket_messages (ticket_id);

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text not null default '',
  message text not null,
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.activities (
  id bigint generated always as identity primary key,
  cooperative_id uuid not null references public.cooperatives (id) on delete cascade,
  type text not null,
  detail text not null default '',
  created_at timestamptz not null default now()
);
create index on public.activities (cooperative_id, created_at desc);

create table public.settings (
  id boolean primary key default true check (id),
  whatsapp_number text not null default '',
  contact_email text not null default '',
  contact_phone text not null default '',
  contact_address text not null default '',
  payment_instructions text not null default '',
  company_legal text not null default '',   -- ICE, IF, RC... printed on invoices
  trial_days integer not null default 14 check (trial_days between 0 and 365),
  trial_credits integer not null default 10 check (trial_credits >= 0)
);

-- ───────────── Functions ─────────────
create function private.my_coop() returns uuid
language sql stable security definer set search_path = '' as $$
  select c.id from public.cooperatives c
  join public.profiles p on p.id = c.owner_id
  where c.owner_id = auth.uid() and p.status = 'active'
$$;

create function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles
    where id = auth.uid() and role = 'admin' and status = 'active')
$$;

create function public.credit_balance(coop uuid) returns integer
language sql stable set search_path = '' as $$
  select coalesce(sum(delta), 0)::integer from public.credit_ledger where cooperative_id = coop
$$;

-- Takes one credit, or returns false. The row lock makes two simultaneous clicks safe.
create function public.consume_credit(coop uuid, what text) returns boolean
language plpgsql set search_path = '' as $$
declare sub public.subscriptions;
begin
  select * into sub from public.subscriptions where cooperative_id = coop for update;
  if sub is null or sub.status not in ('trial', 'active') or sub.current_period_end < now() then
    return false;
  end if;
  if public.credit_balance(coop) < 1 then return false; end if;
  insert into public.credit_ledger (cooperative_id, delta, reason, note) values (coop, -1, 'generation', what);
  return true;
end $$;

-- Confirms a payment once. For a subscription invoice it also opens a new month and adds its credits.
create function public.mark_payment_paid(payment uuid, pay_method text) returns boolean
language plpgsql set search_path = '' as $$
declare pay public.payments; pl public.plans; starts timestamptz;
begin
  update public.payments set status = 'paid', paid_at = now(), method = pay_method
    where id = payment and status = 'pending' returning * into pay;
  if pay.id is null then return false; end if;
  if pay.plan_id is not null then
    select * into pl from public.plans where id = pay.plan_id;
    -- A renewal of a running paid plan starts when the current month ends.
    select case when status = 'active' and plan_id = pay.plan_id and current_period_end > now()
      then current_period_end else now() end
      into starts from public.subscriptions where cooperative_id = pay.cooperative_id for update;
    starts := coalesce(starts, now());
    insert into public.subscriptions (cooperative_id, plan_id, status, current_period_start, current_period_end)
      values (pay.cooperative_id, pay.plan_id, 'active', starts, starts + interval '1 month')
      on conflict (cooperative_id) do update set plan_id = excluded.plan_id, status = 'active',
        current_period_start = excluded.current_period_start,
        current_period_end = excluded.current_period_end, updated_at = now();
    if pl.monthly_credits > 0 then
      insert into public.credit_ledger (cooperative_id, delta, reason, note)
        values (pay.cooperative_id, pl.monthly_credits, 'subscription', pay.invoice_number);
    end if;
    insert into public.activities (cooperative_id, type, detail)
      values (pay.cooperative_id, 'subscription_active', pl.name);
  end if;
  return true;
end $$;

create function public.next_invoice_number() returns text
language sql set search_path = '' as $$
  select 'CDB-' || to_char(now(), 'YYYY') || '-' || lpad(nextval('public.invoice_seq')::text, 5, '0')
$$;

-- A new account gets its profile, business, trial and first credits. The role never comes from user input.
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
declare meta jsonb := coalesce(new.raw_user_meta_data, '{}'); coop uuid; cfg public.settings;
begin
  insert into public.profiles (id, email, full_name, phone, locale) values (
    new.id, coalesce(new.email, ''), left(coalesce(meta->>'full_name', ''), 120), left(coalesce(meta->>'phone', ''), 30),
    case when meta->>'locale' in ('fr', 'ar', 'en') then meta->>'locale' else 'fr' end);
  insert into public.cooperatives (owner_id, name, category, city) values (
    new.id, left(coalesce(nullif(meta->>'business_name', ''), new.email, ''), 120),
    case when meta->>'category' in ('women','agriculture','handicraft','food','tourism','merchant','artisan')
      then meta->>'category' else 'other' end,
    left(coalesce(meta->>'city', ''), 80)) returning id into coop;
  insert into public.business_profiles (cooperative_id, whatsapp) values (coop, left(coalesce(meta->>'phone', ''), 30));
  select * into cfg from public.settings;
  insert into public.subscriptions (cooperative_id, plan_id, status, current_period_end)
    values (coop, 'starter', 'trial', now() + make_interval(days => coalesce(cfg.trial_days, 14)));
  if coalesce(cfg.trial_credits, 10) > 0 then
    insert into public.credit_ledger (cooperative_id, delta, reason) values (coop, coalesce(cfg.trial_credits, 10), 'trial');
  end if;
  insert into public.activities (cooperative_id, type) values (coop, 'account_created');
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();

-- ───────────── Access rules ─────────────
-- Start from nothing: Supabase grants everything on public tables to its API roles by default.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all sequences in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
alter default privileges in schema public revoke all on sequences from anon, authenticated;
alter default privileges in schema public revoke execute on functions from public, anon, authenticated;

grant usage on schema private to anon, authenticated;
revoke execute on all functions in schema private from public;
grant execute on function private.my_coop(), private.is_admin() to anon, authenticated;
grant execute on function public.credit_balance(uuid) to authenticated;

do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I enable row level security', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('create policy admin_read on public.%I for select to authenticated using ((select private.is_admin()))', t);
  end loop;
end $$;

-- CRM columns stay invisible to clients.
revoke select on public.cooperatives from authenticated;
grant select (id, owner_id, name, category, city, region, created_at) on public.cooperatives to authenticated;

-- Reference data
grant select on public.plans, public.service_offers to anon;
create policy read_active on public.plans for select to anon, authenticated using (active);
-- A plan or service removed from the offer stays readable for the people who already have it.
create policy read_mine on public.plans for select to authenticated
  using (exists (select 1 from public.subscriptions s where s.plan_id = plans.id and s.cooperative_id = (select private.my_coop())));
create policy read_mine on public.service_offers for select to authenticated
  using (exists (select 1 from public.service_requests r where r.offer_id = service_offers.id and r.cooperative_id = (select private.my_coop())));
create policy read_active on public.service_offers for select to anon, authenticated using (active);
grant select (id, whatsapp_number, contact_email, contact_phone, contact_address, trial_days, trial_credits) on public.settings to anon;
create policy read_settings on public.settings for select to anon, authenticated using (true);
create policy read_courses on public.courses for select to authenticated using (published);
create policy read_lessons on public.lessons for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.published));
create policy read_resources on public.course_resources for select to authenticated
  using (exists (select 1 from public.courses c where c.id = course_id and c.published));

-- A client reads its own rows
create policy own_read on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy own_read on public.cooperatives for select to authenticated using (id = (select private.my_coop()));
do $$ declare t text; begin
  foreach t in array array['business_profiles','files','subscriptions','payments','credit_ledger','products',
    'ai_contents','campaigns','website_requests','service_requests','appointments','audits','lesson_progress',
    'tickets','activities'] loop
    execute format('create policy own_read on public.%I for select to authenticated using (cooperative_id = (select private.my_coop()))', t);
  end loop;
end $$;
create policy own_read on public.request_events for select to authenticated
  using (exists (select 1 from public.website_requests r where r.id = request_id and r.cooperative_id = (select private.my_coop())));
create policy own_read on public.ticket_messages for select to authenticated
  using (exists (select 1 from public.tickets t where t.id = ticket_id and t.cooperative_id = (select private.my_coop())));

-- A client writes only these columns, on its own rows
grant update (full_name, phone, locale) on public.profiles to authenticated;
create policy own_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) and status = 'active') with check (id = (select auth.uid()));
grant update (name, category, city, region) on public.cooperatives to authenticated;
create policy own_update on public.cooperatives for update to authenticated
  using (id = (select private.my_coop())) with check (id = (select private.my_coop()));
grant update (description, products_summary, target_audience, whatsapp, facebook, instagram, website, logo_file_id, updated_at)
  on public.business_profiles to authenticated;

grant insert (cooperative_id, name, description, price_mad, photo_file_id) on public.products to authenticated;
grant update (name, description, price_mad, photo_file_id) on public.products to authenticated;
grant update (title, output, saved, updated_at) on public.ai_contents to authenticated;
grant insert (cooperative_id, name, platform, objective, audience, location, daily_budget_mad, days, cpm_mad, ctr_percent)
  on public.campaigns to authenticated;
grant insert (cooperative_id, business_name, category, website_type, products, description, site_language,
  contact_name, contact_phone, contact_email, logo_file_id) on public.website_requests to authenticated;
grant insert (cooperative_id, offer_id, message) on public.service_requests to authenticated;
grant insert (cooperative_id, topic, preferred_date, preferred_slot, channel) on public.appointments to authenticated;
grant insert (cooperative_id, lesson_id) on public.lesson_progress to authenticated;
grant insert (cooperative_id, subject, topic) on public.tickets to authenticated;
grant insert (ticket_id, body) on public.ticket_messages to authenticated;
grant insert (cooperative_id, type, detail) on public.activities to authenticated;
grant delete on public.products, public.ai_contents, public.campaigns, public.lesson_progress to authenticated;

do $$ declare t text; begin
  foreach t in array array['products','campaigns','website_requests','service_requests','appointments',
    'lesson_progress','tickets','activities'] loop
    execute format('create policy own_insert on public.%I for insert to authenticated with check (cooperative_id = (select private.my_coop()))', t);
  end loop;
  foreach t in array array['business_profiles','products','ai_contents'] loop
    execute format('create policy own_update on public.%I for update to authenticated using (cooperative_id = (select private.my_coop())) with check (cooperative_id = (select private.my_coop()))', t);
  end loop;
  foreach t in array array['products','ai_contents','campaigns','lesson_progress'] loop
    execute format('create policy own_delete on public.%I for delete to authenticated using (cooperative_id = (select private.my_coop()))', t);
  end loop;
end $$;
create policy own_insert on public.ticket_messages for insert to authenticated
  with check (not from_admin and exists (select 1 from public.tickets t
    where t.id = ticket_id and t.cooperative_id = (select private.my_coop()) and t.status <> 'closed'));

-- A file reference must point to one of the writer's own files.
create function private.owns_file(file uuid, coop uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select file is null or exists (select 1 from public.files where id = file and cooperative_id = coop)
$$;
alter table public.products add constraint products_own_file check (private.owns_file(photo_file_id, cooperative_id)) not valid;
alter table public.business_profiles add constraint bp_own_file check (private.owns_file(logo_file_id, cooperative_id)) not valid;
alter table public.website_requests add constraint wr_own_file check (private.owns_file(logo_file_id, cooperative_id)) not valid;
grant execute on function private.owns_file(uuid, uuid) to authenticated;

-- A new website request always starts its public timeline.
create function private.log_request_created() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.request_events (request_id, status) values (new.id, new.status);
  return new;
end $$;
create trigger on_website_request after insert on public.website_requests
  for each row execute function private.log_request_created();

-- A client reply reopens an answered ticket; an administrator reply marks it answered.
create function private.touch_ticket() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update public.tickets set updated_at = now(),
    status = case when new.from_admin then 'answered' else 'open' end where id = new.ticket_id;
  return new;
end $$;
create trigger on_ticket_message after insert on public.ticket_messages
  for each row execute function private.touch_ticket();
