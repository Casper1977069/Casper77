# Kwik n Klean

Booking, payment and review site for Kwik n Klean — house cleaning, business/office
cleaning, move in/move out and post construction clean up.

- **Instant quote** — pick a service, size, frequency and extras and the price updates live.
- **Online payment** — bookings hand off to Stripe Checkout; the webhook marks them paid.
- **Reviews** — customers rate 1–5 stars and the average shows on the home page.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Prisma (SQLite) · Stripe · Vitest

## Local setup

```bash
npm install
cp .env.example .env
npm run db:push   # create the SQLite database
npm run db:seed   # optional starter reviews
npm run dev       # http://localhost:3000
```

Payments are optional locally: with `STRIPE_SECRET_KEY` empty, bookings are saved and the
confirmation page explains that payment will be arranged directly.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Prisma connection string (`file:./dev.db` for local SQLite) |
| `NEXT_PUBLIC_SITE_URL` | Base URL used for Stripe success/cancel redirects |
| `STRIPE_SECRET_KEY` | Stripe secret key; leave empty to disable online payment |
| `STRIPE_WEBHOOK_SECRET` | Signing secret for `POST /api/stripe/webhook` |

Test Stripe locally with `stripe listen --forward-to localhost:3000/api/stripe/webhook`.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` / `npm start` | Production build and server |
| `npm test` / `npm run test:coverage` | Unit tests (Vitest) |
| `npm run lint` / `npm run typecheck` | ESLint and TypeScript checks |
| `npm run db:push` / `npm run db:seed` | Sync the schema, load sample reviews |

## Pricing rules

`src/lib/pricing.ts` is the single source of truth: a per-service base rate plus a
per-square-foot rate, then per-bedroom and per-bathroom charges, then add-ons, and finally
a recurring-visit discount (weekly 15%, biweekly 10%, monthly 5%). Amounts stay in whole
cents so they can be sent straight to Stripe.

## Deploying

SQLite is fine for a single server, but on a serverless host (e.g. Vercel) switch the
`datasource` provider in `prisma/schema.prisma` to `postgresql`, point `DATABASE_URL` at a
hosted Postgres database, and run `npx prisma migrate deploy`.
