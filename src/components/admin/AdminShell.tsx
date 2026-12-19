"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  CalendarClock,
  CalendarDays,
  CreditCard,
  ExternalLink,
  FileSpreadsheet,
  FileText,
  Globe,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Package,
  Palette,
  Receipt,
  Settings,
  Sparkles,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { BrandLogo } from "@/components/BrandLogo";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/leads", label: "Leads", icon: UserPlus },
  { href: "/admin/bookings", label: "Bookings", icon: CalendarDays },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/services", label: "Services", icon: Palette },
  { href: "/admin/packages", label: "Packages", icon: Package },
  { href: "/admin/invoices", label: "Invoices & Quotes", icon: FileText },
  { href: "/admin/finance", label: "Finance", icon: CreditCard },
  { href: "/admin/expenses", label: "Expenses", icon: Receipt },
  { href: "/admin/campaigns", label: "Campaigns", icon: Megaphone },
  { href: "/admin/content-calendar", label: "Content Calendar", icon: CalendarClock },
  { href: "/admin/whatsapp", label: "WhatsApp", icon: MessageCircle },
  { href: "/admin/seo", label: "Local SEO", icon: Globe },
  { href: "/admin/gallery", label: "Gallery & Reviews", icon: ImageIcon },
  { href: "/admin/analytics", label: "Analytics & CSV", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings & Cron", icon: Settings },
];

const MOBILE_PRIMARY_HREFS = new Set([
  "/admin",
  "/admin/leads",
  "/admin/bookings",
  "/admin/finance",
]);

