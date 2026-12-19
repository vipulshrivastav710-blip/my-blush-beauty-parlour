import { describe, it } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import type {
  CloudflareEnv,
  D1Database,
  D1PreparedStatement,
  R2Bucket,
} from "@/lib/cloudflare/env";
import { handleWorkerApiRequest } from "@/lib/cloudflare/apiRouter";
import { runScheduledMaintenance } from "@/lib/cloudflare/cron";
import {
  buildCsvString,
  buildCustomerWhatsAppUrl,
  computeBookingPaidAndRemaining,
  computeMonthlyFinancialSummary,
  fillWhatsAppTemplate,
  getCurrentMonthPrefix,
} from "@/lib/admin/utils";
import { buildWhatsAppUrl, formatBookingWhatsAppMessage } from "@/lib/whatsapp";

const localRequire = createRequire(__filename);
const { DatabaseSync } = localRequire("node:sqlite") as {
  DatabaseSync: new (path: string) => {
    exec: (sql: string) => void;
    prepare: (sql: string) => {
      run: (...args: unknown[]) => { changes?: number; lastInsertRowid?: number };
      get: (...args: unknown[]) => Record<string, unknown> | undefined;
      all: (...args: unknown[]) => Record<string, unknown>[];
    };
  };
};

function createD1TestEnv(): CloudflareEnv {
  const sqlite = new DatabaseSync(":memory:");
  for (const file of [
    "cloudflare/migrations/0001_initial_schema.sql",
    "cloudflare/migrations/0002_seed_defaults.sql",
    "cloudflare/migrations/0003_workers_platform_features.sql",
  ]) {
    sqlite.exec(fs.readFileSync(path.resolve(process.cwd(), file), "utf8"));
  }

  const db: D1Database = {
    prepare(query: string): D1PreparedStatement {
      let bound: unknown[] = [];
      const stmt: D1PreparedStatement = {
        bind(...values: unknown[]) {
          bound = values;
          return stmt;
        },
        async first<T = Record<string, unknown>>() {
          const row = sqlite.prepare(query).get(...bound);
          return (row as T | undefined) ?? null;
        },
        async run() {
          const res = sqlite.prepare(query).run(...bound);
          return {
            success: true,
            meta: {
              changes: Number(res.changes || 0),
              last_row_id: Number(res.lastInsertRowid || 0),
            },
          };
        },
        async all<T = Record<string, unknown>>() {
          const rows = sqlite.prepare(query).all(...bound);
          return { success: true, results: rows as T[] };
        },
      };
      return stmt;
    },
  };

  const r2Store = new Map<string, { body: Uint8Array; contentType: string }>();
  const bucket: R2Bucket = {
    async put(key, value, options) {
      const bytes =
        value instanceof ArrayBuffer
          ? new Uint8Array(value)
          : value instanceof Uint8Array
          ? value
          : new TextEncoder().encode(String(value));
      r2Store.set(key, {
        body: bytes,
        contentType: options?.httpMetadata?.contentType || "image/jpeg",
      });
    },
    async get(key) {
      const entry = r2Store.get(key);
      if (!entry) return null;
      return {
        body: entry.body,
        httpMetadata: { contentType: entry.contentType },
      };
    },
    async delete(key) {
      r2Store.delete(key);
    },
  };

  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync("BlushAdmin#2026", Buffer.from(salt, "hex"), 100000, 32, "sha256")
    .toString("hex");

  return {
    DB: db,
    MEDIA_BUCKET: bucket,
    ADMIN_EMAIL: "vandana@myblush.pages.dev",
    ADMIN_NAME: "Vandana Raghuvanshi",
    ADMIN_PASSWORD_HASH: `pbkdf2_sha256$100000$${salt}$${hash}`,
    SESSION_SECRET: crypto.randomBytes(32).toString("hex"),
  };
}

interface AuthSession {
  cookieHeader: string;
  csrfToken: string;
  setCookieList: string[];
}

function parseSetCookies(res: Response): string[] {
  const hdrs = res.headers as Headers & { getSetCookie?: () => string[] };
  if (typeof hdrs.getSetCookie === "function") {
    return hdrs.getSetCookie();
  }
  const single = res.headers.get("set-cookie");
  return single ? [single] : [];
}

