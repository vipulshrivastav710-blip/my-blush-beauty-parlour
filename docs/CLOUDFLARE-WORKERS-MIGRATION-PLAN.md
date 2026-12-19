# Migration & Rollback Plan: Static Export → Cloudflare Workers (OpenNext)

## 1. Existing Codebase & Static Export Audit
- **Framework & Runtime:** Next.js `16.5.3`, React `19.3.1`, Tailwind CSS `4.3.3` (`@tailwindcss/postcss` + `@tailwindcss/turbopack`).
- **Public Routes (21 pages + metadata):** `/`, `/about`, `/services`, `/portfolio`, `/packages`, `/service-areas`, `/contact`, `/privacy-policy`, 9 service pages (`/bridal-makeup` ... `/hair-styling`), 5 local SEO city pages (`/makeup-artist-nagda` ... `/makeup-artist-ratlam`), `/robots.txt`, `/sitemap.xml`.
- **Current `next.config.ts`:** Sets `output: "export"`, `images: { unoptimized: true }`, and `turbopack.rules["*.css"]`.
- **Windows Host Constraint Observed:** Windows Application Control blocks unsigned native `.node` binaries (`next-swc.win32-x64-msvc.node`, `rollup.win32-x64-msvc.node`). Next.js builds cleanly using `--webpack` + `@next/swc-wasm-nodejs` in `node_modules/next/wasm/`.

## 2. Dependency Compatibility Check for Cloudflare Workers
| Package | Compatibility | Notes |
| --- | --- | --- |
| `next@16.5.3` + `react@19.3.1` | Compatible | Supported by `@opennextjs/cloudflare` with `nodejs_compat` flag in `wrangler.jsonc`. |
| `lucide-react@^1.94.0` | Compatible | Pure React SVG components (no Node fs/native deps). |
| `jspdf@^4.2.1` | Compatible | Runs strictly client-side (`"use client"`) for PDF download. |
| `tailwindcss@4.3.3` + `@tailwindcss/postcss` | Compatible | Compiled at build time into static CSS assets served from `.open-next/assets`. |
| `@supabase/supabase-js` | Removed | Not needed once migrated to Cloudflare D1 + R2. |
| `vitest` | Unused / Replaced | Replaced with Node 24 native `node:test` + `node:sqlite` (zero blocked `.node` binaries). |

## 3. Target Architecture (Cloudflare Workers + OpenNext)
1. **Configuration:**
   - Remove `output: "export"` from `next.config.ts` (keep `images: { unoptimized: true }` for free-tier Worker compatibility, add `initOpenNextCloudflareForDev()`).
   - Add `open-next.config.ts` (`defineCloudflareConfig()`).
   - Replace `wrangler.toml` (Pages) with `wrangler.jsonc` (`main: "worker.ts"`, `nodejs_compat`, `ASSETS` binding to `.open-next/assets`, `DB` D1 binding, `MEDIA_BUCKET` R2 binding, `triggers.crons`).
   - Add `worker.ts` wrapping `.open-next/worker.js` `fetch` + `scheduled` Cron Trigger handler.
2. **Backend API (`src/app/api/**`):**
   - Replace Cloudflare Pages `functions/api/[[route]].ts` with native Next.js App Router Route Handlers (`src/app/api/.../route.ts`) reading Cloudflare bindings via `getCloudflareContext({ async: true })`.
   - Enforce PBKDF2-SHA256 password hashing, HMAC-SHA256 `HttpOnly` session cookies, double-submit CSRF token validation (`mb_csrf` + `X-CSRF-Token`), and D1-backed login rate limiting.
3. **Database (Cloudflare D1) & Media (Cloudflare R2):**
   - Expand `cloudflare/migrations/` for packages, local SEO city metadata, business settings, login rate-limit attempts, cron execution logs, and private/public R2 media access.
4. **Public Website Preservation:**
   - Keep all 21 public pages, static SEO metadata (`sitemap.xml`, `robots.txt`, JSON-LD, Open Graph), animations, images, and WhatsApp enquiry workflow intact; hydrate published services/packages/SEO/gallery/testimonials cleanly.

## 4. Rollback Plan
1. Keep git tag / commit before removing `output: "export"`.
2. To roll back to Cloudflare Pages static export:
   - Restore `output: "export"` in `next.config.ts`.
   - Restore `wrangler.toml` (`pages_build_output_dir = "out"`) and `functions/api/[[route]].ts`.
   - Run `npm run build` to regenerate `/out` and deploy via `wrangler pages deploy out`.
3. D1 database tables are additive and backward-compatible (`0001_initial_schema.sql` + `0002` + `0003`), so no destructive schema drops are performed during migration.
