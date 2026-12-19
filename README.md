# MY BLUSH BEAUTY PARLOUR

A full-stack business management platform for **MY BLUSH BEAUTY PARLOUR**, operated by **Vandana Raghuvanshi**.

The project combines a public marketing website, local SEO pages, booking enquiry forms, and an authenticated administration panel for customers, leads, bookings, quotations, invoices, finance, marketing, reviews, portfolio content, settings, and daily operations.

- Public website: https://myblush.pages.dev
- Cloudflare Worker: https://my-blush-beauty-parlour.vipulshrivastav710.workers.dev/
- Repository: https://github.com/vipulshrivastav710-blip/my-blush-beauty-parlour

---

## Technology Stack

| Area | Technology |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Runtime | Cloudflare Workers |
| Framework adapter | OpenNext Cloudflare |
| Database | Cloudflare D1, SQLite |
| Optional media storage | Cloudflare R2 |
| Scheduled jobs | Cloudflare Cron Triggers |
| Authentication | PBKDF2-SHA256 password verification, signed HttpOnly sessions, CSRF protection |
| Deployment | Wrangler 4 |

---

## Features

### Public Website

- Bridal, HD, airbrush, party, haldi, and mehendi makeup pages
- Hair styling and reception makeup services
- Dedicated makeup-artist location pages for Nagda, Khachrod, Ujjain, Indore, and Ratlam
- Packages and portfolio galleries
- Customer testimonials
- About, contact, privacy, sitemap, and robots pages
- WhatsApp enquiry and booking handoff
- Responsive navigation and mobile layout
- SEO metadata, canonical URLs, structured business data, and city-specific content

### Admin Platform

The admin interface is available at `/admin/login`.

- Dashboard overview and analytics
- Customer CRM
- Lead management and lead-to-customer conversion
- Booking management and scheduling
- Prevented overlapping bookings within the configured 90-minute window
- Service and package management
- Quotations and invoices
- Payment and expense tracking
- Campaign and content-calendar management
- WhatsApp templates
- Reviews and testimonials
- Portfolio management
- Local SEO page management
- Business settings
- Login attempt tracking
- Scheduled maintenance status

---

## Project Structure

```text
.
├── cloudflare/
│   └── migrations/
│       ├── 0001_initial_schema.sql
│       ├── 0002_seed_defaults.sql
│       └── 0003_workers_platform_features.sql
├── docs/
│   ├── CLOUDFLARE-D1-SETUP.md
│   ├── CLOUDFLARE-WORKERS-MIGRATION-PLAN.md
│   ├── DEPLOYMENT-AND-OWNER-GUIDE.md
│   └── other owner and SEO guides
├── public/
│   ├── brand/
│   └── images/
├── scripts/
├── src/
│   ├── app/
│   ├── components/
│   ├── config/
│   ├── lib/
│   └── __tests__/
├── open-next.config.ts
├── package.json
├── worker.ts
└── wrangler.jsonc
```

Important source areas:

- `src/config/business.ts` — business content and public website configuration
- `src/app/` — Next.js pages and API route entry point
- `src/components/` — public and admin React components
- `src/lib/cloudflare/apiRouter.ts` — Worker API routing
- `src/lib/cloudflare/security.ts` — authentication and session security
- `src/lib/cloudflare/cron.ts` — scheduled maintenance
- `worker.ts` — OpenNext Worker and Cron Trigger entry point
- `cloudflare/migrations/` — ordered D1 database migrations

---

## Requirements

- Node.js 20 or newer
- npm
- A Cloudflare account
- Wrangler authentication
- Cloudflare D1
- Optional: Cloudflare R2

Check installed versions:

```bash
node --version
npm --version
npx wrangler --version
```

---

## Local Setup

Clone the repository:

```bash
git clone https://github.com/vipulshrivastav710-blip/my-blush-beauty-parlour.git
cd my-blush-beauty-parlour
npm install
```

Start the Next.js development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

Start the Cloudflare Workers preview:

```bash
npm run preview:cf
```

Do not commit `.env`, `.env.production`, `.dev.vars`, credentials, private keys, or Worker secrets.