async function loginAdmin(env: CloudflareEnv): Promise<AuthSession> {
  const loginRes = await apiCall(env, "POST", "/api/auth/login", {
    email: "vandana@myblush.pages.dev",
    password: "BlushAdmin#2026",
  });
  assert.equal(loginRes.status, 200);
  const setCookieList = parseSetCookies(loginRes);
  const pairs = setCookieList.map((c) => c.split(";")[0]);
  const csrfPair = pairs.find((p) => p.startsWith("mb_csrf=")) || "";
  const csrfToken = decodeURIComponent(csrfPair.slice("mb_csrf=".length));
  return {
    cookieHeader: pairs.join("; "),
    csrfToken,
    setCookieList,
  };
}

async function apiCall(
  env: CloudflareEnv,
  method: string,
  pathStr: string,
  body?: unknown,
  auth?: { cookieHeader?: string; csrfToken?: string; ip?: string; origin?: string }
) {
  const headers: Record<string, string> = {
    Origin: auth?.origin || "https://myblush.pages.dev",
  };
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (auth?.cookieHeader) {
    headers["cookie"] = auth.cookieHeader;
  }
  if (auth?.csrfToken) {
    headers["x-csrf-token"] = auth.csrfToken;
  }
  if (auth?.ip) {
    headers["cf-connecting-ip"] = auth.ip;
  }
  const req = new Request(`https://myblush.pages.dev${pathStr}`, {
    method,
    headers,
    body:
      body === undefined
        ? undefined
        : body instanceof FormData
        ? body
        : JSON.stringify(body),
  });
  return handleWorkerApiRequest(req, env);
}

