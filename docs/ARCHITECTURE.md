# How the platform is built

Next.js (App Router), React, TypeScript, Tailwind, Supabase. Pages read data on the server. Changes go through server actions. The browser never talks to Supabase or to the AI service.

```
src/app/[locale]/(site)     public website
src/app/[locale]/(auth)     sign in, sign up, password
src/app/[locale]/app        client space
src/app/[locale]/admin      administration
src/app/api                 AI, private files, PDF, CSV export
src/components              ui (basic parts), site, dash
src/content                 all texts in three languages, courses, audit questions, photos
src/lib/actions             every change, grouped by who may make it
src/lib/{auth,db,storage,ai}  one interface each, with a Supabase or Claude version and a demo version
src/lib/pdf                 PDF documents
supabase/migrations         the database, the same file for Supabase and for the demo
tests                       rules, database access, browser journeys
```

## Protection, in layers

1. `src/proxy.ts` and the layouts send visitors without an account to sign-in.
2. `clientAction` and `adminAction` (`src/lib/actions/run.ts`) check the role, then validate every field.
3. Database row rules let a client reach only their own rows, even if a page has a mistake. Roles, credits and payments cannot be changed by clients.
4. Uploads are read, resized and written again as clean images, stored privately and served after an ownership check.
5. Secrets stay on the server, session cookies cannot be read by scripts, and a content security policy limits what pages can load.

## Adding things

| To add | Do this |
| --- | --- |
| An AI writing tool | One entry in `src/lib/ai/tools.ts`, its labels in `src/content/app`, a demo text in `src/lib/ai/demo.ts` |
| Another AI service | A file next to `src/lib/ai/anthropic.ts` with the interface in `types.ts`, chosen in `index.ts` |
| A payment service | Start the payment from the plan request in `src/lib/actions/client.ts`. In a new `src/app/api/payments/<name>/route.ts`, verify the signature of the service's notification, then call `mark_payment_paid`, the database function that the manual confirmation already uses (`src/lib/actions/admin.ts`) |
| WhatsApp Business or social networks | A folder in `src/lib` for the connection and a route in `src/app/api` for notifications. Keep access tokens in a table that only the server can read |
| Marketplace, tourism bookings | New tables with row rules in `supabase/migrations/0002_*.sql`, then new folders under `app`, `admin` and `(site)` |
| A language | `src/lib/i18n/config.ts` and the texts in `src/content`. A test checks that no text is missing |

Never edit a migration that has already been applied. Add a new one.
