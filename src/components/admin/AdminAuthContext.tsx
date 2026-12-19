"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { AdminUserRecord } from "@/lib/admin/types";
import { readCsrfCookieToken } from "@/lib/admin/repository";

interface AdminAuthContextValue {
  configured: boolean;
  loading: boolean;
  adminUser: AdminUserRecord | null;
  authError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [configured, setConfigured] = useState(true);
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState<AdminUserRecord | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/auth/status", { credentials: "include" })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("Cloudflare Pages Functions API not reachable.");
        }
        return (await res.json()) as {
          configured: boolean;
          authenticated: boolean;
          admin: AdminUserRecord | null;
        };
      })
      .then((status) => {
        if (!active) return;
        setConfigured(Boolean(status.configured));
        setAdminUser(status.authenticated ? status.admin : null);
        setAuthError(null);
      })
      .catch(() => {
        if (!active) return;
        // Static-only local `next dev` without `wrangler pages dev` has no /api/* handler
        setConfigured(false);
        setAdminUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = (await res.json()) as { admin?: AdminUserRecord; error?: string };
      if (!res.ok || !data.admin) {
        throw new Error(data.error || "Invalid credentials.");
      }
      setAdminUser(data.admin);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Login failed.";
      setAuthError(msg);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = useCallback(async () => {
    const csrfToken = readCsrfCookieToken();
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "include",
      headers: csrfToken ? { "X-CSRF-Token": csrfToken } : {},
    }).catch(() => {});
    setAdminUser(null);
    setAuthError(null);
  }, []);

  return (
    <AdminAuthContext.Provider
      value={{
        configured,
        loading,
        adminUser,
        authError,
        signIn,
        signOut,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  }
  return ctx;
}