describe("MY BLUSH BEAUTY PARLOUR — Cloudflare Workers, D1, R2 & Cron Platform", () => {
  it("preserves existing public WhatsApp enquiry formatting", () => {
    const msg = formatBookingWhatsAppMessage({
      customerName: "Priya Sharma",
      contactNumber: "9876543210",
      serviceRequired: "Bridal Makeup",
      eventDate: "2026-12-28",
      city: "Nagda",
      venue: "Royal Garden",
      numberOfPeople: "2",
      additionalRequirements: "HD finish with floral bun",
    });

    assert.ok(msg.includes("Vandana Raghuvanshi"));
    assert.ok(msg.includes("MY BLUSH BEAUTY PARLOUR"));
    assert.ok(msg.includes("Royal Garden"));
    assert.equal(
      buildWhatsAppUrl(msg).startsWith("https://wa.me/919179331169?text="),
      true
    );
  });

  it("enforces PBKDF2 auth, HttpOnly sessions, CSRF protection, and persistent rate limiting", async () => {
    const env = createD1TestEnv();

    // Unauthenticated admin request fails with 401
    const unauth = await apiCall(env, "GET", "/api/admin/customers");
    assert.equal(unauth.status, 401);

    // 5 failed login attempts trigger D1 429 lockout
    for (let i = 0; i < 4; i += 1) {
      const failRes = await apiCall(
        env,
        "POST",
        "/api/auth/login",
        { email: "vandana@myblush.pages.dev", password: "wrong" },
        { ip: "203.0.113.10" }
      );
      assert.equal(failRes.status, 401);
    }
    const lockoutRes = await apiCall(
      env,
      "POST",
      "/api/auth/login",
      { email: "vandana@myblush.pages.dev", password: "wrong" },
      { ip: "203.0.113.10" }
    );
    assert.equal(lockoutRes.status, 429);

    // Valid login on clean IP sets HttpOnly session + CSRF cookies
    const session = await loginAdmin(env);
    const sessionCookie = session.setCookieList.find((c) => c.includes("mb_admin_session=")) || "";
    assert.ok(sessionCookie.includes("HttpOnly"));
    assert.ok(session.csrfToken.length >= 16);

    const statusRes = await apiCall(env, "GET", "/api/auth/status", undefined, session);
    const statusJson = (await statusRes.json()) as {
      authenticated: boolean;
      admin: { full_name: string };
    };
    assert.equal(statusJson.authenticated, true);
    assert.equal(statusJson.admin.full_name, "Vandana Raghuvanshi");

    // Admin mutation without X-CSRF-Token must fail with 403
    const noCsrfRes = await apiCall(
      env,
      "POST",
      "/api/admin/customers",
      { name: "CSRF Test", phone: "9999999999", city: "Nagda" },
      { cookieHeader: session.cookieHeader }
    );
    assert.equal(noCsrfRes.status, 403);

    // Admin mutation with mismatched Origin must fail with 403
    const badOriginRes = await apiCall(
      env,
      "POST",
      "/api/admin/customers",
      { name: "Origin Test", phone: "9999999999", city: "Nagda" },
      { ...session, origin: "https://evil.example.com" }
    );
    assert.equal(badOriginRes.status, 403);

    // Logout clears session cookie
    const logoutRes = await apiCall(env, "POST", "/api/auth/logout", undefined, session);
    assert.equal(logoutRes.status, 200);
    const logoutSetCookies = parseSetCookies(logoutRes).join(";");
    assert.ok(logoutSetCookies.includes("Max-Age=0"));
  });

  it("captures public website enquiries and converts leads to CRM customers", async () => {
    const env = createD1TestEnv();

    const pubRes = await apiCall(env, "POST", "/api/public/leads", {
      customer_name: "Ananya Verma",
      contact_number: "9826011223",
      email: "ananya@example.com",
      city: "Ujjain",
      requested_service: "Bridal Makeup",
      event_date: "2026-12-29",
      message: "Venue: Hotel Imperial",
      source: "website:/contact",
    });
    assert.equal(pubRes.status, 201);
    const pubJson = (await pubRes.json()) as { lead: { id: string; status: string } };
    assert.equal(pubJson.lead.status, "NEW");

    const session = await loginAdmin(env);

    const patchRes = await apiCall(
      env,
      "PATCH",
      `/api/admin/leads/${pubJson.lead.id}`,
      { status: "INTERESTED", follow_up_date: "2026-12-01" },
      session
    );
    assert.equal(patchRes.status, 200);

    const convRes = await apiCall(
      env,
      "POST",
      `/api/admin/leads/${pubJson.lead.id}/convert`,
      undefined,
      session
    );
    assert.equal(convRes.status, 200);
    const convJson = (await convRes.json()) as { item: { id: string; name: string; city: string } };
    assert.equal(convJson.item.name, "Ananya Verma");
    assert.equal(convJson.item.city, "Ujjain");
  });

  it("prevents double booking within 90 minutes and computes payment-backed balances & net profit", async () => {
    const env = createD1TestEnv();
    const session = await loginAdmin(env);

    const custRes = await apiCall(
      env,
      "POST",
      "/api/admin/customers",
      {
        name: "Meera Joshi",
        phone: "9111222333",
        email: "",
        city: "Ratlam",
        tags: ["Bridal"],
      },
      session
    );
    assert.equal(custRes.status, 201);
    const { item: customer } = (await custRes.json()) as { item: { id: string } };

    const b1Res = await apiCall(
      env,
      "POST",
      "/api/admin/bookings",
      {
        customer_id: customer.id,
        service_name: "Bridal Makeup",
        event_date: "2026-12-25",
        event_time: "10:00",
        event_location: "Shree Palace",
        city: "Ratlam",
        package_price: 18000,
        status: "CONFIRMED",
      },
      session
    );
    assert.equal(b1Res.status, 201);
    const { item: booking1 } = (await b1Res.json()) as {
      item: { id: string; advance_amount: number; remaining_amount: number };
    };
    assert.equal(booking1.advance_amount, 0);
    assert.equal(booking1.remaining_amount, 18000);

    // Overlapping booking within 90 mins returns 409 Conflict
    const conflictRes = await apiCall(
      env,
      "POST",
      "/api/admin/bookings",
      {
        customer_id: customer.id,
        service_name: "Engagement Makeup",
        event_date: "2026-12-25",
        event_time: "11:00",
        event_location: "Home",
        city: "Ratlam",
        package_price: 8000,
        status: "PENDING",
      },
      session
    );
    assert.equal(conflictRes.status, 409);

    const monthPrefix = getCurrentMonthPrefix();
    const payDate = `${monthPrefix}-15`;

    const payRes = await apiCall(
      env,
      "POST",
      "/api/admin/payments",
      {
        customer_id: customer.id,
        booking_id: booking1.id,
        amount: 5000,
        payment_method: "UPI",
        payment_type: "ADVANCE",
        payment_date: payDate,
        reference_note: "UPI-1234",
      },
      session
    );
    assert.equal(payRes.status, 201);

    const expRes = await apiCall(
      env,
      "POST",
      "/api/admin/expenses",
      {
        title: "HD Setting Spray",
        category: "COSMETICS",
        amount: 1500,
        payment_method: "UPI",
        expense_date: payDate,
        vendor: "Nykaa Pro",
      },
      session
    );
    assert.equal(expRes.status, 201);

    const ovRes = await apiCall(
      env,
      "GET",
      `/api/admin/overview?today=${monthPrefix}-01`,
      undefined,
      session
    );
    assert.equal(ovRes.status, 200);
    const { metrics } = (await ovRes.json()) as {
      metrics: {
        monthlyRevenue: number;
        monthlyExpenses: number;
        netBusinessIncome: number;
        pendingPayments: number;
      };
    };
    assert.equal(metrics.monthlyRevenue, 5000);
    assert.equal(metrics.monthlyExpenses, 1500);
    assert.equal(metrics.netBusinessIncome, 3500);
    assert.equal(metrics.pendingPayments, 13000);

    assert.deepEqual(
      computeBookingPaidAndRemaining(
        { id: booking1.id, package_price: 18000, status: "CONFIRMED" },
        [{ booking_id: booking1.id, amount: 5000 }]
      ),
      { paid: 5000, remaining: 13000 }
    );
    assert.equal(
      computeMonthlyFinancialSummary([], [], [], monthPrefix).monthlyNetProfit,
      0
    );
    assert.ok(buildCsvString(["Name", "Note"], [["Riya", "=SUM(A1)"]]).includes(`"'=SUM(A1)"`));
  });

  it("supports Packages, Local SEO (5 cities), Settings, R2 Public/Private Media & Scheduled Cron", async () => {
    const env = createD1TestEnv();
    const session = await loginAdmin(env);

    // Seeded Services (9), Packages (4), SEO (5 cities), Templates (5)
    const pubSvc = (await (await apiCall(env, "GET", "/api/public/services")).json()) as {
      items: unknown[];
    };
    assert.equal(pubSvc.items.length, 9);

    const pubPkg = (await (await apiCall(env, "GET", "/api/public/packages")).json()) as {
      items: unknown[];
    };
    assert.equal(pubPkg.items.length, 4);

    // Packages CRUD
    const newPkgRes = await apiCall(
      env,
      "POST",
      "/api/admin/packages",
      {
        slug: "luxury-airbrush-bridal",
        name: "Luxury Airbrush Bridal",
        category: "Bridal",
        price: 24000,
        price_label: "₹24,000",
        includes: ["Airbrush Base", "Draping"],
        is_featured: true,
        is_available: true,
      },
      session
    );
    assert.equal(newPkgRes.status, 201);

    // Local SEO (Indore, Ujjain, Ratlam, Nagda, Khachrod)
    const seoRes = await apiCall(env, "GET", "/api/admin/seo", undefined, session);
    const seoJson = (await seoRes.json()) as { items: Array<{ id: string; city_name: string }> };
    assert.equal(seoJson.items.length, 5);

    const indore = seoJson.items.find((p) => p.city_name === "Indore");
    assert.ok(indore);
    const seoPatch = await apiCall(
      env,
      "PATCH",
      `/api/admin/seo/${indore.id}`,
      { seo_title: "Top Bridal Makeup Artist in Indore — MY BLUSH" },
      session
    );
    assert.equal(seoPatch.status, 200);

    // Settings PATCH
    const settingsPatch = await apiCall(
      env,
      "PATCH",
      "/api/admin/settings",
      { updates: { booking_advance_percent: "40" } },
      session
    );
    assert.equal(settingsPatch.status, 200);

    // Campaign CRUD + PATCH
    const campCreate = await apiCall(
      env,
      "POST",
      "/api/admin/campaigns",
      { name: "Indore Bridal", channel: "Instagram", target_city: "Indore", budget: 3000 },
      session
    );
    assert.equal(campCreate.status, 201);
    const { item: camp } = (await campCreate.json()) as { item: { id: string } };
    const campUpdate = await apiCall(
      env,
      "PATCH",
      `/api/admin/campaigns/${camp.id}`,
      { spent: 1200, leads_generated: 6, bookings_generated: 2 },
      session
    );
    assert.equal(campUpdate.status, 200);

    // Quotation & Invoice check
    const qRes = await apiCall(
      env,
      "POST",
      "/api/admin/quotations",
      {
        quote_number: "MB-INV-261219-1001",
        doc_type: "INVOICE",
        customer_name: "Kavita Singh",
        customer_phone: "9876500000",
        items: [{ name: "Bridal Makeup", description: "", price: 16000, qty: 1 }],
        subtotal: 16000,
        discount: 1000,
        advance_paid: 5000,
        terms: "Standard terms",
        status: "ACCEPTED",
        issue_date: "2026-12-19",
      },
      session
    );
    assert.equal(qRes.status, 201);
    const { item: quote } = (await qRes.json()) as {
      item: { total_amount: number; remaining_balance: number };
    };
    assert.equal(quote.total_amount, 15000);
    assert.equal(quote.remaining_balance, 10000);

    // R2 PUBLIC vs PRIVATE media gating
    const fdPrivate = new FormData();
    fdPrivate.append("file", new File([new Uint8Array([1, 2, 3])], "trial.jpg", { type: "image/jpeg" }));
    fdPrivate.append("visibility", "PRIVATE");
    fdPrivate.append("title", "Private Bridal Trial");
    const uploadPrivate = await apiCall(env, "POST", "/api/admin/media", fdPrivate, session);
    assert.equal(uploadPrivate.status, 201);
    const privData = (await uploadPrivate.json()) as { key: string; url: string };
    assert.ok(privData.key.startsWith("private/"));

    // Unauthenticated read of private key via public or admin path must fail
    const unauthPriv = await apiCall(
      env,
      "GET",
      `/api/public/media/${encodeURIComponent(privData.key)}`
    );
    assert.equal(unauthPriv.status, 401);

    // Authenticated admin read of private R2 file succeeds
    const authPriv = await apiCall(env, "GET", privData.url, undefined, session);
    assert.equal(authPriv.status, 200);

    // Scheduled Cron Trigger inserts cron_runs + writes R2 snapshot
    await env.DB!.prepare(
      "INSERT INTO login_attempts (attempt_key, failed_count, first_failed_at, locked_until, updated_at) VALUES (?, ?, ?, NULL, ?)"
    )
      .bind("stale-ip", 2, "2020-01-01T00:00:00.000Z", "2020-01-01T00:00:00.000Z")
      .run();

    const cronSummary = await runScheduledMaintenance("0 3 * * *", Date.now(), env);
    assert.ok(cronSummary);
    assert.equal(cronSummary.prunedRateLimits, 1);

    const settingsRes = await apiCall(env, "GET", "/api/admin/settings", undefined, session);
    const settingsJson = (await settingsRes.json()) as {
      cronRuns: Array<{ job_name: string }>;
    };
    assert.equal(settingsJson.cronRuns.length, 1);

    // WhatsApp template interpolation check
    const filled = fillWhatsAppTemplate("Hi {{name}}, {{service}} in {{city}}", {
      name: "Kavita",
      service: "Bridal Makeup",
      city: "Nagda",
    });
    assert.equal(filled, "Hi Kavita, Bridal Makeup in Nagda");
    assert.ok(buildCustomerWhatsAppUrl("9876543210", filled).includes("https://wa.me/919876543210?text="));
  });
});
