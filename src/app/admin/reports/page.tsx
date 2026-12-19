"use client";

import { useCallback, useMemo, useState } from "react";
import { Download, Printer } from "lucide-react";
import {
  listBookings,
  listCustomers,
  listExpenses,
  listLeads,
  listPayments,
} from "@/lib/admin/repository";
import type {
  BookingRecord,
  CustomerRecord,
  ExpenseRecord,
  LeadRecord,
  PaymentRecord,
} from "@/lib/admin/types";
import {
  computeBookingPaidAndRemaining,
  downloadCsv,
  formatDateShort,
  formatInr,
} from "@/lib/admin/utils";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  PageHeader,
} from "@/components/admin/AdminUi";
import {
  HorizontalBreakdownBars,
  RevenueExpenseBarChart,
} from "@/components/admin/AdminCharts";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

type ReportType =
  | "revenue"
  | "bookings"
  | "customers"
  | "conversion"
  | "marketing"
  | "outstanding"
  | "expenses";

const REPORT_TABS: Array<{ key: ReportType; label: string }> = [
  { key: "revenue", label: "Monthly Revenue" },
  { key: "bookings", label: "Booking Report" },
  { key: "customers", label: "Customer Growth" },
  { key: "conversion", label: "Lead Conversion" },
  { key: "marketing", label: "Marketing Source" },
  { key: "outstanding", label: "Outstanding Payments" },
  { key: "expenses", label: "Expense Report" },
];

type ReportsBundle = {
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  bookings: BookingRecord[];
  customers: CustomerRecord[];
  leads: LeadRecord[];
};

const INITIAL_BUNDLE: ReportsBundle = {
  payments: [],
  expenses: [],
  bookings: [],
  customers: [],
  leads: [],
};

