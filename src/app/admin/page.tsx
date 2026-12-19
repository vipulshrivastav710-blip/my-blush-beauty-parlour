"use client";

import { useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Clock,
  CreditCard,
  IndianRupee,
  RefreshCw,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  fetchOverviewMetrics,
  listExpenses,
  listLeads,
  listPayments,
} from "@/lib/admin/repository";
import type {
  ExpenseRecord,
  LeadRecord,
  OverviewMetrics,
  PaymentRecord,
} from "@/lib/admin/types";
import { formatDateShort, formatInr } from "@/lib/admin/utils";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  PageHeader,
  StatCard,
  StatusBadge,
} from "@/components/admin/AdminUi";
import {
  HorizontalBreakdownBars,
  RevenueExpenseBarChart,
} from "@/components/admin/AdminCharts";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

type OverviewBundle = {
  metrics: OverviewMetrics | null;
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  leads: LeadRecord[];
};

const INITIAL_BUNDLE: OverviewBundle = {
  metrics: null,
  payments: [],
  expenses: [],
  leads: [],
};

export default function AdminOverviewPage() {
  const fetcher = useCallback(async (): Promise<OverviewBundle> => {
    const [ov, payRows, expRows, leadRows] = await Promise.all([
      fetchOverviewMetrics(),
      listPayments(),
      listExpenses(),
      listLeads(),
    ]);
    return { metrics: ov, payments: payRows, expenses: expRows, leads: leadRows };
  }, []);

  const { data, loading, error, reload: loadData } = useAdminQuery(fetcher, INITIAL_BUNDLE);
  const { metrics, payments, expenses, leads } = data;

  const monthlySeries = useMemo(() => {
    const months: Array<{ key: string; label: string; income: number; expense: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const label = d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });
      const income = payments
        .filter((p) => p.payment_date.startsWith(key))
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      const expense = expenses
        .filter((e) => e.expense_date.startsWith(key))
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);
      months.push({ key, label, income, expense });
    }
    return months;
  }, [payments, expenses]);

  const cityLeadBreakdown = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of leads) {
      const city = l.city || "Other";
      map.set(city, (map.get(city) || 0) + 1);
    }
    return Array.from(map.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }, [leads]);

  return (
    <div>
      <PageHeader
        eyebrow="Live Business Intelligence"
        title="MY BLUSH Executive Overview"
        subtitle="Real-time metrics computed strictly from your Supabase customers, leads, bookings, recorded payments, and expenses."
        actions={
          <>
            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/50 bg-white px-4 py-2 text-xs font-semibold text-[#3B2926] hover:bg-[#FDF2F3]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5] hover:bg-[#523A36]"
            >
              <span>Manage Bookings</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading || !metrics ? (
        <LoadingState />
      ) : (
        <div className="space-y-6">
          {/* Primary KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            <StatCard
              label="Total Customers"
              value={String(metrics.totalCustomers)}
              hint="Verified CRM profiles"
              icon={<Users className="h-4 w-4" />}
            />
            <StatCard
              label="New Enquiries"
              value={String(metrics.newEnquiries)}
              hint={`${leads.length} total leads`}
              icon={<UserPlus className="h-4 w-4" />}
              tone="rose"
            />
            <StatCard
              label="Confirmed Bookings"
              value={String(metrics.confirmedBookings)}
              hint={`${metrics.pendingBookings} pending confirmation`}
              icon={<CalendarCheck2 className="h-4 w-4" />}
              tone="gold"
            />
            <StatCard
              label="Pending Bookings"
              value={String(metrics.pendingBookings)}
              hint="Awaiting confirmation"
              icon={<Clock className="h-4 w-4" />}
            />
            <StatCard
              label="Lead Conversion"
              value={`${metrics.leadConversionRate}%`}
              hint="Converted vs total leads"
              icon={<UserCheck className="h-4 w-4" />}
              tone="emerald"
            />
          </div>

          {/* Financial KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Monthly Revenue"
              value={formatInr(metrics.monthlyRevenue)}
              hint="Actual recorded payments this month"
              icon={<IndianRupee className="h-4 w-4" />}
              tone="dark"
            />
            <StatCard
              label="Pending Payments"
              value={formatInr(metrics.pendingPayments)}
              hint="Outstanding across active bookings"
              icon={<CreditCard className="h-4 w-4" />}
              tone="rose"
            />
            <StatCard
              label="Monthly Expenses"
              value={formatInr(metrics.monthlyExpenses)}
              hint="Cosmetics, travel & studio"
              icon={<Wallet className="h-4 w-4" />}
            />
            <StatCard
              label="Net Business Income"
              value={formatInr(metrics.netBusinessIncome)}
              hint="Monthly revenue minus expenses"
              icon={<TrendingUp className="h-4 w-4" />}
              tone={metrics.netBusinessIncome >= 0 ? "emerald" : "rose"}
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <GlassCard className="lg:col-span-8">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                    6-Month Revenue vs Expenses
                  </h2>
                  <p className="text-xs text-[#6E5652]">
                    Based strictly on recorded entries in Payments &amp; Expenses
                  </p>
                </div>
                <Link
                  href="/admin/finance"
                  className="text-xs font-semibold text-[#A56970] hover:underline"
                >
                  Open Finance →
                </Link>
              </div>
              <RevenueExpenseBarChart data={monthlySeries} />
            </GlassCard>

            <GlassCard className="lg:col-span-4">
              <div className="flex items-center justify-between gap-4 mb-4">
                <div>
                  <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                    Enquiries by City
                  </h2>
                  <p className="text-xs text-[#6E5652]">Local SEO demand across Malwa</p>
                </div>
                <Link
                  href="/admin/leads"
                  className="text-xs font-semibold text-[#A56970] hover:underline"
                >
                  All Leads →
                </Link>
              </div>
              <HorizontalBreakdownBars
                items={cityLeadBreakdown}
                formatValue={(v) => `${v} lead${v === 1 ? "" : "s"}`}
              />
            </GlassCard>
          </div>

          {/* Upcoming Appointments */}
          <GlassCard>
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  Upcoming Appointments
                </h2>
                <p className="text-xs text-[#6E5652]">
                  Confirmed, pending, and rescheduled appointments from today onward
                </p>
              </div>
              <Link
                href="/admin/bookings"
                className="text-xs font-semibold text-[#A56970] hover:underline"
              >
                Open Calendar →
              </Link>
            </div>

            {metrics.upcomingAppointments.length === 0 ? (
              <p className="text-sm text-[#6E5652] py-6 text-center">
                No upcoming appointments scheduled yet. Create a booking from{" "}
                <Link href="/admin/bookings" className="text-[#A56970] underline">
                  Bookings
                </Link>{" "}
                or convert a lead.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8BFC3]/60 text-[11px] uppercase tracking-wider text-[#6E5652]">
                      <th className="py-2.5 pr-4">Date &amp; Time</th>
                      <th className="py-2.5 pr-4">Client</th>
                      <th className="py-2.5 pr-4">Service</th>
                      <th className="py-2.5 pr-4">City / Venue</th>
                      <th className="py-2.5 pr-4">Balance Due</th>
                      <th className="py-2.5">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8BFC3]/35">
                    {metrics.upcomingAppointments.map((b) => (
                      <tr key={b.id} className="hover:bg-[#FDF2F3]/50">
                        <td className="py-3 pr-4 whitespace-nowrap">
                          <span className="font-semibold text-[#3B2926]">
                            {formatDateShort(b.event_date)}
                          </span>
                          <span className="block text-xs text-[#6E5652]">
                            {b.event_time.slice(0, 5)}
                          </span>
                        </td>
                        <td className="py-3 pr-4">
                          <span className="font-medium text-[#3B2926]">
                            {b.customer?.name || "Client"}
                          </span>
                          {b.customer?.phone && (
                            <span className="block text-xs text-[#6E5652]">
                              {b.customer.phone}
                            </span>
                          )}
                        </td>
                        <td className="py-3 pr-4">{b.service_name}</td>
                        <td className="py-3 pr-4 text-xs text-[#6E5652]">
                          {b.city}
                          {b.event_location ? ` — ${b.event_location}` : ""}
                        </td>
                        <td className="py-3 pr-4 font-semibold text-[#3B2926]">
                          {formatInr(b.remaining_amount)}
                        </td>
                        <td className="py-3">
                          <StatusBadge status={b.status} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