function CloudflareSetupNotice() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F5] via-[#FDF2F3] to-[#F3DDE0] flex items-center justify-center p-4">
      <div className="admin-glass max-w-xl w-full rounded-3xl p-8 space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#FDF2F3] border border-[#C5A46D]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#A56970]">
          <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
          <span>Cloudflare Workers, D1 &amp; R2 Setup</span>
        </div>
        <h1 className="font-editorial text-3xl font-semibold text-[#3B2926]">
          Connect Your Cloudflare Workers &amp; D1 Backend
        </h1>
        <p className="text-sm text-[#6E5652] leading-relaxed">
          The full-stack admin portal runs inside <strong>Cloudflare Workers</strong> (via{" "}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">@opennextjs/cloudflare</code>) backed by{" "}
          <strong>Cloudflare D1</strong>, <strong>Cloudflare R2</strong>, and signed{" "}
          <code className="rounded bg-white px-1.5 py-0.5 text-xs">HttpOnly</code> session cookies.
        </p>
        <ol className="list-decimal pl-5 space-y-2 text-xs sm:text-sm text-[#3B2926]">
          <li>
            Create D1 + R2 (<code className="bg-white px-1.5 py-0.5 rounded">npx wrangler d1 create myblush-db</code>{" "}
            &amp; <code className="bg-white px-1.5 py-0.5 rounded">npx wrangler r2 bucket create myblush-media</code>), update{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">wrangler.jsonc</code>, and apply migrations{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">0001</code>,{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">0002</code>, and{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">0003</code>.
          </li>
          <li>
            Set Workers secrets: <code className="bg-white px-1.5 py-0.5 rounded">ADMIN_EMAIL</code>,{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">ADMIN_PASSWORD_HASH</code> (or{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">ADMIN_PASSWORD</code>), and{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">SESSION_SECRET</code>.
          </li>
          <li>
            Run <code className="bg-white px-1.5 py-0.5 rounded">npm run build:cf</code> and deploy via{" "}
            <code className="bg-white px-1.5 py-0.5 rounded">npx wrangler deploy</code>.
          </li>
        </ol>
        <div className="pt-2 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5]"
          >
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminLoginScreen() {
  const { signIn, authError, loading } = useAdminAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signIn(email, password);
    } catch {
      // authError state displays feedback
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F5] via-[#FDF2F3] to-[#F3DDE0] flex items-center justify-center p-4">
      <div className="admin-glass w-full max-w-md rounded-3xl p-7 sm:p-9 space-y-6 animate-fade-up">
        <div className="text-center space-y-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#3B2926] text-[#C5A46D] shadow-md">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            {BUSINESS_CONFIG.brandName}
          </p>
          <h1 className="font-editorial text-3xl font-semibold text-[#3B2926]">
            Owner Business Portal
          </h1>
          <p className="text-xs text-[#6E5652]">
            Protected by Cloudflare Workers, PBKDF2 Auth, CSRF &amp; Signed HttpOnly Sessions
          </p>
        </div>

        {authError && (
          <div
            className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-xs text-rose-900"
            role="alert"
          >
            {authError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@myblush.in"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-4 py-2.5 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-4 py-2.5 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full rounded-full bg-[#3B2926] py-3 text-sm font-semibold text-[#FFF9F5] shadow-md hover:bg-[#523A36] disabled:opacity-60 transition-all"
          >
            {submitting || loading ? "Verifying Access..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div className="pt-3 border-t border-[#E8BFC3]/50 text-center">
          <Link href="/" className="text-xs font-medium text-[#A56970] hover:underline">
            ← Back to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { configured, loading, adminUser, signOut } = useAdminAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isLoginRoute = pathname === "/admin/login";

  useEffect(() => {
    if (!configured || loading) return;
    if (!adminUser && !isLoginRoute) {
      router.replace("/admin/login");
    } else if (adminUser && isLoginRoute) {
      router.replace("/admin");
    }
  }, [adminUser, configured, isLoginRoute, loading, router]);

  if (!configured) {
    return <CloudflareSetupNotice />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <div className="text-center space-y-2">
          <Sparkles className="h-7 w-7 text-[#C5A46D] animate-pulse mx-auto" />
          <p className="text-sm text-[#6E5652]">Verifying admin session...</p>
        </div>
      </div>
    );
  }

  if (!adminUser) {
    return isLoginRoute ? <>{children}</> : <AdminLoginScreen />;
  }

  if (isLoginRoute) {
    return (
      <div className="min-h-screen bg-[#FFF9F5] flex items-center justify-center">
        <p className="text-sm text-[#6E5652]">Redirecting to dashboard...</p>
      </div>
    );
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname?.startsWith(href);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F5] via-[#FDF2F3]/70 to-[#F6E6E8] text-[#3B2926] flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-72 lg:flex-col lg:fixed lg:inset-y-0 bg-[#3B2926] text-[#FFF9F5] border-r border-[#C5A46D]/25 z-30">
        <div className="p-6 border-b border-[#FFF9F5]/10">
          <BrandLogo variant="light" />
          <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-[#C5A46D]">
            Business Management OS
          </p>
        </div>

        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1" aria-label="Admin sidebar">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-[#E8BFC3] text-[#3B2926] shadow-sm font-semibold"
                    : "text-[#FFF9F5]/80 hover:bg-[#FFF9F5]/10 hover:text-[#FFF9F5]"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#FFF9F5]/10 space-y-2.5">
          <div className="rounded-2xl bg-[#FFF9F5]/5 px-3.5 py-2.5 text-xs">
            <p className="font-semibold text-[#FFF9F5] truncate">{adminUser.full_name}</p>
            <p className="text-[#E8BFC3]/80 truncate text-[11px]">{adminUser.email}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C5A46D]/40 py-2 text-xs text-[#FFF9F5]/85 hover:bg-[#FFF9F5]/10"
            >
              <span>Public Site</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FFF9F5]/10 px-3 py-2 text-xs text-[#E8BFC3] hover:bg-[#FFF9F5]/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Top Header */}
      <header className="no-print lg:hidden sticky top-0 z-30 bg-[#3B2926] text-[#FFF9F5] px-4 py-3 flex items-center justify-between border-b border-[#C5A46D]/30">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open admin menu"
            className="rounded-xl p-1.5 text-[#E8BFC3] hover:bg-[#FFF9F5]/10"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-editorial text-lg font-semibold tracking-wide">
            MY BLUSH <span className="text-[#C5A46D] text-xs font-sans uppercase">Admin</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-1 rounded-full bg-[#FFF9F5]/10 px-3 py-1.5 text-xs text-[#E8BFC3]"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </header>

      {/* Mobile Slide-Over Drawer for All 11 Modules */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-50 bg-[#3B2926]/65 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <div
            className="h-full w-72 bg-[#3B2926] text-[#FFF9F5] p-5 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#FFF9F5]/10 mb-4">
                <span className="font-editorial text-xl font-semibold">All Modules</span>
                <button
                  type="button"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close drawer"
                  className="rounded-full p-1 text-[#E8BFC3]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="space-y-1">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className={`flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm ${
                        active
                          ? "bg-[#E8BFC3] text-[#3B2926] font-semibold"
                          : "text-[#FFF9F5]/85 hover:bg-[#FFF9F5]/10"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            <Link
              href="/"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl border border-[#C5A46D]/40 py-2.5 text-xs text-[#FFF9F5]"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" />
              <span>View Public Website</span>
            </Link>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-72 pb-24 lg:pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 sm:py-8">{children}</div>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile admin navigation"
        className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#3B2926]/95 backdrop-blur-md border-t border-[#C5A46D]/30 px-2 py-1.5 grid grid-cols-5 gap-1"
      >
        {NAV_ITEMS.filter((i) => MOBILE_PRIMARY_HREFS.has(i.href)).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-medium ${
                active ? "bg-[#E8BFC3] text-[#3B2926]" : "text-[#FFF9F5]/80"
              }`}
            >
              <Icon className="h-4 w-4 mb-0.5" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center justify-center rounded-xl py-1.5 text-[10px] font-medium text-[#E8BFC3]"
        >
          <Menu className="h-4 w-4 mb-0.5" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
