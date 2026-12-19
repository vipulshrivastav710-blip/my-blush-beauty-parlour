import type { BookingRecord, ExpenseRecord, PaymentRecord } from "@/lib/admin/types";

export function formatInr(amount: number | null | undefined): string {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatDateShort(dateStr: string | null | undefined): string {
  if (!dateStr) return "—";
  const parsed = new Date(dateStr.includes("T") ? dateStr : `${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function getCurrentMonthPrefix(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
}

export function sanitizeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? "" : String(value);
  // Mitigate spreadsheet formula injection when opened in Excel/Sheets
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

export function buildCsvString(headers: string[], rows: Array<Array<unknown>>): string {
  const headerLine = headers.map(sanitizeCsvCell).join(",");
  const dataLines = rows.map((row) => row.map(sanitizeCsvCell).join(","));
  return [headerLine, ...dataLines].join("\r\n");
}

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<unknown>>): void {
  const csv = buildCsvString(headers, rows);
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseTimeToMinutes(timeStr: string): number {
  const [hoursStr = "0", minutesStr = "0"] = timeStr.split(":");
  return Number(hoursStr) * 60 + Number(minutesStr);
}

const ACTIVE_BOOKING_STATUSES = new Set(["PENDING", "CONFIRMED", "RESCHEDULED"]);

/**
 * Checks if a candidate booking slot overlaps an active booking within +/- 90 minutes
 * on the same event date (matching the PostgreSQL prevent_double_booking trigger).
 */
export function findBookingConflict(
  existingBookings: BookingRecord[],
  candidate: { id?: string; event_date: string; event_time: string; status: string },
  windowMinutes = 90
): BookingRecord | null {
  if (!ACTIVE_BOOKING_STATUSES.has(candidate.status)) {
    return null;
  }

  const candidateMinutes = parseTimeToMinutes(candidate.event_time);

  return (
    existingBookings.find((b) => {
      if (candidate.id && b.id === candidate.id) return false;
      if (!ACTIVE_BOOKING_STATUSES.has(b.status)) return false;
      if (b.event_date !== candidate.event_date) return false;
      const existingMinutes = parseTimeToMinutes(b.event_time);
      return Math.abs(existingMinutes - candidateMinutes) < windowMinutes;
    }) || null
  );
}

export function computeBookingPaidAndRemaining(
  booking: Pick<BookingRecord, "id" | "package_price" | "status">,
  payments: Pick<PaymentRecord, "booking_id" | "amount">[]
): { paid: number; remaining: number } {
  const paid = payments
    .filter((p) => p.booking_id === booking.id)
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  if (booking.status === "CANCELLED") {
    return { paid, remaining: 0 };
  }

  return {
    paid,
    remaining: Math.max(Number(booking.package_price || 0) - paid, 0),
  };
}

export function computeMonthlyFinancialSummary(
  payments: PaymentRecord[],
  expenses: ExpenseRecord[],
  bookings: BookingRecord[],
  monthPrefix = getCurrentMonthPrefix()
) {
  const monthlyIncome = payments
    .filter((p) => p.payment_date.startsWith(monthPrefix))
    .reduce((sum, p) => sum + Number(p.amount || 0), 0);

  const monthlyExpenses = expenses
    .filter((e) => e.expense_date.startsWith(monthPrefix))
    .reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const totalIncome = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount || 0), 0);

  const outstandingBalance = bookings
    .filter((b) => b.status !== "CANCELLED")
    .reduce((sum, b) => {
      const { remaining } = computeBookingPaidAndRemaining(b, payments);
      return sum + remaining;
    }, 0);

  return {
    monthlyIncome,
    monthlyExpenses,
    monthlyNetProfit: monthlyIncome - monthlyExpenses,
    totalIncome,
    totalExpenses,
    totalNetProfit: totalIncome - totalExpenses,
    outstandingBalance,
  };
}

export function fillWhatsAppTemplate(
  template: string,
  variables: Record<string, string | number | null | undefined>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    const val = variables[key];
    return val !== undefined && val !== null && String(val).trim() !== ""
      ? String(val).trim()
      : `[${key}]`;
  });
}

export function generateDocumentNumber(docType: "QUOTATION" | "INVOICE"): string {
  const prefix = docType === "INVOICE" ? "INV" : "QTN";
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MB-${prefix}-${y}${m}${d}-${rand}`;
}

export function normalizeIndianPhoneForWhatsApp(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  return digits;
}

export function buildCustomerWhatsAppUrl(phone: string, message: string): string {
  const normalized = normalizeIndianPhoneForWhatsApp(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message.trim())}`;
}
