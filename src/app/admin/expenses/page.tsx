"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Download, Plus, Receipt, Trash2, Wallet } from "lucide-react";
import { createExpense, deleteExpense, listExpenses } from "@/lib/admin/repository";
import type { ExpenseCategory, ExpenseRecord, PaymentMethod } from "@/lib/admin/types";
import {
  downloadCsv,
  formatDateShort,
  formatInr,
  getCurrentMonthPrefix,
} from "@/lib/admin/utils";
import {
  EmptyState,
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
  StatCard,
} from "@/components/admin/AdminUi";
import { HorizontalBreakdownBars } from "@/components/admin/AdminCharts";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const CATEGORIES: ExpenseCategory[] = [
  "COSMETICS",
  "TRAVEL",
  "EQUIPMENT",
  "MARKETING",
  "STUDIO",
  "OTHER",
];

const PAYMENT_METHODS: PaymentMethod[] = ["UPI", "CASH", "BANK_TRANSFER", "OTHER"];

export default function AdminExpensesPage() {
  const fetcher = useCallback(() => listExpenses(), []);
  const { data: expenses, loading, error, setError, reload: loadData } = useAdminQuery<
    ExpenseRecord[]
  >(fetcher, []);

  const [selectedMonth, setSelectedMonth] = useState(() => getCurrentMonthPrefix());
  const [categoryFilter, setCategoryFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    category: "COSMETICS" as ExpenseCategory,
    amount: "",
    payment_method: "UPI" as PaymentMethod,
    expense_date: new Date().toISOString().slice(0, 10),
    vendor: "",
    notes: "",
  });

  const filteredExpenses = useMemo(() => {
    return expenses.filter((e) => {
      const monthMatch = !selectedMonth || e.expense_date.startsWith(selectedMonth);
      const catMatch = categoryFilter === "ALL" || e.category === categoryFilter;
      return monthMatch && catMatch;
    });
  }, [categoryFilter, expenses, selectedMonth]);

  const monthTotal = useMemo(
    () => filteredExpenses.reduce((sum, e) => sum + Number(e.amount || 0), 0),
    [filteredExpenses]
  );

  const categoryBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of filteredExpenses) {
      counts.set(item.category, (counts.get(item.category) || 0) + Number(item.amount || 0));
    }
    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [filteredExpenses]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createExpense({
        title: form.title.trim(),
        category: form.category,
        amount: Number(form.amount || 0),
        payment_method: form.payment_method,
        expense_date: form.expense_date,
        vendor: form.vendor.trim(),
        notes: form.notes.trim(),
      });
      setModalOpen(false);
      setForm({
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
      setError(err instanceof Error ? err.message : "Failed to save expense.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this expense record?")) return;
    try {
      await deleteExpense(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  const handleExport = () => {
    downloadCsv(
      `myblush-expenses-${selectedMonth || "all"}.csv`,
      ["Date", "Title", "Category", "Amount", "Method", "Vendor", "Notes"],
      filteredExpenses.map((e) => [
        e.expense_date,
        e.title,
        e.category,
        e.amount,
        e.payment_method,
        e.vendor,
        e.notes,
      ])
    );
  };

  return (
    <div>
      <PageHeader
        eyebrow="Studio Cost Control"
        title="Expenses"
        subtitle="Track cosmetics restocks, outstation travel, lighting equipment, and marketing spend."
        actions={
          <>
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              aria-label="Filter month"
              className="rounded-full border border-[#E8BFC3] bg-white px-4 py-2 text-xs font-medium"
            />
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8BFC3] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5] shadow-md hover:bg-[#523A36]"
            >
              <Plus className="h-4 w-4 text-[#C5A46D]" />
              <span>Log Expense</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingState />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              label="Period Expense Total"
              value={formatInr(monthTotal)}
              hint={`${filteredExpenses.length} recorded entries`}
              icon={<Receipt className="h-4 w-4" />}
              tone="dark"
            />
            <StatCard
              label="Top Spend Category"
              value={categoryBreakdown[0]?.label || "None"}
              hint={
                categoryBreakdown[0] ? formatInr(categoryBreakdown[0].value) : "No expenses yet"
              }
              icon={<Wallet className="h-4 w-4" />}
              tone="rose"
            />
            <StatCard
              label="All-Time Entries"
              value={String(expenses.length)}
              hint="Stored permanently in D1"
              icon={<Receipt className="h-4 w-4" />}
              tone="gold"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard>
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-3">
                Spend by Category
              </h2>
              <HorizontalBreakdownBars
                items={categoryBreakdown}
                formatValue={(val) => formatInr(val)}
              />
            </GlassCard>

            <GlassCard className="lg:col-span-2 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  Expense Ledger
                </h2>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-full border border-[#E8BFC3] bg-white px-3.5 py-1.5 text-xs"
                >
                  <option value="ALL">All Categories</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {filteredExpenses.length === 0 ? (
                <EmptyState
                  icon={<Receipt className="h-6 w-6" />}
                  title="No expenses for selected filter"
                  description="Log cosmetics purchases, travel conveyance, or studio expenses."
                />
              ) : (
                <div className="space-y-2.5">
                  {filteredExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#FFF9F5]/85 border border-[#E8BFC3]/50 p-3.5"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#3B2926]">{exp.title}</p>
                        <p className="text-xs text-[#6E5652]">
                          {exp.category} · {exp.payment_method} · {formatDateShort(exp.expense_date)}
                          {exp.vendor ? ` · ${exp.vendor}` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-semibold text-[#3B2926]">
                          {formatInr(exp.amount)}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDelete(exp.id)}
                          aria-label={`Delete ${exp.title}`}
                          className="rounded-full p-1.5 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        </div>
      )}

      <ModalDialog open={modalOpen} title="Log Business Expense" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Expense Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., MAC & Huda Bridal Kit Restock"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((f) => ({ ...f, category: e.target.value as ExpenseCategory }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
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
                required
                min={1}
                value={form.amount}
                onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Payment Method
              </label>
              <select
                value={form.payment_method}
                onChange={(e) =>
                  setForm((f) => ({ ...f, payment_method: e.target.value as PaymentMethod }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Date *
              </label>
              <input
                type="date"
                required
                value={form.expense_date}
                onChange={(e) => setForm((f) => ({ ...f, expense_date: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Vendor / Notes
            </label>
            <input
              type="text"
              value={form.vendor}
              onChange={(e) => setForm((f) => ({ ...f, vendor: e.target.value }))}
              placeholder="Shop or vendor name"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm mb-2"
            />
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Optional notes"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5] disabled:opacity-60"
            >
              {saving ? "Saving..." : "Save Expense"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
