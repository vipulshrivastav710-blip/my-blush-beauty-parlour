import type { CloudflareEnv, D1Database } from "@/lib/cloudflare/env";
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  clearSessionCookies,
  createCsrfCookieHeader,
  createSessionCookieHeader,
  CSRF_COOKIE_NAME,
  extractClientIp,
  generateCsrfToken,
  isWorkerAuthConfigured,
  parseCookies,
  recordFailedLoginAttempt,
  verifyAdminCredentials,
  verifyCsrfRequest,
  verifySessionRequest,
} from "@/lib/cloudflare/security";

function json(data: unknown, status = 200, extraHeaders?: Headers): Response {
  const headers = new Headers(extraHeaders);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set("Cache-Control", "no-store");
  return new Response(JSON.stringify(data), { status, headers });
}

function nowIso(): string {
  return new Date().toISOString();
}

function uuid(): string {
  return crypto.randomUUID();
}

async function readJson<T = Record<string, unknown>>(request: Request): Promise<T> {
  return (await request.json()) as T;
}

function parseJsonArray<T = string>(raw: unknown, fallback: T[] = []): T[] {
  if (Array.isArray(raw)) return raw as T[];
  if (typeof raw !== "string") return fallback;
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function toBool(val: unknown): boolean {
  return val === 1 || val === true || val === "1";
}

function parseMinutes(timeStr: string): number {
  const [h = "0", m = "0"] = String(timeStr || "0:0").split(":");
  return Number(h) * 60 + Number(m);
}

const ACTIVE_BOOKING_STATUSES = new Set(["PENDING", "CONFIRMED", "RESCHEDULED"]);

function mapCustomerRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    name: row.name,
    phone: row.phone,
    email: row.email || "",
    city: row.city || "Nagda",
    birthday: row.birthday || null,
    notes: row.notes || "",
    tags: parseJsonArray<string>(row.tags_json, []),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapServiceRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    description: row.description || "",
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    price_label: row.price_label || "Contact for Pricing",
    duration: row.duration || "2-3 Hours",
    image_url: row.image_url || "/images/service-bridal.jpg",
    is_available: toBool(row.is_available),
    is_featured: toBool(row.is_featured),
    sort_order: Number(row.sort_order || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapPackageRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    price: row.price !== null && row.price !== undefined ? Number(row.price) : null,
    price_label: row.price_label || "Contact for Pricing",
    description: row.description || "",
    includes: parseJsonArray<string>(row.includes_json, []),
    ideal_for: row.ideal_for || "",
    is_featured: toBool(row.is_featured),
    is_available: toBool(row.is_available),
    sort_order: Number(row.sort_order || 0),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapSeoPageRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    slug: row.slug,
    city_name: row.city_name,
    seo_title: row.seo_title,
    seo_description: row.seo_description || "",
    hero_headline: row.hero_headline || "",
    hero_subheading: row.hero_subheading || "",
    local_keywords: row.local_keywords || "",
    travel_note: row.travel_note || "",
    is_active: toBool(row.is_active),
    updated_at: row.updated_at,
  };
}

function mapBookingRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    customer_id: row.customer_id,
    lead_id: row.lead_id || null,
    service_id: row.service_id || null,
    service_name: row.service_name,
    event_date: row.event_date,
    event_time: row.event_time,
    event_location: row.event_location || "",
    city: row.city || "Nagda",
    package_price: Number(row.package_price || 0),
    advance_amount: Number(row.advance_amount || 0),
    remaining_amount: Number(row.remaining_amount || 0),
    status: row.status,
    notes: row.notes || "",
    created_at: row.created_at,
    updated_at: row.updated_at,
    customer: row.c_name
      ? {
          id: row.customer_id,
          name: row.c_name,
          phone: row.c_phone || "",
          city: row.c_city || "",
        }
      : null,
  };
}

function mapQuotationRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    quote_number: row.quote_number,
    doc_type: row.doc_type,
    customer_id: row.customer_id || null,
    booking_id: row.booking_id || null,
    customer_name: row.customer_name,
    customer_phone: row.customer_phone,
    customer_email: row.customer_email || "",
    customer_city: row.customer_city || "",
    items: parseJsonArray(row.items_json, []),
    subtotal: Number(row.subtotal || 0),
    discount: Number(row.discount || 0),
    advance_paid: Number(row.advance_paid || 0),
    total_amount: Number(row.total_amount || 0),
    remaining_balance: Number(row.remaining_balance || 0),
    terms: row.terms || "",
    status: row.status,
    issue_date: row.issue_date,
    valid_until: row.valid_until || null,
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

function mapPaymentRow(row: Record<string, unknown>) {
  return {
    id: row.id,
    customer_id: row.customer_id,
    booking_id: row.booking_id || null,
    quotation_id: row.quotation_id || null,
    amount: Number(row.amount || 0),
    payment_method: row.payment_method,
    payment_type: row.payment_type,
    payment_date: row.payment_date,
    reference_note: row.reference_note || "",
    created_at: row.created_at,
    customer: row.c_name
      ? {
          id: row.customer_id,
          name: row.c_name,
          phone: row.c_phone || "",
        }
      : null,
  };
}

function mapOfferRow(row: Record<string, unknown>) {
  return {
    ...row,
    discount_value: Number(row.discount_value || 0),
    is_active: toBool(row.is_active),
  };
}

function mapTemplateRow(row: Record<string, unknown>) {
  return {
    ...row,
    is_default: toBool(row.is_default),
  };
}

function mapTestimonialRow(row: Record<string, unknown>) {
  return {
    ...row,
    is_approved: toBool(row.is_approved),
    is_featured: toBool(row.is_featured),
  };
}

function mapPortfolioRow(row: Record<string, unknown>) {
  return {
    ...row,
    is_featured: toBool(row.is_featured),
    is_published: toBool(row.is_published),
    sort_order: Number(row.sort_order || 0),
  };
}

async function recalculateBookingAdvance(db: D1Database, bookingId: string | null) {
  if (!bookingId) return;
  const booking = await db
    .prepare("SELECT id, package_price FROM bookings WHERE id = ?")
    .bind(bookingId)
    .first<{ id: string; package_price: number }>();
  if (!booking) return;

  const sumRow = await db
    .prepare("SELECT COALESCE(SUM(amount), 0) AS total_paid FROM payments WHERE booking_id = ?")
    .bind(bookingId)
    .first<{ total_paid: number }>();

  const paid = Number(sumRow?.total_paid || 0);
  const remaining = Math.max(Number(booking.package_price || 0) - paid, 0);
  await db
    .prepare("UPDATE bookings SET advance_amount = ?, remaining_amount = ?, updated_at = ? WHERE id = ?")
    .bind(paid, remaining, nowIso(), bookingId)
    .run();
}