---

## Cloudflare Configuration

The active Wrangler configuration is in `wrangler.jsonc`.

Current Worker name:

```text
my-blush-beauty-parlour
```

Current workers.dev URL:

```text
https://my-blush-beauty-parlour.vipulshrivastav710.workers.dev/
```

### D1 Database

- Database name: `myblush-db`
- Binding: `DB`
- Region: Western Europe
- Database ID: `766ed768-bc1c-43fa-b1e5-0d2119a6776c`

The database migrations create and seed:

- Customers and leads
- Services and packages
- Bookings and quotations
- Payments and expenses
- Campaigns and content calendars
- Offers and WhatsApp templates
- Testimonials and portfolio items
- Local SEO pages
- Business settings
- Login rate-limit records
- Cron execution records
- Media metadata

### R2 Media Storage

R2 was intentionally left unbound because it has not been enabled on the Cloudflare account.

The application can run without R2. Media API requests return an unavailable/error response, and optional cron media snapshots are skipped. R2 can be added later by:

1. Enabling R2 in the Cloudflare dashboard
2. Creating `myblush-media`
3. Adding this binding to `wrangler.jsonc`:

```jsonc
"r2_buckets": [
  {
    "binding": "MEDIA_BUCKET",
    "bucket_name": "myblush-media"
  }
]
```

Do not enable billing or a paid plan unless the owner explicitly authorizes it.

---

## Wrangler Authentication

Authenticate a Cloudflare account:

```bash
npx wrangler login
```

Verify the current account:

```bash
npx wrangler whoami
```

The Cloudflare account used for this deployment is account ID `1fd42b73df92ec9a6e1dfe81d19ca941`.

---

## D1 Migrations

List migrations for the configured database:

```bash
npx wrangler d1 migrations list myblush-db --remote
```

Apply pending migrations safely:

```bash
npx wrangler d1 migrations apply myblush-db --remote
```

The migrations are sequential and include:

| Migration | Purpose |
|---|---|
| `0001_initial_schema.sql` | Core CRM, bookings, finance, marketing, review, and catalog tables |
| `0002_seed_defaults.sql` | Idempotent service catalog and WhatsApp template defaults |
| `0003_workers_platform_features.sql` | Packages, SEO pages, settings, rate limits, cron logs, and media metadata |

Do not run migrations against a database until its name and ID have been verified. The migrations are intended to be applied only once.

---

## Environment Variables

Public, non-secret values belong in `wrangler.jsonc` under `vars`.

Current public variables:

- `NEXT_PUBLIC_SITE_URL`
- `ADMIN_NAME`

Sensitive values must be Cloudflare Worker secrets:

- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `SESSION_SECRET`

For the preferred PBKDF2 password-hash configuration, `ADMIN_PASSWORD_HASH` can replace `ADMIN_PASSWORD`.

Configure secrets:

```bash
npx wrangler secret put ADMIN_EMAIL --name my-blush-beauty-parlour
npx wrangler secret put ADMIN_PASSWORD --name my-blush-beauty-parlour
npx wrangler secret put SESSION_SECRET --name my-blush-beauty-parlour
```