export default function AdminReportsPage() {
  const fetcher = useCallback(async (): Promise<ReportsBundle> => {
    const [pRows, eRows, bRows, cRows, lRows] = await Promise.all([
      listPayments(),
      listExpenses(),
      listBookings(),
      listCustomers(),
      listLeads(),
    ]);
    return { payments: pRows, expenses: eRows, bookings: bRows, customers: cRows, leads: lRows };
  }, []);

  const { data, loading, error, reload: loadData } = useAdminQuery(fetcher, INITIAL_BUNDLE);
  const { payments, expenses, bookings, customers, leads } = data;
  const [activeReport, setActiveReport] = useState<ReportType>("revenue");

  const monthlyRevenueRows = useMemo(() => {
    const map = new Map<string, { income: number; expense: number }>();
    for (const p of payments) {
      const m = p.payment_date.slice(0, 7);
      const cur = map.get(m) || { income: 0, expense: 0 };
      cur.income += Number(p.amount || 0);
      map.set(m, cur);
    }
    for (const e of expenses) {
      const m = e.expense_date.slice(0, 7);
      const cur = map.get(m) || { income: 0, expense: 0 };
      cur.expense += Number(e.amount || 0);
      map.set(m, cur);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, vals]) => ({
        month,
        income: vals.income,
        expense: vals.expense,
        net: vals.income - vals.expense,
      }));
  }, [payments, expenses]);

  const customerGrowthRows = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of customers) {
      const m = c.created_at.slice(0, 7);
      map.set(m, (map.get(m) || 0) + 1);
    }
    return Array.from(map.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([label, value]) => ({ label, value }));
  }, [customers]);

  const conversionRows = useMemo(() => {
    const statuses = ["NEW", "CONTACTED", "INTERESTED", "QUOTATION_SENT", "CONVERTED", "LOST"];
    return statuses.map((s) => ({
      label: s.replace(/_/g, " "),
      value: leads.filter((l) => l.status === s).length,
    }));
  }, [leads]);

  const marketingSourceRows = useMemo(() => {
    const map = new Map<string, { total: number; converted: number }>();
    for (const l of leads) {
      const src = l.source || "website";
      const cur = map.get(src) || { total: 0, converted: 0 };
      cur.total += 1;
      if (l.status === "CONVERTED") cur.converted += 1;
      map.set(src, cur);
    }
    return Array.from(map.entries()).map(([label, val]) => ({
      label,
      value: val.total,
      sublabel: `${val.converted} converted`,
    }));
  }, [leads]);

  const outstandingRows = useMemo(() => {
    return bookings
      .filter((b) => b.status !== "CANCELLED")
      .map((b) => {
        const { paid, remaining } = computeBookingPaidAndRemaining(b, payments);
        return { booking: b, paid, remaining };
      })
      .filter((r) => r.remaining > 0);
  }, [bookings, payments]);

  const expenseCategoryRows = useMemo(() => {
    const map = new Map<string, number>();
    for (const e of expenses) {
      map.set(e.category, (map.get(e.category) || 0) + Number(e.amount || 0));
    }
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  }, [expenses]);

  const handleExportCurrentCsv = () => {
    const today = new Date().toISOString().slice(0, 10);
    if (activeReport === "revenue") {
      downloadCsv(
        `myblush-monthly-revenue-${today}.csv`,
        ["Month", "Income (INR)", "Expenses (INR)", "Net Profit (INR)"],
        monthlyRevenueRows.map((r) => [r.month, r.income, r.expense, r.net])
      );
    } else if (activeReport === "bookings") {
      downloadCsv(
        `myblush-bookings-${today}.csv`,
        ["Date", "Time", "Customer", "Service", "City", "Package (INR)", "Advance (INR)", "Remaining (INR)", "Status"],
        bookings.map((b) => [
          b.event_date,
          b.event_time,
          b.customer?.name || "",
          b.service_name,
          b.city,
          b.package_price,
          b.advance_amount,
          b.remaining_amount,
          b.status,
        ])
      );
    } else if (activeReport === "customers") {
      downloadCsv(
        `myblush-customer-growth-${today}.csv`,
        ["Month", "New Customers"],
        customerGrowthRows.map((r) => [r.label, r.value])
      );
    } else if (activeReport === "conversion") {
      downloadCsv(
        `myblush-lead-conversion-${today}.csv`,
        ["Status", "Lead Count"],
        conversionRows.map((r) => [r.label, r.value])
      );
    } else if (activeReport === "marketing") {
      downloadCsv(
        `myblush-marketing-sources-${today}.csv`,
        ["Source", "Leads", "Notes"],
        marketingSourceRows.map((r) => [r.label, r.value, r.sublabel || ""])
      );
    } else if (activeReport === "outstanding") {
      downloadCsv(
        `myblush-outstanding-payments-${today}.csv`,
        ["Customer", "Phone", "Service", "Event Date", "Package (INR)", "Paid (INR)", "Remaining (INR)"],
        outstandingRows.map((r) => [
          r.booking.customer?.name || "",
          r.booking.customer?.phone || "",
          r.booking.service_name,
          r.booking.event_date,
          r.booking.package_price,
          r.paid,
          r.remaining,
        ])
      );
    } else {
      downloadCsv(
        `myblush-expenses-${today}.csv`,
        ["Date", "Title", "Category", "Method", "Vendor", "Amount (INR)"],
        expenses.map((e) => [e.expense_date, e.title, e.category, e.payment_method, e.vendor, e.amount])
      );
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 11 • Analytics & Exports"
        title="Business Reports & CSV Export"
        subtitle="Printable, exportable reports generated directly from your live Supabase records."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCurrentCsv}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Print Report</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <div className="no-print flex flex-wrap gap-2 mb-6">
        {REPORT_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveReport(t.key)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              activeReport === t.key
                ? "bg-[#3B2926] text-[#FFF9F5]"
                : "bg-white border border-[#E8BFC3] text-[#6E5652]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <GlassCard className="print-surface space-y-6">
          {activeReport === "revenue" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Monthly Revenue &amp; Net Profit Report
              </h2>
              <RevenueExpenseBarChart
                data={monthlyRevenueRows.slice(-6).map((r) => ({
                  label: r.month,
                  income: r.income,
                  expense: r.expense,
                }))}
              />
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8BFC3] text-xs uppercase text-[#6E5652]">
                    <th className="py-2">Month</th>
                    <th className="py-2">Income</th>
                    <th className="py-2">Expenses</th>
                    <th className="py-2">Net Profit</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8BFC3]/40">
                  {monthlyRevenueRows.map((r) => (
                    <tr key={r.month}>
                      <td className="py-2.5 font-semibold">{r.month}</td>
                      <td className="py-2.5">{formatInr(r.income)}</td>
                      <td className="py-2.5">{formatInr(r.expense)}</td>
                      <td className="py-2.5 font-semibold">{formatInr(r.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {activeReport === "bookings" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Booking Report ({bookings.length} total)
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8BFC3] text-xs uppercase text-[#6E5652]">
                      <th className="py-2">Date</th>
                      <th className="py-2">Client</th>
                      <th className="py-2">Service</th>
                      <th className="py-2">City</th>
                      <th className="py-2">Price</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8BFC3]/40">
                    {bookings.map((b) => (
                      <tr key={b.id}>
                        <td className="py-2">{formatDateShort(b.event_date)}</td>
                        <td className="py-2 font-medium">{b.customer?.name || "Client"}</td>
                        <td className="py-2">{b.service_name}</td>
                        <td className="py-2">{b.city}</td>
                        <td className="py-2">{formatInr(b.package_price)}</td>
                        <td className="py-2">{b.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeReport === "customers" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Customer Growth ({customers.length} total clients)
              </h2>
              <HorizontalBreakdownBars
                items={customerGrowthRows}
                formatValue={(v) => `${v} new client(s)`}
              />
            </>
          )}

          {activeReport === "conversion" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Lead Conversion Report ({leads.length} total leads)
              </h2>
              <HorizontalBreakdownBars
                items={conversionRows}
                formatValue={(v) => `${v} lead(s)`}
              />
            </>
          )}

          {activeReport === "marketing" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Marketing Source Report
              </h2>
              <HorizontalBreakdownBars
                items={marketingSourceRows}
                formatValue={(v) => `${v} lead(s)`}
              />
            </>
          )}

          {activeReport === "outstanding" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Outstanding Payment Report ({outstandingRows.length} bookings)
              </h2>
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8BFC3] text-xs uppercase text-[#6E5652]">
                    <th className="py-2">Client</th>
                    <th className="py-2">Service</th>
                    <th className="py-2">Date</th>
                    <th className="py-2">Package</th>
                    <th className="py-2">Paid</th>
                    <th className="py-2">Remaining</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8BFC3]/40">
                  {outstandingRows.map((r) => (
                    <tr key={r.booking.id}>
                      <td className="py-2 font-medium">{r.booking.customer?.name || "Client"}</td>
                      <td className="py-2">{r.booking.service_name}</td>
                      <td className="py-2">{formatDateShort(r.booking.event_date)}</td>
                      <td className="py-2">{formatInr(r.booking.package_price)}</td>
                      <td className="py-2">{formatInr(r.paid)}</td>
                      <td className="py-2 font-semibold text-[#A56970]">
                        {formatInr(r.remaining)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}

          {activeReport === "expenses" && (
            <>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Expense Report by Category ({expenses.length} entries)
              </h2>
              <HorizontalBreakdownBars items={expenseCategoryRows} formatValue={formatInr} />
            </>
          )}
        </GlassCard>
      )}
    </div>
  );
}
