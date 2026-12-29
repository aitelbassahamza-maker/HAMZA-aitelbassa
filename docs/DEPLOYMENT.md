# Putting Coop Digital Boost online

You need a [Supabase](https://supabase.com) project, a host for Next.js with a Node.js server, and, for real AI texts, a [Claude API](https://platform.claude.com) key.

## 1. Settings

Copy `.env.example` to `.env.local` and fill it in. On your host, enter the same names as environment variables.

| Name | Where to find it | Secret |
| --- | --- | --- |
| `SITE_URL` | Your public address, such as `https://www.example.ma` | |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project, API settings | |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Same page | |
| `SUPABASE_SECRET_KEY` | Same page | **Yes** |
| `DATABASE_URL` | Supabase, Connect, Session or Transaction pooler | **Yes** |
| `ANTHROPIC_API_KEY` | Claude Console | **Yes** |
| `AI_MODEL` | Optional. Default `claude-opus-5-6` | |

The four Supabase values go together. If only some are present, the platform stops with an error instead of quietly showing the demo. Never commit `.env.local`.

## 2. Database

```bash
npm install
npm run db:migrate
```

This creates the tables, the access rules, the private file storage and the starting plans, services and courses. It is safe to run again.

## 3. E-mails and sign-in (Supabase, Authentication)

1. In **URL configuration**, set the site URL to `SITE_URL` and add `SITE_URL/**` to the redirect URLs.
2. In **Email templates**, paste `supabase/templates/confirmation.html` into "Confirm signup" and `supabase/templates/recovery.html` into "Reset password". The links do not work with the default templates.
3. Connect your own SMTP service. The one included with Supabase is only for tests and sends very few messages.

## 4. First administrator

Create an account on the site and confirm the e-mail, then run:

```bash
npm run make-admin -- your@address
```

## 5. Before opening, in the administration

- **Réglages**: WhatsApp number, phone, e-mail, payment instructions and legal details for invoices. Until they are filled in, invoices are marked as provisional.
- **Offres et prix**: check every price. The three subscriptions come from the brief. The credits per plan (50, 200, 600), what each plan includes and the prices of separate services are proposals.
- Have the privacy page (`src/content/site`) reviewed by a lawyer, including Moroccan law 09-08.
- Replace the fictional testimonials with real ones when you have them (`src/content/site`).

## Good to know

- **Payments** are confirmed by hand: the client asks for a plan, the team receives the transfer or cash and confirms it, and the credits are added.
- **AI**: one credit per text, given back if the service fails, and at most 8 requests a minute per client. The default model requires 30-day data retention by the provider. Set a spending limit in the Claude Console.
- **Advertising**: the platform prepares plans and estimates. It does not launch campaigns.
- **Request limits** for sign-in and contact are held in the memory of each server. With several servers, move them to a shared store (`src/lib/rate-limit.ts`).
- **Backups**: check that daily backups are on in your Supabase plan. Files in storage are not part of database backups.
- **A public demo**: set `DEMO_MODE=true` and no Supabase value. Its data is lost whenever the host resets the disk. `render.yaml` does this on Render's free plan: open https://render.com/deploy?repo=https://github.com/aitelbassahamza-maker/HAMZA-aitelbassa and approve. Anyone with the address can enter the sample accounts, administrator included, so put no real client data in it.
