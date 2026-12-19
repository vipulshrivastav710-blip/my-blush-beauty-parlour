# MY BLUSH BEAUTY PARLOUR — Cloudflare Workers, D1 & R2 Setup Guide

This project runs as a full-stack **Next.js 16 + Cloudflare Workers** application using `@opennextjs/cloudflare`, **Cloudflare D1** (SQLite database), **Cloudflare R2** (public & private media storage), and **Cloudflare Cron Triggers**.

All 21 public SEO pages, `sitemap.xml`, `robots.txt`, images, animations, branding, and the public WhatsApp enquiry flow are preserved inside the same Next.js app alongside the 17 authenticated `/admin/*` business management routes.

---

## 1. Prerequisites

- Node.js 20+
- Cloudflare account + Wrangler CLI (`npx wrangler --version`)

Authenticate Wrangler:

```bash
npx wrangler login
```

---

## 2. Create Cloudflare D1 Database & Apply Migrations

```bash
npx wrangler d1 create myblush-db
```

Copy the returned `database_id` into `wrangler.jsonc` under `d1_databases[0].database_id`.

Apply all three migrations locally first, then to remote production D1:

```bash
# Local D1 (for wrangler dev preview)
npx wrangler d1 execute myblush-db --local --file=./cloudflare/migrations/0001_initial_schema.sql
npx wrangler d1 execute myblush-db --local --file=./cloudflare/migrations/0002_seed_defaults.sql
npx wrangler d1 execute myblush-db --local --file=./cloudflare/migrations/0003_workers_platform_features.sql

# Remote Production D1
npx wrangler d1 execute myblush-db --remote --file=./cloudflare/migrations/0001_initial_schema.sql
npx wrangler d1 execute myblush-db --remote --file=./cloudflare/migrations/0002_seed_defaults.sql
npx wrangler d1 execute myblush-db --remote --file=./cloudflare/migrations/0003_workers_platform_features.sql
```

---

## 3. Create Cloudflare R2 Bucket

```bash
npx wrangler r2 bucket create myblush-media
```

`wrangler.jsonc` binds this bucket as `MEDIA_BUCKET`. Public assets (`public/*`) serve via `/api/public/media/:key`, while private bridal trial / client assets (`private/*`) require an authenticated admin session at `/api/admin/media/file/:key`.

---

## 4. Configure Admin Secrets & Environment Variables

Set these Cloudflare Workers secrets (never commit them to Git):

1. `ADMIN_EMAIL` — Owner email for `/admin/login` (e.g. `vandana@myblush.in`)
2. `ADMIN_NAME` — Display name (e.g. `Vandana Raghuvanshi`)
3. `ADMIN_PASSWORD_HASH` — PBKDF2-SHA256 hash formatted as `pbkdf2_sha256$100000$<hex_salt>$<hex_hash>`
4. `SESSION_SECRET` — Random 64-char hex secret for signing `HttpOnly` session cookies

Generate `ADMIN_PASSWORD_HASH` and `SESSION_SECRET` locally with Node.js:

```bash
node -e "const c=require('crypto');const s=c.randomBytes(16).toString('hex');const h=c.pbkdf2Sync('YOUR_STRONG_PASSWORD',Buffer.from(s,'hex'),100000,32,'sha256').toString('hex');console.log('ADMIN_PASSWORD_HASH=pbkdf2_sha256$100000$'+s+'$'+h);console.log('SESSION_SECRET='+c.randomBytes(32).toString('hex'));"
```

Push secrets to Cloudflare Workers:

```bash
npx wrangler secret put ADMIN_EMAIL
npx wrangler secret put ADMIN_NAME
npx wrangler secret put ADMIN_PASSWORD_HASH
npx wrangler secret put SESSION_SECRET
```

For local `npx wrangler dev`, put the same values in `.dev.vars` (git-ignored by `.env*` / local dev patterns — never commit `.dev.vars`).

---

## 5. Build, Preview & Deploy to Cloudflare Workers

```bash
# Run automated backend & business logic tests (node:sqlite + Worker API router + Cron)
npm test

# Run ESLint
npm run lint

# Build Next.js + OpenNext Cloudflare Worker bundle (.open-next/worker.js + .open-next/assets)
npm run build:cf

# Local Workers preview with D1, R2 & Cron
npm run preview:cf

# Deploy to Cloudflare Workers production
npm run deploy:cf
```

---

## 6. Daily Cron Trigger

`wrangler.jsonc` configures `triggers.crons: ["0 3 * * *"]`. Every day at `03:00 UTC`, `worker.ts` invokes `runScheduledMaintenance`:
- Prunes expired `login_attempts` rows older than 24 hours from D1.
- Counts tomorrow's active appointments and overdue lead follow-ups.
- Logs the run to D1 `cron_runs` (visible in `/admin/settings`) and saves an audit JSON snapshot in R2 (`cron-logs/YYYY-MM-DD.json`).
