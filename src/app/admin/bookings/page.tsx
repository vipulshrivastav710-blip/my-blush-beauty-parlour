"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Edit2,
  List,
  Plus,
  Trash2,
  XCircle,
} from "lucide-react";
import { BUSINESS_CONFIG, SERVICES } from "@/config/business";
import {
  createBooking,
  createPayment,
  deleteBooking,
  listBookings,
  listCustomers,
  listServicesCatalog,
  updateBooking,
} from "@/lib/admin/repository";
import type {
  BookingRecord,
  BookingStatus,
  CustomerRecord,
  PaymentMethod,
  ServiceCatalogRecord,
} from "@/lib/admin/types";
import {
  findBookingConflict,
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

const BOOKING_STATUSES: BookingStatus[] = [
  "PENDING",
  "CONFIRMED",
  "RESCHEDULED",
  "COMPLETED",
  "CANCELLED",
];

type BookingsBundle = {
  bookings: BookingRecord[];
  customers: CustomerRecord[];
  services: ServiceCatalogRecord[];
};

const INITIAL_BUNDLE: BookingsBundle = {
  bookings: [],
  customers: [],
  services: [],
};

export default function AdminBookingsPage() {
  const fetcher = useCallback(async (): Promise<BookingsBundle> => {
    const [bRows, cRows, sRows] = await Promise.all([
      listBookings(),
      listCustomers(),
      listServicesCatalog(),
    ]);
    return { bookings: bRows, customers: cRows, services: sRows };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { bookings, customers, services } = data;

  const [viewMode, setViewMode] = useState<"calendar" | "list">("calendar");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayIso, setSelectedDayIso] = useState<string>(
    () => new Date().toISOString().slice(0, 10)
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    customer_id: "",
    service_name: "Bridal Makeup",
    event_date: new Date().toISOString().slice(0, 10),
    event_time: "09:00",
    event_location: "",
    city: "Nagda",
    package_price: "0",
    status: "CONFIRMED" as BookingStatus,
    notes: "",
    recordInitialAdvance: false,
    initialAdvanceAmount: "",
    initialAdvanceMethod: "UPI" as PaymentMethod,
  });

  const serviceOptions = useMemo(() => {
    if (services.length > 0) return services.map((s) => s.name);
    return SERVICES.map((s) => s.title);
  }, [services]);

  const liveConflict = useMemo(() => {
    if (!modalOpen) return null;
    return findBookingConflict(bookings, {
      id: editingId || undefined,
      event_date: form.event_date,
      event_time: form.event_time,
      status: form.status,
    });
  }, [modalOpen, bookings, editingId, form.event_date, form.event_time, form.status]);

  const monthDays = useMemo(() => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDayWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ iso: string | null; day: number | null }> = [];
    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push({ iso: null, day: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
      cells.push({ iso, day });
    }
    return cells;
  }, [currentMonth]);

  const bookingsByDay = useMemo(() => {
    const map = new Map<string, BookingRecord[]>();
    for (const b of bookings) {
      const list = map.get(b.event_date) || [];
      list.push(b);
      map.set(b.event_date, list);
    }
    return map;
  }, [bookings]);

  const filteredList = useMemo(() => {
    return bookings.filter((b) => statusFilter === "ALL" || b.status === statusFilter);
  }, [bookings, statusFilter]);

  const selectedDayBookings = useMemo(() => {
    return bookingsByDay.get(selectedDayIso) || [];
  }, [bookingsByDay, selectedDayIso]);

  const openCreate = (dateIso = selectedDayIso) => {
    setEditingId(null);
    setForm({
      customer_id: customers[0]?.id || "",
      service_name: serviceOptions[0] || "Bridal Makeup",
      event_date: dateIso,
      event_time: "09:00",
      event_location: "",
      city: "Nagda",
      package_price: "0",
      status: "CONFIRMED",
      notes: "",
      recordInitialAdvance: false,
      initialAdvanceAmount: "",
      initialAdvanceMethod: "UPI",
    });
    setModalOpen(true);
  };

  const openEdit = (b: BookingRecord) => {
    setEditingId(b.id);
    setForm({
      customer_id: b.customer_id,
      service_name: b.service_name,
      event_date: b.event_date,
      event_time: b.event_time.slice(0, 5),
      event_location: b.event_location || "",
      city: b.city,
      package_price: String(b.package_price),
      status: b.status,
      notes: b.notes || "",
      recordInitialAdvance: false,
      initialAdvanceAmount: "",
      initialAdvanceMethod: "UPI",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.customer_id) {
      setError("Please select or create a customer before saving a booking.");
      return;
    }
    if (liveConflict) {
      setError(
        `Double booking conflict: ${liveConflict.customer?.name || "Another client"} already has ${liveConflict.service_name} at ${liveConflict.event_time.slice(0, 5)}.`
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const matchedService = services.find((s) => s.name === form.service_name);
      const payload = {
        customer_id: form.customer_id,
        service_id: matchedService?.id || null,
        service_name: form.service_name,
        event_date: form.event_date,
        event_time: form.event_time,
        event_location: form.event_location.trim(),
        city: form.city,
        package_price: Number(form.package_price || 0),
        status: form.status,
        notes: form.notes.trim(),
      };

      if (editingId) {
        await updateBooking(editingId, payload);
      } else {
        const created = await createBooking(payload);
        if (
          form.recordInitialAdvance &&
          Number(form.initialAdvanceAmount) > 0
        ) {
          await createPayment({
            customer_id: form.customer_id,
            booking_id: created.id,
            quotation_id: null,
            amount: Number(form.initialAdvanceAmount),
            payment_method: form.initialAdvanceMethod,
            payment_type: "ADVANCE",
            payment_date: new Date().toISOString().slice(0, 10),
            reference_note: `Initial advance for ${form.service_name}`,
          });
        }
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save booking.");
    } finally {
      setSaving(false);
    }
  };

  const quickStatus = async (b: BookingRecord, status: BookingStatus) => {
    setError(null);
    try {
      await updateBooking(b.id, { status });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update booking.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this booking?")) return;
    setError(null);
    try {
      await deleteBooking(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete booking.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 4 • Calendar & Scheduling"
        title="Booking Management"
        subtitle="Create, confirm, reschedule, or cancel bookings with automatic 90-minute double-booking protection and payment-backed advance balances."
        actions={
          <>
            <div className="inline-flex rounded-full border border-[#E8BFC3] bg-white p-1">
              <button
                type="button"
                onClick={() => setViewMode("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  viewMode === "calendar" ? "bg-[#3B2926] text-[#FFF9F5]" : "text-[#6E5652]"
                }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                <span>Calendar</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                  viewMode === "list" ? "bg-[#3B2926] text-[#FFF9F5]" : "text-[#6E5652]"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                <span>All List</span>
              </button>
            </div>
            <button
              type="button"
              onClick={() => openCreate(selectedDayIso)}
              className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5] hover:bg-[#523A36]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Booking</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : viewMode === "calendar" ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Monthly Calendar */}
          <GlassCard className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                {currentMonth.toLocaleDateString("en-IN", {
                  month: "long",
                  year: "numeric",
                })}
              </h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
                    )
                  }
                  aria-label="Previous month"
                  className="rounded-full border border-[#E8BFC3] bg-white p-2 hover:bg-[#FDF2F3]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCurrentMonth(
                      new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
                    )
                  }
                  aria-label="Next month"
                  className="rounded-full border border-[#E8BFC3] bg-white p-2 hover:bg-[#FDF2F3]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1.5 text-center text-[11px] font-semibold uppercase tracking-wider text-[#6E5652] mb-2">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {monthDays.map((cell, idx) => {
                if (!cell.iso || !cell.day) {
                  return <div key={`empty-${idx}`} className="h-20 rounded-2xl bg-transparent" />;
                }
                const dayBookings = bookingsByDay.get(cell.iso) || [];
                const activeCount = dayBookings.filter((b) => b.status !== "CANCELLED").length;
                const isSelected = selectedDayIso === cell.iso;

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => setSelectedDayIso(cell.iso!)}
                    className={`h-20 rounded-2xl border p-2 text-left flex flex-col justify-between transition-all ${
                      isSelected
                        ? "border-[#3B2926] bg-[#3B2926] text-[#FFF9F5] shadow-md"
                        : "border-[#E8BFC3]/60 bg-white/90 hover:border-[#C5A46D]"
                    }`}
                  >
                    <span className="text-xs font-semibold">{cell.day}</span>
                    {activeCount > 0 && (
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold truncate ${
                          isSelected
                            ? "bg-[#E8BFC3] text-[#3B2926]"
                            : "bg-[#FDF2F3] text-[#A56970]"
                        }`}
                      >
                        {activeCount} appt{activeCount > 1 ? "s" : ""}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* Daily Agenda */}
          <GlassCard className="lg:col-span-4">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                  Daily Schedule
                </p>
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  {formatDateShort(selectedDayIso)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => openCreate(selectedDayIso)}
                className="rounded-full bg-[#3B2926] px-3 py-1.5 text-xs font-semibold text-[#FFF9F5]"
              >
                + Add
              </button>
            </div>

            {selectedDayBookings.length === 0 ? (
              <p className="text-sm text-[#6E5652] py-8 text-center">
                No appointments scheduled for this date.
              </p>
            ) : (
              <div className="space-y-3">
                {selectedDayBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#E8BFC3] bg-white p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs font-semibold text-[#A56970]">
                          {b.event_time.slice(0, 5)} • {b.city}
                        </p>
                        <h3 className="font-editorial text-xl font-semibold text-[#3B2926]">
                          {b.customer?.name || "Client"}
                        </h3>
                        <p className="text-xs text-[#6E5652]">{b.service_name}</p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>

                    <div className="text-xs text-[#6E5652] flex justify-between pt-2 border-t border-[#E8BFC3]/40">
                      <span>Pkg: {formatInr(b.package_price)}</span>
                      <span>Adv: {formatInr(b.advance_amount)}</span>
                      <span className="font-semibold text-[#3B2926]">
                        Due: {formatInr(b.remaining_amount)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {b.status === "PENDING" && (
                        <button
                          type="button"
                          onClick={() => void quickStatus(b, "CONFIRMED")}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Confirm
                        </button>
                      )}
                      {b.status !== "CANCELLED" && (
                        <button
                          type="button"
                          onClick={() => void quickStatus(b, "CANCELLED")}
                          className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-800"
                        >
                          <XCircle className="h-3 w-3" /> Cancel
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEdit(b)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F3] px-2.5 py-1 text-[11px] font-semibold text-[#3B2926]"
                      >
                        <Edit2 className="h-3 w-3" /> Edit / Reschedule
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      ) : (
        <GlassCard>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              All Bookings ({filteredList.length})
            </h2>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-xs font-semibold"
            >
              <option value="ALL">All Statuses</option>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {filteredList.length === 0 ? (
            <EmptyState
              icon={<CalendarDays className="h-6 w-6" />}
              title="No Bookings Found"
              description="Create your first appointment to start tracking your calendar and payments."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E8BFC3]/60 text-[11px] uppercase tracking-wider text-[#6E5652]">
                    <th className="py-2.5 pr-4">Date &amp; Time</th>
                    <th className="py-2.5 pr-4">Customer</th>
                    <th className="py-2.5 pr-4">Service &amp; Venue</th>
                    <th className="py-2.5 pr-4">Package</th>
                    <th className="py-2.5 pr-4">Advance Paid</th>
                    <th className="py-2.5 pr-4">Remaining</th>
                    <th className="py-2.5 pr-4">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8BFC3]/40">
                  {filteredList.map((b) => (
                    <tr key={b.id} className="hover:bg-[#FDF2F3]/50">
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <p className="font-semibold text-[#3B2926]">
                          {formatDateShort(b.event_date)}
                        </p>
                        <p className="text-xs text-[#6E5652]">{b.event_time.slice(0, 5)}</p>
                      </td>
                      <td className="py-3 pr-4">
                        <p className="font-medium text-[#3B2926]">
                          {b.customer?.name || "Client"}
                        </p>
                        <p className="text-xs text-[#6E5652]">{b.customer?.phone || ""}</p>
                      </td>
                      <td className="py-3 pr-4 text-xs">
                        <p className="font-semibold text-[#3B2926]">{b.service_name}</p>
                        <p className="text-[#6E5652]">
                          {b.city}
                          {b.event_location ? ` — ${b.event_location}` : ""}
                        </p>
                      </td>
                      <td className="py-3 pr-4">{formatInr(b.package_price)}</td>
                      <td className="py-3 pr-4 text-emerald-800 font-medium">
                        {formatInr(b.advance_amount)}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-[#3B2926]">
                        {formatInr(b.remaining_amount)}
                      </td>
                      <td className="py-3 pr-4">
                        <StatusBadge status={b.status} />
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          className="rounded-full p-2 text-[#3B2926] hover:bg-[#FDF2F3]"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(b.id)}
                          className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </GlassCard>
      )}

      {/* Create / Edit Booking Modal */}
      <ModalDialog
        open={modalOpen}
        title={editingId ? "Edit / Reschedule Booking" : "Create New Booking"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {liveConflict && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                Double-booking warning: <strong>{liveConflict.customer?.name || "A client"}</strong>{" "}
                already has <strong>{liveConflict.service_name}</strong> on{" "}
                {formatDateShort(liveConflict.event_date)} at{" "}
                {liveConflict.event_time.slice(0, 5)} (within 90 minutes).
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Customer *
              </label>
              <select
                required
                value={form.customer_id}
                onChange={(e) => setForm({ ...form, customer_id: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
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
                Service *
              </label>
              <select
                value={form.service_name}
                onChange={(e) => setForm({ ...form, service_name: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {serviceOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="Complete Bridal Package">Complete Bridal Package</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Event Date *
              </label>
              <input
                type="date"
                required
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Event Time *
              </label>
              <input
                type="time"
                required
                value={form.event_time}
                onChange={(e) => setForm({ ...form, event_time: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                City
              </label>
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {BUSINESS_CONFIG.targetCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Venue / Location
              </label>
              <input
                type="text"
                value={form.event_location}
                onChange={(e) => setForm({ ...form, event_location: e.target.value })}
                placeholder="Marriage garden, hotel, or home"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Package Price (INR)
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.package_price}
                onChange={(e) => setForm({ ...form, package_price: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Booking Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as BookingStatus })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!editingId && (
            <div className="rounded-2xl border border-[#E8BFC3] bg-[#FDF2F3]/70 p-3.5 space-y-3">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#3B2926]">
                <input
                  type="checkbox"
                  checked={form.recordInitialAdvance}
                  onChange={(e) =>
                    setForm({ ...form, recordInitialAdvance: e.target.checked })
                  }
                />
                <span>Record actual advance payment received now (creates Finance payment entry)</span>
              </label>
              {form.recordInitialAdvance && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    required
                    placeholder="Advance amount (INR)"
                    value={form.initialAdvanceAmount}
                    onChange={(e) =>
                      setForm({ ...form, initialAdvanceAmount: e.target.value })
                    }
                    className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
                  />
                  <select
                    value={form.initialAdvanceMethod}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        initialAdvanceMethod: e.target.value as PaymentMethod,
                      })
                    }
                    className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
                  >
                    <option value="UPI">UPI</option>
                    <option value="CASH">Cash</option>
                    <option value="BANK_TRANSFER">Bank Transfer</option>
                    <option value="OTHER">Other</option>
                  </select>
                </div>
              )}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Booking Notes
            </label>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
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
              disabled={saving || Boolean(liveConflict)}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5] disabled:opacity-50"
            >
              {saving ? "Saving..." : editingId ? "Update Booking" : "Create Booking"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
