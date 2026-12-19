import type { AuthenticatedAdmin, CloudflareEnv, D1Database } from "@/lib/cloudflare/env";

export const SESSION_COOKIE_NAME = "mb_admin_session";
export const CSRF_COOKIE_NAME = "mb_csrf";
export const CSRF_HEADER_NAME = "x-csrf-token";

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
const MAX_FAILED_LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const LOCKOUT_DURATION_MS = 15 * 60 * 1000; // 15 minutes

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(input: string): Uint8Array | null {
  try {
    const padded =
      input.replace(/-/g, "+").replace(/_/g, "/") +
      "=".repeat((4 - (input.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function hexToBytes(hex: string): Uint8Array | null {
  if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length % 2 !== 0) return null;
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

export function timingSafeEqualBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function sha256Bytes(value: string): Promise<Uint8Array> {
  const digest = await crypto.subtle.digest("SHA-256", encoder.encode(value));
  return new Uint8Array(digest);
}

async function signHmac(data: string, secret: string): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(data));
  return new Uint8Array(sig);
}

export async function verifyPbkdf2Hash(password: string, storedHash: string): Promise<boolean> {
  const parts = storedHash.split("$");
  if (parts.length !== 4 || parts[0] !== "pbkdf2_sha256") return false;
  const iterations = Number(parts[1]);
  const salt = hexToBytes(parts[2]);
  const expected = hexToBytes(parts[3]);
  if (!Number.isInteger(iterations) || iterations < 10000 || !salt || !expected) {
    return false;
  }

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: salt as BufferSource,
      iterations,
      hash: "SHA-256",
    },
    keyMaterial,
    expected.length * 8
  );
  return timingSafeEqualBytes(new Uint8Array(derivedBits), expected);
}

export function isWorkerAuthConfigured(env: CloudflareEnv): boolean {
  return Boolean(
    env.DB &&
      env.ADMIN_EMAIL?.trim() &&
      env.SESSION_SECRET?.trim() &&
      (env.ADMIN_PASSWORD_HASH?.trim() || env.ADMIN_PASSWORD?.trim())
  );
}

export async function verifyAdminCredentials(
  email: string,
  password: string,
  env: CloudflareEnv
): Promise<AuthenticatedAdmin | null> {
  if (!isWorkerAuthConfigured(env)) return null;

  const expectedEmail = env.ADMIN_EMAIL!.trim().toLowerCase();
  const providedEmail = email.trim().toLowerCase();
  const [eHashA, eHashB] = await Promise.all([
    sha256Bytes(expectedEmail),
    sha256Bytes(providedEmail),
  ]);
  if (!timingSafeEqualBytes(eHashA, eHashB)) {
    return null;
  }

  let passwordMatches = false;
  if (env.ADMIN_PASSWORD_HASH?.trim()) {
    passwordMatches = await verifyPbkdf2Hash(password, env.ADMIN_PASSWORD_HASH.trim());
  } else if (env.ADMIN_PASSWORD) {
    const [pHashA, pHashB] = await Promise.all([
      sha256Bytes(env.ADMIN_PASSWORD),
      sha256Bytes(password),
    ]);
    passwordMatches = timingSafeEqualBytes(pHashA, pHashB);
  }

  if (!passwordMatches) return null;

  return {
    email: env.ADMIN_EMAIL!.trim(),
    full_name: env.ADMIN_NAME?.trim() || "Vandana Raghuvanshi",
    role: "OWNER",
  };
}

export function generateCsrfToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(24));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function createCsrfCookieHeader(token: string, isHttps: boolean): string {
  const secureFlag = isHttps ? "; Secure" : "";
  return `${CSRF_COOKIE_NAME}=${token}; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export async function createSessionCookieHeader(
  admin: AuthenticatedAdmin,
  env: CloudflareEnv,
  isHttps: boolean
): Promise<string> {
  const payload = {
    email: admin.email,
    full_name: admin.full_name,
    role: admin.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  };
  const encodedPayload = toBase64Url(encoder.encode(JSON.stringify(payload)));
  const signature = await signHmac(encodedPayload, env.SESSION_SECRET!);
  const token = `${encodedPayload}.${toBase64Url(signature)}`;
  const secureFlag = isHttps ? "; Secure" : "";
  return `${SESSION_COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${SESSION_TTL_SECONDS}${secureFlag}`;
}

export function clearSessionCookies(isHttps: boolean): string[] {
  const secureFlag = isHttps ? "; Secure" : "";
  return [
    `${SESSION_COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`,
    `${CSRF_COOKIE_NAME}=; Path=/; SameSite=Lax; Max-Age=0${secureFlag}`,
  ];
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  const map: Record<string, string> = {};
  if (!cookieHeader) return map;
  for (const part of cookieHeader.split(";")) {
    const eqIdx = part.indexOf("=");
    if (eqIdx > 0) {
      map[part.slice(0, eqIdx).trim()] = part.slice(eqIdx + 1).trim();
    }
  }
  return map;
}

export async function verifySessionRequest(
  request: Request,
  env: CloudflareEnv
): Promise<AuthenticatedAdmin | null> {
  if (!isWorkerAuthConfigured(env)) return null;

  const cookies = parseCookies(request.headers.get("cookie"));
  const token = cookies[SESSION_COOKIE_NAME];
  if (!token) return null;

  const dotIdx = token.indexOf(".");
  if (dotIdx <= 0) return null;

  const encodedPayload = token.slice(0, dotIdx);
  const encodedSig = token.slice(dotIdx + 1);
  const sigBytes = fromBase64Url(encodedSig);
  const payloadBytes = fromBase64Url(encodedPayload);
  if (!sigBytes || !payloadBytes) return null;

  const expectedSig = await signHmac(encodedPayload, env.SESSION_SECRET!);
  if (!timingSafeEqualBytes(sigBytes, expectedSig)) return null;

  try {
    const parsed = JSON.parse(decoder.decode(payloadBytes)) as {
      email?: string;
      full_name?: string;
      role?: "OWNER";
      exp?: number;
    };
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) return null;
    if (
      !parsed.email ||
      parsed.email.trim().toLowerCase() !== env.ADMIN_EMAIL!.trim().toLowerCase()
    ) {
      return null;
    }
    return {
      email: parsed.email,
      full_name: parsed.full_name || "Vandana Raghuvanshi",
      role: "OWNER",
    };
  } catch {
    return null;
  }
}

/**
 * Validates Origin/Referer host consistency and double-submit CSRF cookie vs X-CSRF-Token header.
 */
export function verifyCsrfRequest(request: Request): boolean {
  const url = new URL(request.url);
  const origin = request.headers.get("origin");
  if (origin) {
    try {
      const originUrl = new URL(origin);
      if (originUrl.host !== url.host) {
        return false;
      }
    } catch {
      return false;
    }
  }

  const cookies = parseCookies(request.headers.get("cookie"));
  const cookieToken = cookies[CSRF_COOKIE_NAME] || "";
  const headerToken = request.headers.get(CSRF_HEADER_NAME) || "";
  if (!cookieToken || !headerToken) return false;

  return timingSafeEqualBytes(encoder.encode(cookieToken), encoder.encode(headerToken));
}

export function extractClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return "unknown";
}

export async function checkLoginRateLimit(
  db: D1Database,
  ip: string,
  email: string
): Promise<{ allowed: boolean; retryAfterSeconds?: number }> {
  const key = `${ip}::${email.trim().toLowerCase()}`;
  const row = await db
    .prepare("SELECT * FROM login_attempts WHERE attempt_key = ?")
    .bind(key)
    .first<{
      failed_count: number;
      first_failed_at: string;
      locked_until: string | null;
    }>();

  if (!row) return { allowed: true };

  const now = Date.now();
  if (row.locked_until) {
    const lockedMs = new Date(row.locked_until).getTime();
    if (lockedMs > now) {
      return {
        allowed: false,
        retryAfterSeconds: Math.max(1, Math.ceil((lockedMs - now) / 1000)),
      };
    }
  }

  return { allowed: true };
}

export async function recordFailedLoginAttempt(
  db: D1Database,
  ip: string,
  email: string
): Promise<{ locked: boolean; retryAfterSeconds?: number }> {
  const key = `${ip}::${email.trim().toLowerCase()}`;
  const now = Date.now();
  const nowIso = new Date(now).toISOString();

  const existing = await db
    .prepare("SELECT * FROM login_attempts WHERE attempt_key = ?")
    .bind(key)
    .first<{ failed_count: number; first_failed_at: string }>();

  let nextCount = 1;
  let firstFailedIso = nowIso;

  if (existing) {
    const firstMs = new Date(existing.first_failed_at).getTime();
    if (now - firstMs <= LOGIN_WINDOW_MS) {
      nextCount = Number(existing.failed_count || 0) + 1;
      firstFailedIso = existing.first_failed_at;
    }
  }

  const locked = nextCount >= MAX_FAILED_LOGIN_ATTEMPTS;
  const lockedUntil = locked ? new Date(now + LOCKOUT_DURATION_MS).toISOString() : null;

  await db
    .prepare(
      `INSERT INTO login_attempts (attempt_key, failed_count, first_failed_at, locked_until, updated_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT(attempt_key) DO UPDATE SET
         failed_count = excluded.failed_count,
         first_failed_at = excluded.first_failed_at,
         locked_until = excluded.locked_until,
         updated_at = excluded.updated_at`
    )
    .bind(key, nextCount, firstFailedIso, lockedUntil, nowIso)
    .run();

  return locked
    ? { locked: true, retryAfterSeconds: Math.ceil(LOCKOUT_DURATION_MS / 1000) }
    : { locked: false };
}

export async function clearLoginRateLimit(
  db: D1Database,
  ip: string,
  email: string
): Promise<void> {
  const key = `${ip}::${email.trim().toLowerCase()}`;
  await db.prepare("DELETE FROM login_attempts WHERE attempt_key = ?").bind(key).run();
}