async function checkDoubleBooking(
  db: D1Database,
  candidate: { id?: string; event_date: string; event_time: string; status: string }
): Promise<string | null> {
  if (!ACTIVE_BOOKING_STATUSES.has(candidate.status)) return null;
  const res = await db
    .prepare(
      `SELECT b.id, b.service_name, b.event_date, b.event_time, b.status, c.name AS c_name
       FROM bookings b
       LEFT JOIN customers c ON c.id = b.customer_id
       WHERE b.event_date = ? AND b.status IN ('PENDING', 'CONFIRMED', 'RESCHEDULED')`
    )
    .bind(candidate.event_date)
    .all<Record<string, unknown>>();

  const candMins = parseMinutes(candidate.event_time);
  for (const row of res.results || []) {
    if (candidate.id && row.id === candidate.id) continue;
    const rowMins = parseMinutes(String(row.event_time || ""));
    if (Math.abs(rowMins - candMins) < 90) {
      return `Double booking prevented: ${row.c_name || "Another client"} already has ${row.service_name} at ${row.event_time} on ${row.event_date}.`;
    }
  }
  return null;
}

export async function handleWorkerApiRequest(
  request: Request,
  env: CloudflareEnv
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "");
  const method = request.method.toUpperCase();
  const isHttps = url.protocol === "https:";

  try {
    // -----------------------------------------------------------------------
    // AUTH ENDPOINTS
    // -----------------------------------------------------------------------
    if (path === "/api/auth/status" && method === "GET") {
      const configured = isWorkerAuthConfigured(env);
      const admin = configured ? await verifySessionRequest(request, env) : null;
      const cookies = parseCookies(request.headers.get("cookie"));
      const headers = new Headers();
      if (!cookies[CSRF_COOKIE_NAME]) {
        headers.append("Set-Cookie", createCsrfCookieHeader(generateCsrfToken(), isHttps));
      }
      return json({ configured, authenticated: Boolean(admin), admin }, 200, headers);
    }

    if (path === "/api/auth/login" && method === "POST") {
      if (!isWorkerAuthConfigured(env) || !env.DB) {
        return json(
          { error: "Cloudflare D1 binding and admin secrets are not configured yet." },
          503
        );
      }

      const body = await readJson<{ email?: string; password?: string }>(request);
      const email = String(body.email || "").trim();
      const password = String(body.password || "");
      const ip = extractClientIp(request);

      const rate = await checkLoginRateLimit(env.DB, ip, email);
      if (!rate.allowed) {
        const headers = new Headers();
        headers.set("Retry-After", String(rate.retryAfterSeconds || 900));
        return json(
          {
            error: `Too many failed login attempts. Try again in ${Math.ceil(
              (rate.retryAfterSeconds || 900) / 60
            )} minute(s).`,
          },
          429,
          headers
        );
      }

      const admin = await verifyAdminCredentials(email, password, env);
      if (!admin) {
        const attempt = await recordFailedLoginAttempt(env.DB, ip, email);
        if (attempt.locked) {
          const headers = new Headers();
          headers.set("Retry-After", String(attempt.retryAfterSeconds || 900));
          return json(
            { error: "Too many failed login attempts. Account locked for 15 minutes." },
            429,
            headers
          );
        }
        return json({ error: "Invalid admin email or password." }, 401);
      }

      await clearLoginRateLimit(env.DB, ip, email);
      const headers = new Headers();
      headers.append("Set-Cookie", await createSessionCookieHeader(admin, env, isHttps));
      headers.append("Set-Cookie", createCsrfCookieHeader(generateCsrfToken(), isHttps));
      return json({ admin }, 200, headers);
    }

    if (path === "/api/auth/logout" && method === "POST") {
      const admin = await verifySessionRequest(request, env);
      if (admin && !verifyCsrfRequest(request)) {
        return json({ error: "Invalid or missing CSRF token." }, 403);
      }
      const headers = new Headers();
      for (const c of clearSessionCookies(isHttps)) {
        headers.append("Set-Cookie", c);
      }
      return json({ ok: true }, 200, headers);
    }

    // -----------------------------------------------------------------------
    // PUBLIC ENDPOINTS
    // -----------------------------------------------------------------------
    if (path === "/api/public/leads" && method === "POST") {
      if (!env.DB) return json({ error: "Database not configured." }, 503);
      const body = await readJson<Record<string, unknown>>(request);
      const customerName = String(body.customer_name || "").trim();
      const contactNumber = String(body.contact_number || "").trim();
      const digits = contactNumber.replace(/\D/g, "");
      const requestedService = String(body.requested_service || "").trim();

      if (customerName.length < 2) {
        return json({ error: "Customer name must be at least 2 characters." }, 400);
      }
      if (digits.length < 10 || digits.length > 15) {
        return json({ error: "Valid 10-digit contact number is required." }, 400);
      }
      if (requestedService.length < 2) {
        return json({ error: "Requested service is required." }, 400);
      }

      const id = uuid();
      const ts = nowIso();
      await env.DB.prepare(
        `INSERT INTO leads (
          id, customer_name, contact_number, email, city, requested_service,
          event_date, budget, message, source, status, follow_up_date, notes,
          converted_customer_id, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'NEW', NULL, '', NULL, ?, ?)`
      )
        .bind(
          id,
          customerName,
          contactNumber,
          String(body.email || "").trim(),
          String(body.city || "Nagda").trim(),
          requestedService,
          body.event_date ? String(body.event_date) : null,
          body.budget !== undefined && body.budget !== null ? Number(body.budget) : null,
          String(body.message || "").trim(),
          String(body.source || "website_booking_form").trim(),
          ts,
          ts
        )
        .run();

      const created = await env.DB.prepare("SELECT * FROM leads WHERE id = ?").bind(id).first();
      return json({ lead: created }, 201);
    }

    if (path === "/api/public/services" && method === "GET") {
      if (!env.DB) return json({ items: [] });
      const res = await env.DB.prepare(
        "SELECT * FROM services_catalog WHERE is_available = 1 ORDER BY sort_order ASC, name ASC"
      ).all<Record<string, unknown>>();
      return json({ items: (res.results || []).map(mapServiceRow) });
    }

    if (path === "/api/public/packages" && method === "GET") {
      if (!env.DB) return json({ items: [] });
      const res = await env.DB.prepare(
        "SELECT * FROM packages WHERE is_available = 1 ORDER BY sort_order ASC, name ASC"
      ).all<Record<string, unknown>>();
      return json({ items: (res.results || []).map(mapPackageRow) });
    }

    if (path === "/api/public/testimonials" && method === "GET") {
      if (!env.DB) return json({ items: [] });
      const res = await env.DB.prepare(
        "SELECT * FROM testimonials WHERE is_approved = 1 ORDER BY is_featured DESC, created_at DESC"
      ).all<Record<string, unknown>>();
      return json({ items: (res.results || []).map(mapTestimonialRow) });
    }

    if (path === "/api/public/portfolio" && method === "GET") {
      if (!env.DB) return json({ items: [] });
      const res = await env.DB.prepare(
        "SELECT * FROM portfolio_items WHERE is_published = 1 ORDER BY sort_order ASC, created_at DESC"
      ).all<Record<string, unknown>>();
      return json({ items: (res.results || []).map(mapPortfolioRow) });
    }

    if (path.startsWith("/api/public/media/") && method === "GET") {
      if (!env.MEDIA_BUCKET) return json({ error: "Media bucket not configured." }, 404);
      const key = decodeURIComponent(path.replace("/api/public/media/", ""));
      // Block private R2 keys from unauthenticated public route
      if (key.startsWith("private/")) {
        const admin = await verifySessionRequest(request, env);
        if (!admin) return json({ error: "Unauthorized media access." }, 401);
      }
      const obj = await env.MEDIA_BUCKET.get(key);
      if (!obj) return json({ error: "Not found" }, 404);
      return new Response(obj.body as BodyInit, {
        status: 200,
        headers: {
          "Content-Type": obj.httpMetadata?.contentType || "image/jpeg",
          "Cache-Control": key.startsWith("private/")
            ? "private, no-store"
            : "public, max-age=31536000, immutable",
        },
      });
    }

    // -----------------------------------------------------------------------
    // PROTECTED ADMIN ENDPOINTS (AUTH + CSRF ON MUTATIONS)
    // -----------------------------------------------------------------------
    if (path.startsWith("/api/admin/")) {
      if (!env.DB) return json({ error: "Cloudflare D1 binding DB is missing." }, 503);
      const admin = await verifySessionRequest(request, env);
      if (!admin) return json({ error: "Authentication required." }, 401);

      if (method !== "GET" && method !== "HEAD") {
        if (!verifyCsrfRequest(request)) {
          return json({ error: "Invalid or missing CSRF token." }, 403);
        }
      }

      const db = env.DB;

      // ---- OVERVIEW ----
      if (path === "/api/admin/overview" && method === "GET") {
        const todayIso = url.searchParams.get("today") || new Date().toISOString().slice(0, 10);
        const monthPrefix = todayIso.slice(0, 7);

        const [custRes, leadRes, bookRes, payRes, expRes] = await Promise.all([
          db.prepare("SELECT COUNT(*) AS cnt FROM customers").first<{ cnt: number }>(),
          db.prepare("SELECT status FROM leads").all<{ status: string }>(),
          db
            .prepare(
              `SELECT b.*, c.name AS c_name, c.phone AS c_phone, c.city AS c_city
               FROM bookings b
               LEFT JOIN customers c ON c.id = b.customer_id
               ORDER BY b.event_date ASC, b.event_time ASC`
            )
            .all<Record<string, unknown>>(),
          db.prepare("SELECT amount, payment_date FROM payments").all<{
            amount: number;
            payment_date: string;
          }>(),
          db.prepare("SELECT amount, expense_date FROM expenses").all<{
            amount: number;
            expense_date: string;
          }>(),
        ]);

        const leads = leadRes.results || [];
        const bookings = (bookRes.results || []).map(mapBookingRow);
        const payments = payRes.results || [];
        const expenses = expRes.results || [];

        const newEnquiries = leads.filter((l) => l.status === "NEW").length;
        const convertedLeads = leads.filter((l) => l.status === "CONVERTED").length;
        const leadConversionRate =
          leads.length > 0 ? Math.round((convertedLeads / leads.length) * 100) : 0;

        const confirmedBookings = bookings.filter((b) => b.status === "CONFIRMED").length;
        const pendingBookings = bookings.filter((b) => b.status === "PENDING").length;

        const monthlyRevenue = payments
          .filter((p) => String(p.payment_date).startsWith(monthPrefix))
          .reduce((sum, p) => sum + Number(p.amount || 0), 0);

        const monthlyExpenses = expenses
          .filter((e) => String(e.expense_date).startsWith(monthPrefix))
          .reduce((sum, e) => sum + Number(e.amount || 0), 0);

        const pendingPayments = bookings
          .filter((b) => b.status !== "CANCELLED")
          .reduce((sum, b) => sum + Number(b.remaining_amount || 0), 0);

        const upcomingAppointments = bookings
          .filter(
            (b) =>
              String(b.event_date) >= todayIso &&
              (b.status === "CONFIRMED" || b.status === "PENDING" || b.status === "RESCHEDULED")
          )
          .slice(0, 8);

        return json({
          metrics: {
            totalCustomers: Number(custRes?.cnt || 0),
            newEnquiries,
            confirmedBookings,
            pendingBookings,
            monthlyRevenue,
            pendingPayments,
            monthlyExpenses,
            netBusinessIncome: monthlyRevenue - monthlyExpenses,
            leadConversionRate,
            upcomingAppointments,
          },
        });
      }

      // ---- CUSTOMERS ----
      if (path === "/api/admin/customers" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM customers ORDER BY created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapCustomerRow) });
      }
      if (path === "/api/admin/customers" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO customers (id, name, phone, email, city, birthday, notes, tags_json, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.name || "").trim(),
            String(body.phone || "").trim(),
            String(body.email || "").trim(),
            String(body.city || "Nagda").trim(),
            body.birthday ? String(body.birthday) : null,
            String(body.notes || "").trim(),
            JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
            ts,
            ts
          )
          .run();
        const created = await db.prepare("SELECT * FROM customers WHERE id = ?").bind(id).first();
        return json({ item: mapCustomerRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/customers/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db.prepare("SELECT * FROM customers WHERE id = ?").bind(id).first();
        if (!existing) return json({ error: "Customer not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            `UPDATE customers SET name = ?, phone = ?, email = ?, city = ?, birthday = ?, notes = ?, tags_json = ?, updated_at = ? WHERE id = ?`
          )
          .bind(
            body.name !== undefined ? String(body.name).trim() : existing.name,
            body.phone !== undefined ? String(body.phone).trim() : existing.phone,
            body.email !== undefined ? String(body.email).trim() : existing.email,
            body.city !== undefined ? String(body.city).trim() : existing.city,
            body.birthday !== undefined ? body.birthday || null : existing.birthday,
            body.notes !== undefined ? String(body.notes).trim() : existing.notes,
            body.tags !== undefined ? JSON.stringify(body.tags) : existing.tags_json,
            nowIso(),
            id
          )
          .run();
        const updated = await db.prepare("SELECT * FROM customers WHERE id = ?").bind(id).first();
        return json({ item: mapCustomerRow(updated!) });
      }
      if (path.startsWith("/api/admin/customers/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM customers WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- LEADS ----
      if (path === "/api/admin/leads" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM leads ORDER BY created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: res.results || [] });
      }
      if (path === "/api/admin/leads" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO leads (
              id, customer_name, contact_number, email, city, requested_service,
              event_date, budget, message, source, status, follow_up_date, notes,
              converted_customer_id, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?)`
          )
          .bind(
            id,
            String(body.customer_name || "").trim(),
            String(body.contact_number || "").trim(),
            String(body.email || "").trim(),
            String(body.city || "Nagda").trim(),
            String(body.requested_service || "Bridal Makeup").trim(),
            body.event_date ? String(body.event_date) : null,
            body.budget !== undefined && body.budget !== null ? Number(body.budget) : null,
            String(body.message || "").trim(),
            String(body.source || "manual_whatsapp").trim(),
            String(body.status || "NEW"),
            body.follow_up_date ? String(body.follow_up_date) : null,
            String(body.notes || "").trim(),
            ts,
            ts
          )
          .run();
        const created = await db.prepare("SELECT * FROM leads WHERE id = ?").bind(id).first();
        return json({ item: created }, 201);
      }
      if (path.endsWith("/convert") && path.startsWith("/api/admin/leads/") && method === "POST") {
        const id = path.split("/")[4];
        const lead = await db.prepare("SELECT * FROM leads WHERE id = ?").bind(id).first();
        if (!lead) return json({ error: "Lead not found." }, 404);
        if (lead.converted_customer_id) {
          const existingCust = await db
            .prepare("SELECT * FROM customers WHERE id = ?")
            .bind(lead.converted_customer_id)
            .first();
          if (existingCust) return json({ item: mapCustomerRow(existingCust) });
        }

        const custId = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO customers (id, name, phone, email, city, birthday, notes, tags_json, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)`
          )
          .bind(
            custId,
            lead.customer_name,
            lead.contact_number,
            lead.email || "",
            lead.city || "Nagda",
            [lead.message, lead.notes].filter(Boolean).join("\n"),
            JSON.stringify([lead.requested_service, lead.city].filter(Boolean)),
            ts,
            ts
          )
          .run();
        await db
          .prepare("UPDATE leads SET status = 'CONVERTED', converted_customer_id = ?, updated_at = ? WHERE id = ?")
          .bind(custId, ts, id)
          .run();
        const created = await db.prepare("SELECT * FROM customers WHERE id = ?").bind(custId).first();
        return json({ item: mapCustomerRow(created!) });
      }
      if (path.startsWith("/api/admin/leads/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db.prepare("SELECT * FROM leads WHERE id = ?").bind(id).first();
        if (!existing) return json({ error: "Lead not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            `UPDATE leads SET
              customer_name = ?, contact_number = ?, email = ?, city = ?, requested_service = ?,
              event_date = ?, budget = ?, message = ?, source = ?, status = ?,
              follow_up_date = ?, notes = ?, converted_customer_id = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.customer_name !== undefined ? String(body.customer_name) : existing.customer_name,
            body.contact_number !== undefined ? String(body.contact_number) : existing.contact_number,
            body.email !== undefined ? String(body.email) : existing.email,
            body.city !== undefined ? String(body.city) : existing.city,
            body.requested_service !== undefined
              ? String(body.requested_service)
              : existing.requested_service,
            body.event_date !== undefined ? body.event_date || null : existing.event_date,
            body.budget !== undefined ? body.budget : existing.budget,
            body.message !== undefined ? String(body.message) : existing.message,
            body.source !== undefined ? String(body.source) : existing.source,
            body.status !== undefined ? String(body.status) : existing.status,
            body.follow_up_date !== undefined
              ? body.follow_up_date || null
              : existing.follow_up_date,
            body.notes !== undefined ? String(body.notes) : existing.notes,
            body.converted_customer_id !== undefined
              ? body.converted_customer_id
              : existing.converted_customer_id,
            nowIso(),
            id
          )
          .run();
        const updated = await db.prepare("SELECT * FROM leads WHERE id = ?").bind(id).first();
        return json({ item: updated });
      }
      if (path.startsWith("/api/admin/leads/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM leads WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- BOOKINGS ----
      if (path === "/api/admin/bookings" && method === "GET") {
        const res = await db
          .prepare(
            `SELECT b.*, c.name AS c_name, c.phone AS c_phone, c.city AS c_city
             FROM bookings b LEFT JOIN customers c ON c.id = b.customer_id
             ORDER BY b.event_date ASC, b.event_time ASC`
          )
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapBookingRow) });
      }
      if (path === "/api/admin/bookings" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const eventDate = String(body.event_date || "");
        const eventTime = String(body.event_time || "");
        const status = String(body.status || "PENDING");
        const conflict = await checkDoubleBooking(db, { event_date: eventDate, event_time: eventTime, status });
        if (conflict) return json({ error: conflict }, 409);

        const id = uuid();
        const ts = nowIso();
        const packagePrice = Number(body.package_price || 0);
        await db
          .prepare(
            `INSERT INTO bookings (
              id, customer_id, lead_id, service_id, service_name, event_date, event_time,
              event_location, city, package_price, advance_amount, remaining_amount, status, notes,
              created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.customer_id),
            body.lead_id ? String(body.lead_id) : null,
            body.service_id ? String(body.service_id) : null,
            String(body.service_name || ""),
            eventDate,
            eventTime,
            String(body.event_location || "").trim(),
            String(body.city || "Nagda").trim(),
            packagePrice,
            packagePrice,
            status,
            String(body.notes || "").trim(),
            ts,
            ts
          )
          .run();

        const created = await db
          .prepare(
            `SELECT b.*, c.name AS c_name, c.phone AS c_phone, c.city AS c_city
             FROM bookings b LEFT JOIN customers c ON c.id = b.customer_id WHERE b.id = ?`
          )
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapBookingRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/bookings/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db.prepare("SELECT * FROM bookings WHERE id = ?").bind(id).first();
        if (!existing) return json({ error: "Booking not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        const nextDate = body.event_date !== undefined ? String(body.event_date) : String(existing.event_date);
        const nextTime = body.event_time !== undefined ? String(body.event_time) : String(existing.event_time);
        const nextStatus = body.status !== undefined ? String(body.status) : String(existing.status);

        const conflict = await checkDoubleBooking(db, {
          id,
          event_date: nextDate,
          event_time: nextTime,
          status: nextStatus,
        });
        if (conflict) return json({ error: conflict }, 409);

        const nextPrice =
          body.package_price !== undefined ? Number(body.package_price) : Number(existing.package_price);
        const advance = Number(existing.advance_amount || 0);
        const remaining = Math.max(nextPrice - advance, 0);

        await db
          .prepare(
            `UPDATE bookings SET
              customer_id = ?, service_id = ?, service_name = ?, event_date = ?, event_time = ?,
              event_location = ?, city = ?, package_price = ?, remaining_amount = ?,
              status = ?, notes = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.customer_id !== undefined ? String(body.customer_id) : existing.customer_id,
            body.service_id !== undefined ? body.service_id || null : existing.service_id,
            body.service_name !== undefined ? String(body.service_name) : existing.service_name,
            nextDate,
            nextTime,
            body.event_location !== undefined ? String(body.event_location) : existing.event_location,
            body.city !== undefined ? String(body.city) : existing.city,
            nextPrice,
            remaining,
            nextStatus,
            body.notes !== undefined ? String(body.notes) : existing.notes,
            nowIso(),
            id
          )
          .run();

        const updated = await db
          .prepare(
            `SELECT b.*, c.name AS c_name, c.phone AS c_phone, c.city AS c_city
             FROM bookings b LEFT JOIN customers c ON c.id = b.customer_id WHERE b.id = ?`
          )
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapBookingRow(updated!) });
      }
      if (path.startsWith("/api/admin/bookings/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM bookings WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- SERVICES ----
      if (path === "/api/admin/services" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM services_catalog ORDER BY sort_order ASC, name ASC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapServiceRow) });
      }
      if (path === "/api/admin/services" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO services_catalog (
              id, slug, name, category, description, price, price_label, duration,
              image_url, is_available, is_featured, sort_order, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.slug || ""),
            String(body.name || ""),
            String(body.category || "Bridal"),
            String(body.description || ""),
            body.price !== null && body.price !== undefined ? Number(body.price) : null,
            String(body.price_label || "Contact for Pricing"),
            String(body.duration || "2-3 Hours"),
            String(body.image_url || "/images/service-bridal.jpg"),
            body.is_available === false ? 0 : 1,
            body.is_featured === true ? 1 : 0,
            Number(body.sort_order || 0),
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM services_catalog WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapServiceRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/services/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT * FROM services_catalog WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        if (!existing) return json({ error: "Service not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            `UPDATE services_catalog SET
              slug = ?, name = ?, category = ?, description = ?, price = ?, price_label = ?,
              duration = ?, image_url = ?, is_available = ?, is_featured = ?, sort_order = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.slug !== undefined ? String(body.slug) : existing.slug,
            body.name !== undefined ? String(body.name) : existing.name,
            body.category !== undefined ? String(body.category) : existing.category,
            body.description !== undefined ? String(body.description) : existing.description,
            body.price !== undefined ? (body.price !== null ? Number(body.price) : null) : existing.price,
            body.price_label !== undefined ? String(body.price_label) : existing.price_label,
            body.duration !== undefined ? String(body.duration) : existing.duration,
            body.image_url !== undefined ? String(body.image_url) : existing.image_url,
            body.is_available !== undefined ? (body.is_available ? 1 : 0) : existing.is_available,
            body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
            body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
            nowIso(),
            id
          )
          .run();
        const updated = await db
          .prepare("SELECT * FROM services_catalog WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapServiceRow(updated!) });
      }
      if (path.startsWith("/api/admin/services/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM services_catalog WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- PACKAGES ----
      if (path === "/api/admin/packages" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM packages ORDER BY sort_order ASC, name ASC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapPackageRow) });
      }
      if (path === "/api/admin/packages" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO packages (
              id, slug, name, category, price, price_label, description, includes_json,
              ideal_for, is_featured, is_available, sort_order, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.slug || ""),
            String(body.name || ""),
            String(body.category || "Bridal"),
            body.price !== null && body.price !== undefined ? Number(body.price) : null,
            String(body.price_label || "Contact for Pricing"),
            String(body.description || ""),
            JSON.stringify(Array.isArray(body.includes) ? body.includes : []),
            String(body.ideal_for || ""),
            body.is_featured ? 1 : 0,
            body.is_available === false ? 0 : 1,
            Number(body.sort_order || 0),
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM packages WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapPackageRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/packages/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT * FROM packages WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        if (!existing) return json({ error: "Package not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            `UPDATE packages SET
              name = ?, category = ?, price = ?, price_label = ?, description = ?,
              includes_json = ?, ideal_for = ?, is_featured = ?, is_available = ?,
              sort_order = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.name !== undefined ? String(body.name) : existing.name,
            body.category !== undefined ? String(body.category) : existing.category,
            body.price !== undefined ? (body.price !== null ? Number(body.price) : null) : existing.price,
            body.price_label !== undefined ? String(body.price_label) : existing.price_label,
            body.description !== undefined ? String(body.description) : existing.description,
            body.includes !== undefined ? JSON.stringify(body.includes) : existing.includes_json,
            body.ideal_for !== undefined ? String(body.ideal_for) : existing.ideal_for,
            body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
            body.is_available !== undefined ? (body.is_available ? 1 : 0) : existing.is_available,
            body.sort_order !== undefined ? Number(body.sort_order) : existing.sort_order,
            nowIso(),
            id
          )
          .run();
        const updated = await db
          .prepare("SELECT * FROM packages WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapPackageRow(updated!) });
      }
      if (path.startsWith("/api/admin/packages/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM packages WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- QUOTATIONS & INVOICES ----
      if (path === "/api/admin/quotations" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM quotations ORDER BY created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapQuotationRow) });
      }
      if (path === "/api/admin/quotations" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        const subtotal = Number(body.subtotal || 0);
        const discount = Number(body.discount || 0);
        const advancePaid = Number(body.advance_paid || 0);
        const total = Math.max(subtotal - discount, 0);
        const remaining = Math.max(total - advancePaid, 0);

        await db
          .prepare(
            `INSERT INTO quotations (
              id, quote_number, doc_type, customer_id, booking_id, customer_name, customer_phone,
              customer_email, customer_city, items_json, subtotal, discount, advance_paid,
              total_amount, remaining_balance, terms, status, issue_date, valid_until, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.quote_number),
            String(body.doc_type || "QUOTATION"),
            body.customer_id ? String(body.customer_id) : null,
            body.booking_id ? String(body.booking_id) : null,
            String(body.customer_name || ""),
            String(body.customer_phone || ""),
            String(body.customer_email || ""),
            String(body.customer_city || ""),
            JSON.stringify(Array.isArray(body.items) ? body.items : []),
            subtotal,
            discount,
            advancePaid,
            total,
            remaining,
            String(body.terms || ""),
            String(body.status || "DRAFT"),
            String(body.issue_date || ts.slice(0, 10)),
            body.valid_until ? String(body.valid_until) : null,
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM quotations WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapQuotationRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/quotations/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT * FROM quotations WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        if (!existing) return json({ error: "Quotation not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        const subtotal = body.subtotal !== undefined ? Number(body.subtotal) : Number(existing.subtotal);
        const discount = body.discount !== undefined ? Number(body.discount) : Number(existing.discount);
        const advancePaid =
          body.advance_paid !== undefined ? Number(body.advance_paid) : Number(existing.advance_paid);
        const total = Math.max(subtotal - discount, 0);
        const remaining = Math.max(total - advancePaid, 0);

        await db
          .prepare(
            `UPDATE quotations SET
              status = ?, subtotal = ?, discount = ?, advance_paid = ?,
              total_amount = ?, remaining_balance = ?, terms = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.status !== undefined ? String(body.status) : existing.status,
            subtotal,
            discount,
            advancePaid,
            total,
            remaining,
            body.terms !== undefined ? String(body.terms) : existing.terms,
            nowIso(),
            id
          )
          .run();
        const updated = await db
          .prepare("SELECT * FROM quotations WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapQuotationRow(updated!) });
      }
      if (path.startsWith("/api/admin/quotations/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM quotations WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- PAYMENTS ----
      if (path === "/api/admin/payments" && method === "GET") {
        const res = await db
          .prepare(
            `SELECT p.*, c.name AS c_name, c.phone AS c_phone
             FROM payments p LEFT JOIN customers c ON c.id = p.customer_id
             ORDER BY p.payment_date DESC, p.created_at DESC`
          )
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapPaymentRow) });
      }
      if (path === "/api/admin/payments" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const amount = Number(body.amount || 0);
        if (amount <= 0) return json({ error: "Payment amount must be greater than zero." }, 400);
        const id = uuid();
        const bookingId = body.booking_id ? String(body.booking_id) : null;
        await db
          .prepare(
            `INSERT INTO payments (
              id, customer_id, booking_id, quotation_id, amount, payment_method,
              payment_type, payment_date, reference_note, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.customer_id),
            bookingId,
            body.quotation_id ? String(body.quotation_id) : null,
            amount,
            String(body.payment_method || "UPI"),
            String(body.payment_type || "ADVANCE"),
            String(body.payment_date || nowIso().slice(0, 10)),
            String(body.reference_note || "").trim(),
            nowIso()
          )
          .run();

        await recalculateBookingAdvance(db, bookingId);
        const created = await db
          .prepare(
            `SELECT p.*, c.name AS c_name, c.phone AS c_phone
             FROM payments p LEFT JOIN customers c ON c.id = p.customer_id WHERE p.id = ?`
          )
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapPaymentRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/payments/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT booking_id FROM payments WHERE id = ?")
          .bind(id)
          .first<{ booking_id: string | null }>();
        await db.prepare("DELETE FROM payments WHERE id = ?").bind(id).run();
        if (existing?.booking_id) await recalculateBookingAdvance(db, existing.booking_id);
        return json({ ok: true });
      }

      // ---- EXPENSES ----
      if (path === "/api/admin/expenses" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM expenses ORDER BY expense_date DESC, created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: res.results || [] });
      }
      if (path === "/api/admin/expenses" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const amount = Number(body.amount || 0);
        if (amount <= 0) return json({ error: "Expense amount must be greater than zero." }, 400);
        const id = uuid();
        await db
          .prepare(
            `INSERT INTO expenses (id, title, category, amount, payment_method, expense_date, vendor, notes, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.title || "").trim(),
            String(body.category || "COSMETICS"),
            amount,
            String(body.payment_method || "UPI"),
            String(body.expense_date || nowIso().slice(0, 10)),
            String(body.vendor || "").trim(),
            String(body.notes || "").trim(),
            nowIso()
          )
          .run();
        const created = await db.prepare("SELECT * FROM expenses WHERE id = ?").bind(id).first();
        return json({ item: created }, 201);
      }
      if (path.startsWith("/api/admin/expenses/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM expenses WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- CAMPAIGNS ----
      if (path === "/api/admin/campaigns" && method === "GET") {
        const res = await db.prepare("SELECT * FROM campaigns ORDER BY created_at DESC").all();
        return json({ items: res.results || [] });
      }
      if (path === "/api/admin/campaigns" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO campaigns (
              id, name, channel, target_city, budget, spent, leads_generated,
              bookings_generated, status, start_date, end_date, notes, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.name || ""),
            String(body.channel || "Instagram"),
            String(body.target_city || "All Malwa"),
            Number(body.budget || 0),
            Number(body.spent || 0),
            Number(body.leads_generated || 0),
            Number(body.bookings_generated || 0),
            String(body.status || "ACTIVE"),
            body.start_date ? String(body.start_date) : null,
            body.end_date ? String(body.end_date) : null,
            String(body.notes || ""),
            ts,
            ts
          )
          .run();
        const created = await db.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();
        return json({ item: created }, 201);
      }
      if (path.startsWith("/api/admin/campaigns/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();
        if (!existing) return json({ error: "Campaign not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            `UPDATE campaigns SET
              name = ?, channel = ?, target_city = ?, budget = ?, spent = ?,
              leads_generated = ?, bookings_generated = ?, status = ?, notes = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.name !== undefined ? String(body.name) : existing.name,
            body.channel !== undefined ? String(body.channel) : existing.channel,
            body.target_city !== undefined ? String(body.target_city) : existing.target_city,
            body.budget !== undefined ? Number(body.budget) : existing.budget,
            body.spent !== undefined ? Number(body.spent) : existing.spent,
            body.leads_generated !== undefined ? Number(body.leads_generated) : existing.leads_generated,
            body.bookings_generated !== undefined
              ? Number(body.bookings_generated)
              : existing.bookings_generated,
            body.status !== undefined ? String(body.status) : existing.status,
            body.notes !== undefined ? String(body.notes) : existing.notes,
            nowIso(),
            id
          )
          .run();
        const updated = await db.prepare("SELECT * FROM campaigns WHERE id = ?").bind(id).first();
        return json({ item: updated });
      }
      if (path.startsWith("/api/admin/campaigns/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM campaigns WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- CONTENT CALENDAR ----
      if (path === "/api/admin/content" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM content_calendar ORDER BY scheduled_date ASC")
          .all();
        return json({ items: res.results || [] });
      }
      if (path === "/api/admin/content" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO content_calendar (
              id, title, platform, content_type, scheduled_date, status, target_city,
              caption_notes, hashtags, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.title || ""),
            String(body.platform || "Instagram"),
            String(body.content_type || "REEL"),
            String(body.scheduled_date || ts.slice(0, 10)),
            String(body.status || "IDEA"),
            String(body.target_city || "Nagda"),
            String(body.caption_notes || ""),
            String(body.hashtags || ""),
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM content_calendar WHERE id = ?")
          .bind(id)
          .first();
        return json({ item: created }, 201);
      }
      if (path.startsWith("/api/admin/content/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare("UPDATE content_calendar SET status = ?, updated_at = ? WHERE id = ?")
          .bind(String(body.status || "IDEA"), nowIso(), id)
          .run();
        const updated = await db
          .prepare("SELECT * FROM content_calendar WHERE id = ?")
          .bind(id)
          .first();
        return json({ item: updated });
      }
      if (path.startsWith("/api/admin/content/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM content_calendar WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- OFFERS ----
      if (path === "/api/admin/offers" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM offers ORDER BY created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapOfferRow) });
      }
      if (path === "/api/admin/offers" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        await db
          .prepare(
            `INSERT INTO offers (
              id, title, code, discount_type, discount_value, target_city,
              valid_from, valid_until, is_active, description, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.title || ""),
            String(body.code || ""),
            String(body.discount_type || "PERCENTAGE"),
            Number(body.discount_value || 0),
            String(body.target_city || "All Malwa"),
            body.valid_from ? String(body.valid_from) : null,
            body.valid_until ? String(body.valid_until) : null,
            body.is_active === false ? 0 : 1,
            String(body.description || ""),
            nowIso()
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM offers WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapOfferRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/offers/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare("UPDATE offers SET is_active = ? WHERE id = ?")
          .bind(body.is_active ? 1 : 0, id)
          .run();
        const updated = await db
          .prepare("SELECT * FROM offers WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapOfferRow(updated!) });
      }
      if (path.startsWith("/api/admin/offers/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM offers WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- WHATSAPP TEMPLATES ----
      if (path === "/api/admin/templates" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM whatsapp_templates ORDER BY is_default DESC, created_at ASC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapTemplateRow) });
      }
      if (path === "/api/admin/templates" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO whatsapp_templates (id, name, category, body, is_default, created_at, updated_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.name || ""),
            String(body.category || "CUSTOM"),
            String(body.body || ""),
            body.is_default ? 1 : 0,
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM whatsapp_templates WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapTemplateRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/templates/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM whatsapp_templates WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- TESTIMONIALS ----
      if (path === "/api/admin/testimonials" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM testimonials ORDER BY created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapTestimonialRow) });
      }
      if (path === "/api/admin/testimonials" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO testimonials (
              id, client_name, city, service, quote, verified_source,
              is_approved, is_featured, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.client_name || ""),
            String(body.city || "Nagda"),
            String(body.service || "Bridal Makeup"),
            String(body.quote || ""),
            String(body.verified_source || "Google Review"),
            body.is_approved ? 1 : 0,
            body.is_featured ? 1 : 0,
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM testimonials WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapTestimonialRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/testimonials/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT * FROM testimonials WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        if (!existing) return json({ error: "Testimonial not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            "UPDATE testimonials SET is_approved = ?, is_featured = ?, updated_at = ? WHERE id = ?"
          )
          .bind(
            body.is_approved !== undefined ? (body.is_approved ? 1 : 0) : existing.is_approved,
            body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
            nowIso(),
            id
          )
          .run();
        const updated = await db
          .prepare("SELECT * FROM testimonials WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapTestimonialRow(updated!) });
      }
      if (path.startsWith("/api/admin/testimonials/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM testimonials WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- PORTFOLIO ----
      if (path === "/api/admin/portfolio" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM portfolio_items ORDER BY sort_order ASC, created_at DESC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapPortfolioRow) });
      }
      if (path === "/api/admin/portfolio" && method === "POST") {
        const body = await readJson<Record<string, unknown>>(request);
        const id = uuid();
        const ts = nowIso();
        await db
          .prepare(
            `INSERT INTO portfolio_items (
              id, title, category, image_url, before_image_url, after_image_url,
              caption, is_featured, is_published, sort_order, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(
            id,
            String(body.title || ""),
            String(body.category || "Bridal"),
            String(body.image_url || ""),
            String(body.before_image_url || ""),
            String(body.after_image_url || ""),
            String(body.caption || ""),
            body.is_featured ? 1 : 0,
            body.is_published === false ? 0 : 1,
            Number(body.sort_order || 0),
            ts,
            ts
          )
          .run();
        const created = await db
          .prepare("SELECT * FROM portfolio_items WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapPortfolioRow(created!) }, 201);
      }
      if (path.startsWith("/api/admin/portfolio/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT * FROM portfolio_items WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        if (!existing) return json({ error: "Portfolio item not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            "UPDATE portfolio_items SET is_featured = ?, is_published = ?, updated_at = ? WHERE id = ?"
          )
          .bind(
            body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : existing.is_featured,
            body.is_published !== undefined ? (body.is_published ? 1 : 0) : existing.is_published,
            nowIso(),
            id
          )
          .run();
        const updated = await db
          .prepare("SELECT * FROM portfolio_items WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapPortfolioRow(updated!) });
      }
      if (path.startsWith("/api/admin/portfolio/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        await db.prepare("DELETE FROM portfolio_items WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }

      // ---- LOCAL SEO PAGES ----
      if (path === "/api/admin/seo" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM seo_pages ORDER BY city_name ASC")
          .all<Record<string, unknown>>();
        return json({ items: (res.results || []).map(mapSeoPageRow) });
      }
      if (path.startsWith("/api/admin/seo/") && method === "PATCH") {
        const id = path.split("/").pop()!;
        const existing = await db
          .prepare("SELECT * FROM seo_pages WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        if (!existing) return json({ error: "SEO page not found." }, 404);
        const body = await readJson<Record<string, unknown>>(request);
        await db
          .prepare(
            `UPDATE seo_pages SET
              seo_title = ?, seo_description = ?, hero_headline = ?, hero_subheading = ?,
              local_keywords = ?, travel_note = ?, is_active = ?, updated_at = ?
             WHERE id = ?`
          )
          .bind(
            body.seo_title !== undefined ? String(body.seo_title) : existing.seo_title,
            body.seo_description !== undefined ? String(body.seo_description) : existing.seo_description,
            body.hero_headline !== undefined ? String(body.hero_headline) : existing.hero_headline,
            body.hero_subheading !== undefined ? String(body.hero_subheading) : existing.hero_subheading,
            body.local_keywords !== undefined ? String(body.local_keywords) : existing.local_keywords,
            body.travel_note !== undefined ? String(body.travel_note) : existing.travel_note,
            body.is_active !== undefined ? (body.is_active ? 1 : 0) : existing.is_active,
            nowIso(),
            id
          )
          .run();
        const updated = await db
          .prepare("SELECT * FROM seo_pages WHERE id = ?")
          .bind(id)
          .first<Record<string, unknown>>();
        return json({ item: mapSeoPageRow(updated!) });
      }

      // ---- BUSINESS SETTINGS & CRON LOGS ----
      if (path === "/api/admin/settings" && method === "GET") {
        const [settingsRes, cronRes] = await Promise.all([
          db.prepare("SELECT key, value, updated_at FROM business_settings ORDER BY key ASC").all<{
            key: string;
            value: string;
            updated_at: string;
          }>(),
          db.prepare("SELECT * FROM cron_runs ORDER BY ran_at DESC LIMIT 10").all(),
        ]);
        return json({
          settings: settingsRes.results || [],
          cronRuns: cronRes.results || [],
        });
      }
      if (path === "/api/admin/settings" && method === "PATCH") {
        const body = await readJson<{ updates?: Record<string, string> }>(request);
        const updates = body.updates || {};
        const ts = nowIso();
        for (const [k, v] of Object.entries(updates)) {
          await db
            .prepare(
              `INSERT INTO business_settings (key, value, updated_at) VALUES (?, ?, ?)
               ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`
            )
            .bind(k, String(v ?? ""), ts)
            .run();
        }
        const settingsRes = await db
          .prepare("SELECT key, value, updated_at FROM business_settings ORDER BY key ASC")
          .all();
        return json({ settings: settingsRes.results || [] });
      }

      // ---- R2 MEDIA (PUBLIC & PRIVATE) ----
      if (path === "/api/admin/media" && method === "GET") {
        const res = await db
          .prepare("SELECT * FROM media_assets ORDER BY created_at DESC")
          .all();
        return json({ items: res.results || [] });
      }
      if (path === "/api/admin/media" && method === "POST") {
        if (!env.MEDIA_BUCKET) {
          return json(
            {
              error:
                "Cloudflare R2 bucket (MEDIA_BUCKET) is not bound. You can paste an image URL or bind MEDIA_BUCKET in wrangler.jsonc.",
            },
            503
          );
        }
        const formData = await request.formData();
        const file = formData.get("file");
        const visibility =
          String(formData.get("visibility") || "PUBLIC").toUpperCase() === "PRIVATE"
            ? "PRIVATE"
            : "PUBLIC";
        const title = String(formData.get("title") || "").trim();

        if (!file || typeof file === "string") {
          return json({ error: "Image file is required." }, 400);
        }
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const prefix = visibility === "PRIVATE" ? "private" : "public";
        const key = `${prefix}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
        const buf = await file.arrayBuffer();
        const contentType = file.type || "image/jpeg";

        await env.MEDIA_BUCKET.put(key, buf, { httpMetadata: { contentType } });
        const id = uuid();
        await db
          .prepare(
            `INSERT INTO media_assets (id, r2_key, title, visibility, content_type, size_bytes, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?)`
          )
          .bind(id, key, title || file.name, visibility, contentType, buf.byteLength, nowIso())
          .run();

        const mediaUrl =
          visibility === "PRIVATE"
            ? `/api/admin/media/file/${encodeURIComponent(key)}`
            : `/api/public/media/${encodeURIComponent(key)}`;
        return json({ id, key, visibility, url: mediaUrl }, 201);
      }
      if (path.startsWith("/api/admin/media/file/") && method === "GET") {
        if (!env.MEDIA_BUCKET) return json({ error: "Media bucket not configured." }, 404);
        const key = decodeURIComponent(path.replace("/api/admin/media/file/", ""));
        const obj = await env.MEDIA_BUCKET.get(key);
        if (!obj) return json({ error: "Not found" }, 404);
        return new Response(obj.body as BodyInit, {
          status: 200,
          headers: {
            "Content-Type": obj.httpMetadata?.contentType || "image/jpeg",
            "Cache-Control": "private, no-store",
          },
        });
      }
      if (path.startsWith("/api/admin/media/") && method === "DELETE") {
        const id = path.split("/").pop()!;
        const row = await db
          .prepare("SELECT r2_key FROM media_assets WHERE id = ?")
          .bind(id)
          .first<{ r2_key: string }>();
        if (row && env.MEDIA_BUCKET?.delete) {
          await env.MEDIA_BUCKET.delete(row.r2_key);
        }
        await db.prepare("DELETE FROM media_assets WHERE id = ?").bind(id).run();
        return json({ ok: true });
      }
    }

    return json({ error: "Route not found." }, 404);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unexpected server error.";
    return json({ error: message }, 500);
  }
}
