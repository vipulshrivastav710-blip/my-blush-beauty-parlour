"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  ArrowDownLeft,
  ArrowUpRight,
  CreditCard,
  Plus,
  Trash2,
  TrendingUp,
  Wallet,
} from "lucide-react";
import {
  createExpense,
  createPayment,
  deleteExpense,
  deletePayment,
  listBookings,
  listCustomers,
  listExpenses,
  listPayments,
} from "@/lib/admin/repository";
import type {
  BookingRecord,
  CustomerRecord,
  ExpenseCategory,
  ExpenseRecord,
  PaymentMethod,
  PaymentRecord,
  PaymentType,
} from "@/lib/admin/types";
import {
  computeBookingPaidAndRemaining,
  computeMonthlyFinancialSummary,
  formatDateShort,
  formatInr,
  getCurrentMonthPrefix,
} from "@/lib/admin/utils";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
  StatCard,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

type FinanceBundle = {
  payments: PaymentRecord[];
  expenses: ExpenseRecord[];
  bookings: BookingRecord[];
  customers: CustomerRecord[];
};

const INITIAL_BUNDLE: FinanceBundle = {
  payments: [],
  expenses: [],
  bookings: [],
  customers: [],
};

export default function AdminFinancePage() {
  const fetcher = useCallback(async (): Promise<FinanceBundle> => {
    const [pRows, eRows, bRows, cRows] = await Promise.all([
      listPayments(),
      listExpenses(),
      listBookings(),
      listCustomers(),
    ]);
    return { payments: pRows, expenses: eRows, bookings: bRows, customers: cRows };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { payments, expenses, bookings, customers } = data;

  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthPrefix());
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [payForm, setPayForm] = useState({
    customer_id: "",
    booking_id: "",
    amount: "",
    payment_method: "UPI" as PaymentMethod,
    payment_type: "ADVANCE" as PaymentType,
    payment_date: new Date().toISOString().slice(0, 10),
    reference_note: "",
  });

  const [expForm, setExpForm] = useState({
    title: "",
    category: "COSMETICS" as ExpenseCategory,
    amount: "",
    payment_method: "UPI" as PaymentMethod,
    expense_date: new Date().toISOString().slice(0, 10),
    vendor: "",
    notes: "",
  });

  const summary = useMemo(
    () => computeMonthlyFinancialSummary(payments, expenses, bookings, selectedMonth),
    [payments, expenses, bookings, selectedMonth]
  );

  const outstandingBookings = useMemo(() => {
    return bookings
      .filter((b) => b.status !== "CANCELLED")
      .map((b) => {
        const calc = computeBookingPaidAndRemaining(b, payments);
        return { booking: b, ...calc };
      })
      .filter((row) => row.remaining > 0);
  }, [bookings, payments]);

  const handleSavePayment = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createPayment({
        customer_id: payForm.customer_id,
        booking_id: payForm.booking_id || null,
        quotation_id: null,
        amount: Number(payForm.amount),
        payment_method: payForm.payment_method,
        payment_type: payForm.payment_type,
        payment_date: payForm.payment_date,
        reference_note: payForm.reference_note.trim(),
      });
      setPaymentModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record payment.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveExpense = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createExpense({
        title: expForm.title.trim(),
        category: expForm.category,
        amount: Number(expForm.amount),
        payment_method: expForm.payment_method,
        expense_date: expForm.expense_date,
        vendor: expForm.vendor.trim(),
        notes: expForm.notes.trim(),
      });
      setExpenseModalOpen(false);
      setExpForm({
        title: "",
        category: "COSMETICS",
        amount: "",
        payment_method: "UPI",
        expense_date: new Date().toISOString().slice(0, 10),
        vendor: "",
        notes: "",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to record expense.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 7 • Finance & Accounting"
        title="Payments, Outstanding Balances & Profit"
        subtitle="Every rupee received is backed by an actual Cash, UPI, or Bank payment entry. Advance balances and net profit are computed directly from ledger rows."
        actions={
          <>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Filter finance by month"
              className="rounded-full border border-[#E8BFC3] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
            />
            <button
              type="button"
              onClick={() => {
                setPayForm((p) => ({
                  ...p,
                  customer_id: customers[0]?.id || "",
                }));
                setPaymentModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Record Payment</span>
            </button>
            <button
              type="button"
              onClick={() => setExpenseModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Record Expense</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Monthly Income"
              value={formatInr(summary.monthlyIncome)}
              hint={`Total all-time: ${formatInr(summary.totalIncome)}`}
              icon={<ArrowDownLeft className="h-4 w-4" />}
              tone="dark"
            />
            <StatCard
              label="Monthly Expenses"
              value={formatInr(summary.monthlyExpenses)}
              hint={`Total all-time: ${formatInr(summary.totalExpenses)}`}
              icon={<ArrowUpRight className="h-4 w-4" />}
              tone="rose"
            />
            <StatCard
              label="Net Profit (Month)"
              value={formatInr(summary.monthlyNetProfit)}
              hint="Monthly income minus expenses"
              icon={<TrendingUp className="h-4 w-4" />}
              tone={summary.monthlyNetProfit >= 0 ? "emerald" : "rose"}
            />
            <StatCard
              label="Outstanding Payments"
              value={formatInr(summary.outstandingBalance)}
              hint={`${outstandingBookings.length} booking(s) with balance`}
              icon={<Wallet className="h-4 w-4" />}
              tone="gold"
            />
          </div>

          {/* Outstanding Balances */}
          <GlassCard>
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-3">
              Outstanding Booking Balances
            </h2>
            {outstandingBookings.length === 0 ? (
              <p className="text-sm text-[#6E5652] py-4">
                No outstanding balances on active bookings.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8BFC3]/60 text-[11px] uppercase tracking-wider text-[#6E5652]">
                      <th className="py-2 pr-4">Client</th>
                      <th className="py-2 pr-4">Service &amp; Date</th>
                      <th className="py-2 pr-4">Package</th>
                      <th className="py-2 pr-4">Paid</th>
                      <th className="py-2 pr-4">Remaining</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8BFC3]/40">
                    {outstandingBookings.map(({ booking, paid, remaining }) => (
                      <tr key={booking.id}>
                        <td className="py-3 pr-4 font-semibold text-[#3B2926]">
                          {booking.customer?.name || "Client"}
                        </td>
                        <td className="py-3 pr-4 text-xs text-[#6E5652]">
                          {booking.service_name} • {formatDateShort(booking.event_date)}
                        </td>
                        <td className="py-3 pr-4">{formatInr(booking.package_price)}</td>
                        <td className="py-3 pr-4 text-emerald-800">{formatInr(paid)}</td>
                        <td className="py-3 pr-4 font-semibold text-[#A56970]">
                          {formatInr(remaining)}
                        </td>
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() => {
                              setPayForm({
                                customer_id: booking.customer_id,
                                booking_id: booking.id,
                                amount: String(remaining),
                                payment_method: "UPI",
                                payment_type: "FINAL",
                                payment_date: new Date().toISOString().slice(0, 10),
                                reference_note: `Balance for ${booking.service_name}`,
                              });
                              setPaymentModalOpen(true);
                            }}
                            className="rounded-full bg-[#3B2926] px-3 py-1 text-[11px] font-semibold text-[#FFF9F5]"
                          >
                            Record Payment
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </GlassCard>

          {/* Ledgers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-3">
                Recorded Payments ({payments.length})
              </h2>
              {payments.length === 0 ? (
                <p className="text-sm text-[#6E5652] py-6 text-center">
                  No payments recorded yet.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto">
                  {payments.map((p) => (
                    <div
                      key={p.id}
                      className="rounded-2xl border border-[#E8BFC3]/60 bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#3B2926]">
                          {p.customer?.name || "Client"} •{" "}
                          <span className="text-emerald-800">{formatInr(p.amount)}</span>
                        </p>
                        <p className="text-[#6E5652]">
                          {formatDateShort(p.payment_date)} • {p.payment_method} • {p.payment_type}
                        </p>
                        {p.reference_note && (
                          <p className="text-[#6E5652]/80 mt-0.5">{p.reference_note}</p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("Remove this payment entry?")) return;
                          await deletePayment(p.id);
                          await loadData();
                        }}
                        aria-label="Delete payment"
                        className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            <GlassCard>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-3">
                Recorded Expenses ({expenses.length})
              </h2>
              {expenses.length === 0 ? (
                <p className="text-sm text-[#6E5652] py-6 text-center">
                  No expenses recorded yet.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-96 overflow-y-auto">
                  {expenses.map((ex) => (
                    <div
                      key={ex.id}
                      className="rounded-2xl border border-[#E8BFC3]/60 bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#3B2926]">
                          {ex.title} •{" "}
                          <span className="text-rose-700">{formatInr(ex.amount)}</span>
                        </p>
                        <p className="text-[#6E5652]">
                          {formatDateShort(ex.expense_date)} • {ex.category} • {ex.payment_method}
                          {ex.vendor ? ` • ${ex.vendor}` : ""}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!window.confirm("Delete this expense?")) return;
                          await deleteExpense(ex.id);
                          await loadData();
                        }}
                        aria-label="Delete expense"
                        className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      )}

      {/* Payment Modal */}
      <ModalDialog
        open={paymentModalOpen}
        title="Record Received Payment"
        onClose={() => setPaymentModalOpen(false)}
      >
        <form onSubmit={handleSavePayment} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Customer *
              </label>
              <select
                required
                value={payForm.customer_id}
                onChange={(e) => setPayForm({ ...payForm, customer_id: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="">Select customer...</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.phone})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Link Booking (Optional)
              </label>
              <select
                value={payForm.booking_id}
                onChange={(e) => {
                  const b = bookings.find((x) => x.id === e.target.value);
                  setPayForm({
                    ...payForm,
                    booking_id: e.target.value,
                    customer_id: b ? b.customer_id : payForm.customer_id,
                  });
                }}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="">General payment</option>
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.customer?.name || "Client"} — {b.service_name} ({b.event_date})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Amount (INR) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={payForm.amount}
                onChange={(e) => setPayForm({ ...payForm, amount: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Payment Date *
              </label>
              <input
                type="date"
                required
                value={payForm.payment_date}
                onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Payment Method
              </label>
              <select
                value={payForm.payment_method}
                onChange={(e) =>
                  setPayForm({ ...payForm, payment_method: e.target.value as PaymentMethod })
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Payment Type
              </label>
              <select
                value={payForm.payment_type}
                onChange={(e) =>
                  setPayForm({ ...payForm, payment_type: e.target.value as PaymentType })
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="ADVANCE">Advance</option>
                <option value="PARTIAL">Partial</option>
                <option value="FINAL">Final Settlement</option>
                <option value="INSTALLMENT">Installment</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Reference / Transaction Note
            </label>
            <input
              type="text"
              value={payForm.reference_note}
              onChange={(e) => setPayForm({ ...payForm, reference_note: e.target.value })}
              placeholder="UPI ref / receipt note"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPaymentModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold text-[#6E5652]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              <CreditCard className="h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Payment Entry"}</span>
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Expense Modal */}
      <ModalDialog
        open={expenseModalOpen}
        title="Record Business Expense"
        onClose={() => setExpenseModalOpen(false)}
      >
        <form onSubmit={handleSaveExpense} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Expense Title *
              </label>
              <input
                type="text"
                required
                value={expForm.title}
                onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                placeholder="e.g. Foundation & Brushes Restock"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={expForm.category}
                onChange={(e) =>
                  setExpForm({ ...expForm, category: e.target.value as ExpenseCategory })
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                <option value="COSMETICS">Cosmetics &amp; Skincare</option>
                <option value="TRAVEL">Outstation Travel</option>
                <option value="EQUIPMENT">Tools &amp; Equipment</option>
                <option value="MARKETING">Marketing &amp; Ads</option>
                <option value="STUDIO">Studio / Kit Care</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Amount (INR) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={expForm.amount}
                onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={expForm.expense_date}
                onChange={(e) => setExpForm({ ...expForm, expense_date: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Method
              </label>
              <select
                value={expForm.payment_method}
                onChange={(e) =>
                  setExpForm({ ...expForm, payment_method: e.target.value as PaymentMethod })
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                <option value="UPI">UPI</option>
                <option value="CASH">Cash</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="OTHER">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Vendor
              </label>
              <input
                type="text"
                value={expForm.vendor}
                onChange={(e) => setExpForm({ ...expForm, vendor: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setExpenseModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold text-[#6E5652]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