To generate a PBKDF2-SHA256 password hash:

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const h=c.pbkdf2Sync('YOUR_STRONG_PASSWORD',Buffer.from(s,'hex'),100000,32,'sha256').toString('hex');console.log('pbkdf2_sha256$100000$'+s+'$'+h)"
```

Never put a real password or generated secret in source control or in this README.

---

## Commands

### Development

```bash
npm run dev
npm run preview:cf
```

### Quality Checks

```bash
npm run lint
npm test
```

### Production Build

```bash
npm run build
npm run build:cf
```

The build:

1. Runs Next.js production compilation
2. Generates static assets
3. Builds the OpenNext Cloudflare server bundle
4. Produces `.open-next/worker.js` and `.open-next/assets`

### Wrangler Dry Run

```bash
npx wrangler deploy --dry-run --outdir .wrangler/dry-run
```

### Deployment

Deploy only after lint, tests, build, migrations, secret configuration, and dry-run verification succeed:

```bash
npx wrangler deploy
```

Deploy through the package script:

```bash
npm run deploy:cf
```

---

## Cron Trigger

The Worker runs a scheduled maintenance job daily at `03:00 UTC`:

```text
0 3 * * *
```

Maintenance:

- Prunes expired login rate-limit records from D1
- Counts tomorrow's active appointments
- Counts due lead follow-ups
- Writes an execution summary to `cron_runs`
- Writes an optional R2 audit snapshot when `MEDIA_BUCKET` exists

---

## API Overview

Public endpoints include:

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/auth/status` | GET | Reports admin authentication configuration/status |
| `/api/auth/login` | POST | Authenticates the owner |
| `/api/auth/logout` | POST | Ends the admin session |
| `/api/public/leads` | POST | Captures website enquiries |
| `/api/public/services` | GET | Returns the public services catalog |
| `/api/public/packages` | GET | Returns public packages |
| `/api/public/testimonials` | GET | Returns approved testimonials |
| `/api/public/portfolio` | GET | Returns published portfolio items |

Admin APIs are served under `/api/admin/*` and require an authenticated owner session.

---

## Security

- Secrets are stored in Cloudflare Worker secret storage, not in Git
- `.env*` files are excluded except for placeholder-safe `.env.example`
- Generated dependencies and build output are excluded
- Admin passwords are never stored in plain text
- Sessions use signed, HttpOnly cookies
- Login attempts are rate-limited and persisted in D1
- CSRF protection is applied to authenticated state-changing requests
- Private R2 paths require an authenticated admin session
- No credentials or secret values are logged by this project

Before sharing logs or diagnostics, redact:

- Cloudflare API tokens
- Worker secrets
- Session cookies
- Passwords
- Production database contents

---

## Deployment History

The existing Cloudflare Pages website remains unchanged:

```text
https://myblush.pages.dev
```

The free-plan Worker deployment is available at:

```text
https://my-blush-beauty-parlour.vipulshrivastav710.workers.dev/
```

The workers.dev URL may be used for testing. Do not connect it to a custom domain or change DNS unless explicitly authorized.

---

## Troubleshooting

### `A request to the Cloudflare API ... failed` for R2

R2 is not enabled for the account. Enable R2 in the dashboard or continue without the optional `MEDIA_BUCKET` binding.

### Admin login is not configured

Verify all required secrets:

```bash
npx wrangler secret list --name my-blush-beauty-parlour
```

Only secret names are returned. Values are never displayed.

### D1 returns missing-table errors

Confirm the database name and ID in `wrangler.jsonc`, then list and apply migrations:

```bash
npx wrangler d1 migrations list myblush-db --remote
npx wrangler d1 migrations apply myblush-db --remote
```

### Build works locally but fails in Cloudflare

Run a dry-run and inspect bindings:

```bash
npx wrangler deploy --dry-run --outdir .wrangler/dry-run
```

### Media upload is unavailable

This is expected while R2 is disabled. Public and private media features remain non-operational until R2 is enabled and `MEDIA_BUCKET` is bound.

---

## Maintenance

### Updating Public Content

Business details, services, packages, gallery items, reviews, and contact links are primarily maintained in:

```text
src/config/business.ts
```

After editing:

```bash
npm run lint
npm test
npm run build:cf
npx wrangler deploy
```

### Updating Database Schema

Create a new numbered migration under `cloudflare/migrations/`, then apply it with Wrangler. Never edit a migration that has already run against production data.

### Updating the Worker

Change `wrangler.jsonc` or `worker.ts`, run the full quality and build process, then deploy only after reviewing the dry-run output.

---

## Free-Plan Notes

- D1 and Workers are compatible with the Cloudflare free plan
- One daily Cron Trigger is configured
- R2 is currently unavailable until R2 is enabled
- No paid plan, billing method, custom domain, or DNS change is required for workers.dev deployment
- Large route work or frequent database operations may be affected by Cloudflare free-plan runtime limits

---

## License

This repository contains the proprietary website and business management platform for MY BLUSH BEAUTY PARLOUR. Copyright remains with the owner unless a separate license is added.
