"use client";

import type { ReactNode } from "react";
import { AlertCircle, Loader2, Sparkles, X } from "lucide-react";

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 animate-fade-up">
      <div>
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A56970]">
          <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
          <span>{eyebrow}</span>
        </span>
        <h1 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-1">
          {title}
        </h1>
        <p className="text-sm text-[#6E5652] mt-1 max-w-2xl">{subtitle}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
    </div>
  );
}

export function GlassCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`admin-glass rounded-3xl p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = "default",
}: {
  label: string;
  value: string;
  hint?: string;
  icon: ReactNode;
  tone?: "default" | "gold" | "rose" | "emerald" | "dark";
}) {
  const toneClasses: Record<typeof tone, string> = {
    default: "admin-glass text-[#3B2926]",
    gold: "admin-glass border-[#C5A46D]/50 text-[#3B2926]",
    rose: "bg-[#FDF2F3]/90 border border-[#E8BFC3] text-[#3B2926]",
    emerald: "bg-emerald-50/85 border border-emerald-200 text-[#1F3A2B]",
    dark: "bg-[#3B2926] border border-[#C5A46D]/40 text-[#FFF9F5] shadow-lg",
  };

  return (
    <div
      className={`rounded-3xl p-5 transition-all duration-300 hover:-translate-y-0.5 ${toneClasses[tone]}`}
    >
      <div className="flex items-start justify-between gap-3">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.16em] ${
            tone === "dark" ? "text-[#E8BFC3]" : "text-[#6E5652]"
          }`}
        >
          {label}
        </p>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-2xl shrink-0 ${
            tone === "dark"
              ? "bg-[#FFF9F5]/10 text-[#C5A46D]"
              : "bg-[#FDF2F3] text-[#A56970] border border-[#E8BFC3]/70"
          }`}
        >
          {icon}
        </div>
      </div>
      <p className="font-editorial text-3xl font-semibold mt-3 tracking-tight">{value}</p>
      {hint && (
        <p
          className={`text-xs mt-1.5 ${
            tone === "dark" ? "text-[#FFF9F5]/75" : "text-[#6E5652]"
          }`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}

const BADGE_STYLES: Record<string, string> = {
  NEW: "bg-amber-50 text-amber-800 border-amber-200",
  CONTACTED: "bg-sky-50 text-sky-800 border-sky-200",
  INTERESTED: "bg-purple-50 text-purple-800 border-purple-200",
  QUOTATION_SENT: "bg-indigo-50 text-indigo-800 border-indigo-200",
  CONVERTED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  LOST: "bg-stone-100 text-stone-600 border-stone-200",
  PENDING: "bg-amber-50 text-amber-800 border-amber-200",
  CONFIRMED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  COMPLETED: "bg-[#3B2926] text-[#FFF9F5] border-[#3B2926]",
  CANCELLED: "bg-rose-50 text-rose-800 border-rose-200",
  RESCHEDULED: "bg-indigo-50 text-indigo-800 border-indigo-200",
  DRAFT: "bg-stone-100 text-stone-700 border-stone-200",
  SENT: "bg-sky-50 text-sky-800 border-sky-200",
  ACCEPTED: "bg-emerald-50 text-emerald-800 border-emerald-200",
  PAID: "bg-emerald-100 text-emerald-900 border-emerald-300",
  ACTIVE: "bg-emerald-50 text-emerald-800 border-emerald-200",
  PLANNED: "bg-amber-50 text-amber-800 border-amber-200",
  PAUSED: "bg-stone-100 text-stone-700 border-stone-200",
  IDEA: "bg-stone-100 text-stone-700 border-stone-200",
  DRAFTED: "bg-amber-50 text-amber-800 border-amber-200",
  SCHEDULED: "bg-sky-50 text-sky-800 border-sky-200",
  PUBLISHED: "bg-emerald-50 text-emerald-800 border-emerald-200",
};

export function StatusBadge({ status }: { status: string }) {
  const cls = BADGE_STYLES[status] || "bg-[#FDF2F3] text-[#3B2926] border-[#E8BFC3]";
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${cls}`}
    >
      {status.replace(/_/g, " ")}
    </span>
  );
}

export function LoadingState({
  message = "Loading live data from Cloudflare D1...",
}: {
  message?: string;
}) {
  return (
    <div className="admin-glass rounded-3xl p-12 text-center flex flex-col items-center justify-center gap-3">
      <Loader2 className="h-7 w-7 animate-spin text-[#A56970]" aria-hidden="true" />
      <p className="text-sm text-[#6E5652]">{message}</p>
    </div>
  );
}

export function ErrorBanner({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div
      className="rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3.5 text-sm text-rose-900 flex flex-wrap items-center justify-between gap-3 mb-5"
      role="alert"
    >
      <div className="flex items-start gap-2.5">
        <AlertCircle className="h-4 w-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="rounded-full bg-rose-900 px-3.5 py-1 text-xs font-semibold text-white hover:bg-rose-800"
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="admin-glass rounded-3xl p-10 text-center max-w-xl mx-auto">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FDF2F3] text-[#A56970] border border-[#E8BFC3]">
        {icon}
      </div>
      <h3 className="font-editorial text-2xl font-semibold text-[#3B2926] mt-4">{title}</h3>
      <p className="text-sm text-[#6E5652] mt-2 leading-relaxed">{description}</p>
      {action && <div className="mt-5 flex justify-center">{action}</div>}
    </div>
  );
}

export function ModalDialog({
  open,
  title,
  onClose,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;

  return (
    <div
      className="no-print animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#3B2926]/65 backdrop-blur-sm p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className={`animate-modal-in relative w-full ${maxWidth} rounded-3xl bg-[#FFF9F5] border border-[#C5A46D]/40 p-6 sm:p-7 shadow-2xl my-8`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#E8BFC3]/60 mb-5">
          <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full p-1.5 text-[#6E5652] hover:bg-[#FDF2F3] hover:text-[#3B2926]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
