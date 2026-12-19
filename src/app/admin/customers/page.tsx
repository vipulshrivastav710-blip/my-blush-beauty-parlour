"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  Download,
  Edit2,
  History,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  Users,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  createCustomer,
  deleteCustomer,
  listBookings,
  listCustomers,
  listPayments,
  updateCustomer,
} from "@/lib/admin/repository";
import type {
  BookingRecord,
  CustomerRecord,
  PaymentRecord,
} from "@/lib/admin/types";
import {
  buildCustomerWhatsAppUrl,
  downloadCsv,
  formatDateShort,
  formatInr,
} from "@/lib/admin/utils";
import {
  EmptyState,
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
  StatusBadge,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const EMPTY_FORM = {
  name: "",
  phone: "",
  email: "",
  city: "Nagda",
  birthday: "",
  notes: "",
  tagsText: "",
};

type CustomersBundle = {
  customers: CustomerRecord[];
  bookings: BookingRecord[];
  payments: PaymentRecord[];
};

const INITIAL_BUNDLE: CustomersBundle = {
  customers: [],
  bookings: [],
  payments: [],
};

export default function AdminCustomersPage() {
  const fetcher = useCallback(async (): Promise<CustomersBundle> => {
    const [cRows, bRows, pRows] = await Promise.all([
      listCustomers(),
      listBookings(),
      listPayments(),
    ]);
    return { customers: cRows, bookings: bRows, payments: pRows };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { customers, bookings, payments } = data;

  const [search, setSearch] = useState("");
  const [cityFilter, setCityFilter] = useState("ALL");
  const [tagFilter, setTagFilter] = useState("ALL");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const [historyCustomer, setHistoryCustomer] = useState<CustomerRecord | null>(null);

  const spendingByCustomer = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of payments) {
      map.set(p.customer_id, (map.get(p.customer_id) || 0) + Number(p.amount || 0));
    }
    return map;
  }, [payments]);

  const bookingCountByCustomer = useMemo(() => {
    const map = new Map<string, number>();
    for (const b of bookings) {
      map.set(b.customer_id, (map.get(b.customer_id) || 0) + 1);
    }
    return map;
  }, [bookings]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    for (const c of customers) {
      for (const t of c.tags || []) {
        if (t.trim()) set.add(t.trim());
      }
    }
    return Array.from(set).sort();
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return customers.filter((c) => {
      if (cityFilter !== "ALL" && c.city !== cityFilter) return false;
      if (tagFilter !== "ALL" && !(c.tags || []).includes(tagFilter)) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        (c.email || "").toLowerCase().includes(q) ||
        c.city.toLowerCase().includes(q)
      );
    });
  }, [customers, search, cityFilter, tagFilter]);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (c: CustomerRecord) => {
    setEditingId(c.id);
    setForm({
      name: c.name,
      phone: c.phone,
      email: c.email || "",
      city: c.city,
      birthday: c.birthday || "",
      notes: c.notes || "",
      tagsText: (c.tags || []).join(", "),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        city: form.city.trim() || "Nagda",
        birthday: form.birthday ? form.birthday : null,
        notes: form.notes.trim(),
        tags: form.tagsText
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
      };

      if (editingId) {
        await updateCustomer(editingId, payload);
      } else {
        await createCustomer(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save customer.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c: CustomerRecord) => {
    if (!window.confirm(`Delete customer "${c.name}"? Customers with bookings/payments cannot be deleted.`)) {
      return;
    }
    setError(null);
    try {
      await deleteCustomer(c.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete customer.");
    }
  };

  const handleExportCsv = () => {
    downloadCsv(
      `myblush-customers-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Name", "Phone", "Email", "City", "Birthday", "Bookings", "Total Spending (INR)", "Tags", "Notes"],
      filteredCustomers.map((c) => [
        c.name,
        c.phone,
        c.email || "",
        c.city,
        c.birthday || "",
        bookingCountByCustomer.get(c.id) || 0,
        spendingByCustomer.get(c.id) || 0,
        (c.tags || []).join("; "),
        c.notes || "",
      ])
    );
  };

  const historyBookings = useMemo(() => {
    if (!historyCustomer) return [];
    return bookings.filter((b) => b.customer_id === historyCustomer.id);
  }, [bookings, historyCustomer]);

  return (
    <div>
      <PageHeader
        eyebrow="Module 2 • Customer CRM"
        title="Client Profiles & Spending"
        subtitle="Manage client records, birthdays, tags, booking history, and verified spending totals from recorded payments."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/60 bg-white px-4 py-2 text-xs font-semibold text-[#3B2926] hover:bg-[#FDF2F3]"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5] hover:bg-[#523A36]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Customer</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {/* Search & Filter Bar */}
      <GlassCard className="mb-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <Search className="h-4 w-4 text-[#6E5652] absolute left-3.5 top-3" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, phone, email, or city..."
              className="w-full rounded-xl border border-[#E8BFC3] bg-white pl-10 pr-4 py-2 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none"
            />
          </div>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            aria-label="Filter by city"
            className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm text-[#3B2926]"
          >
            <option value="ALL">All Cities</option>
            {BUSINESS_CONFIG.targetCities.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
          <select
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            aria-label="Filter by tag"
            className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm text-[#3B2926]"
          >
            <option value="ALL">All Tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                {tag}
              </option>
            ))}
          </select>
        </div>
      </GlassCard>

      {loading ? (
        <LoadingState />
      ) : filteredCustomers.length === 0 ? (
        <EmptyState
          icon={<Users className="h-6 w-6" />}
          title="No Customers Found"
          description="Add your first client profile or convert an incoming website lead to start tracking booking history and spending."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5]"
            >
              Add First Customer
            </button>
          }
        />
      ) : (
        <GlassCard>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-[#E8BFC3]/60 text-[11px] uppercase tracking-wider text-[#6E5652]">
                  <th className="py-3 pr-4">Client</th>
                  <th className="py-3 pr-4">City &amp; Birthday</th>
                  <th className="py-3 pr-4">Tags</th>
                  <th className="py-3 pr-4">Bookings</th>
                  <th className="py-3 pr-4">Total Spending</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E8BFC3]/40">
                {filteredCustomers.map((c) => {
                  const spent = spendingByCustomer.get(c.id) || 0;
                  const bCount = bookingCountByCustomer.get(c.id) || 0;
                  return (
                    <tr key={c.id} className="hover:bg-[#FDF2F3]/50">
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#3B2926]">{c.name}</p>
                        <p className="text-xs text-[#6E5652]">{c.phone}</p>
                        {c.email && <p className="text-xs text-[#6E5652]">{c.email}</p>}
                      </td>
                      <td className="py-3.5 pr-4 text-xs">
                        <p className="font-medium text-[#3B2926]">{c.city}</p>
                        <p className="text-[#6E5652]">
                          {c.birthday ? `B'day: ${formatDateShort(c.birthday)}` : "—"}
                        </p>
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-wrap gap-1">
                          {(c.tags || []).length > 0 ? (
                            c.tags.map((t) => (
                              <span
                                key={t}
                                className="rounded-full bg-[#FDF2F3] border border-[#E8BFC3] px-2 py-0.5 text-[10px] font-medium text-[#A56970]"
                              >
                                {t}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-[#6E5652]">—</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs font-semibold text-[#3B2926]">
                        {bCount}
                      </td>
                      <td className="py-3.5 pr-4 font-semibold text-[#3B2926]">
                        {formatInr(spent)}
                      </td>
                      <td className="py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <a
                            href={buildCustomerWhatsAppUrl(
                              c.phone,
                              `Hello ${c.name} ji, warm greetings from MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi!`
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="WhatsApp Client"
                            className="rounded-full p-2 text-emerald-700 hover:bg-emerald-50"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </a>
                          <button
                            type="button"
                            onClick={() => setHistoryCustomer(c)}
                            title="Booking History"
                            className="rounded-full p-2 text-[#A56970] hover:bg-[#FDF2F3]"
                          >
                            <History className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(c)}
                            title="Edit Customer"
                            className="rounded-full p-2 text-[#3B2926] hover:bg-[#FDF2F3]"
                          >
                            <Edit2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDelete(c)}
                            title="Delete Customer"
                            className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </GlassCard>
      )}

      {/* Add / Edit Customer Modal */}
      <ModalDialog
        open={modalOpen}
        title={editingId ? "Edit Customer Profile" : "Add New Customer"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                Phone Number *
              </label>
              <input
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                Email
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                City
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {BUSINESS_CONFIG.targetCities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                Birthday
              </label>
              <input
                type="date"
                value={form.birthday}
                onChange={(e) => setForm({ ...form, birthday: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                Tags (comma separated)
              </label>
              <input
                type="text"
                value={form.tagsText}
                onChange={(e) => setForm({ ...form, tagsText: e.target.value })}
                placeholder="Bridal, VIP, Repeat Client"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
              Customer Notes
            </label>
            <textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              placeholder="Skin tone preferences, allergies, preferred style..."
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold text-[#6E5652]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5] disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update Customer" : "Create Customer"}
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Booking History Modal */}
      <ModalDialog
        open={Boolean(historyCustomer)}
        title={historyCustomer ? `${historyCustomer.name} — History` : ""}
        onClose={() => setHistoryCustomer(null)}
      >
        {historyCustomer && (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#FDF2F3] p-4 flex items-center justify-between text-xs">
              <span>
                Total Verified Spending:{" "}
                <strong className="text-[#3B2926]">
                  {formatInr(spendingByCustomer.get(historyCustomer.id) || 0)}
                </strong>
              </span>
              <span>
                Bookings: <strong>{historyBookings.length}</strong>
              </span>
            </div>

            {historyBookings.length === 0 ? (
              <p className="text-sm text-[#6E5652] py-4 text-center">
                No bookings recorded for this customer yet.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-80 overflow-y-auto">
                {historyBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#E8BFC3]/60 bg-white p-3.5 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#3B2926]">{b.service_name}</p>
                      <p className="text-[#6E5652]">
                        {formatDateShort(b.event_date)} at {b.event_time.slice(0, 5)} • {b.city}
                      </p>
                    </div>
                    <div className="text-right space-y-1">
                      <StatusBadge status={b.status} />
                      <p className="font-semibold text-[#3B2926]">{formatInr(b.package_price)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </ModalDialog>
    </div>
  );
}
