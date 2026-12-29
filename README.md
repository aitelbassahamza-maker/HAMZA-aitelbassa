# Coop Digital Boost

*Votre transition digitale, simplement.*

A platform for Moroccan cooperatives, artisans and small merchants: public website, client space and administration, in French, Arabic (right to left) and English.

## See it in two minutes

You need [Node.js](https://nodejs.org) 22 or later.

```bash
npm install
npm run demo
```

Open http://localhost:3000. On the sign-in page, two buttons open the sample accounts:

| Account | E-mail | Password |
| --- | --- | --- |
| Client | client@demo.test | demo-client |
| Administrator | admin@demo.test | demo-admin |

The demo keeps its data in the `.data` folder. Delete that folder to start again. In the demo, texts from the Studio are prepared examples and are labelled as such, and no e-mail is sent.

## Go live

Follow [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md). To extend the platform, read [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Commands

| Command | Purpose |
| --- | --- |
| `npm run demo` | Demo on this computer |
| `npm run dev` | Development, with the settings in `.env.local` |
| `npm run build`, `npm start` | Production version |
| `npm run typecheck`, `npm run lint`, `npm test` | Checks, including access rules and credits on a real database engine |
| `npm run test:e2e` | Main journeys in a browser, after `npm run build` (first time: `npx playwright install chromium`) |
| `npm run db:migrate` | Create or update the Supabase database |
| `npm run make-admin -- person@example.com` | Give the administrator role to an account |

The logo files are in `public/brand` (`-light` is for dark areas) and `src/assets/logo` (PDF). Photo credits are listed on the site at `/fr/credits`. The Readex Pro font is under the SIL Open Font License (`src/assets/fonts/OFL.txt`).
