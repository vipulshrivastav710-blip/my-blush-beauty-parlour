"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import {
  BellRing,
  CheckCircle2,
  Edit2,
  MessageCircle,
  Plus,
  Search,
  Trash2,
  UserPlus,
} from "lucide-react";
import { BUSINESS_CONFIG, SERVICES } from "@/config/business";
import {
  convertLeadToCustomer,
  createLead,
  deleteLead,
  listLeads,
  updateLead,
  updateLeadStatus,
} from "@/lib/admin/repository";
import type { LeadRecord, LeadStatus } from "@/lib/admin/types";
import {
  buildCustomerWhatsAppUrl,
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

const LEAD_STATUSES: LeadStatus[] = [
  "NEW",
  "CONTACTED",
  "INTERESTED",
  "QUOTATION_SENT",
  "CONVERTED",
  "LOST",
];

const EMPTY_LEAD = {
  customer_name: "",
  contact_number: "",
  email: "",
  city: "Nagda",
  requested_service: "Bridal Makeup",
  event_date: "",
  budget: "",
  message: "",
  source: "manual_whatsapp",
  status: "NEW" as LeadStatus,
  follow_up_date: "",
  notes: "",
};

export default function AdminLeadsPage() {
  const fetcher = useCallback(() => listLeads(), []);
  const {
    data: leads,
    setData: setLeads,
    loading,
    error,
    setError,
    reload: loadData,
  } = useAdminQuery<LeadRecord[]>(fetcher, []);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [dueOnly, setDueOnly] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<LeadRecord | null>(null);
  const [form, setForm] = useState(EMPTY_LEAD);
  const [saving, setSaving] = useState(false);

  const todayIso = new Date().toISOString().slice(0, 10);

  const filteredLeads = useMemo(() => {
    const q = search.trim().toLowerCase();
    return leads.filter((l) => {
      if (statusFilter !== "ALL" && l.status !== statusFilter) return false;
      if (dueOnly && (!l.follow_up_date || l.follow_up_date > todayIso)) return false;
      if (!q) return true;
      return (
        l.customer_name.toLowerCase().includes(q) ||
        l.contact_number.toLowerCase().includes(q) ||
        l.city.toLowerCase().includes(q) ||
        l.requested_service.toLowerCase().includes(q)
      );
    });
  }, [leads, search, statusFilter, dueOnly, todayIso]);

  const openCreate = () => {
    setEditingLead(null);
    setForm(EMPTY_LEAD);
    setModalOpen(true);
  };

  const openEdit = (l: LeadRecord) => {
    setEditingLead(l);
    setForm({
      customer_name: l.customer_name,
      contact_number: l.contact_number,
      email: l.email || "",
      city: l.city,
      requested_service: l.requested_service,
      event_date: l.event_date || "",
      budget: l.budget !== null ? String(l.budget) : "",
      message: l.message || "",
      source: l.source || "website_booking_form",
      status: l.status,
      follow_up_date: l.follow_up_date || "",
      notes: l.notes || "",
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        customer_name: form.customer_name.trim(),
        contact_number: form.contact_number.trim(),
        email: form.email.trim(),
        city: form.city.trim() || "Nagda",
        requested_service: form.requested_service.trim(),
        event_date: form.event_date ? form.event_date : null,
        budget: form.budget ? Number(form.budget) : null,
        message: form.message.trim(),
        source: form.source.trim() || "manual_whatsapp",
        status: form.status,
        follow_up_date: form.follow_up_date ? form.follow_up_date : null,
        notes: form.notes.trim(),
      };

      if (editingLead) {
        await updateLead(editingLead.id, payload);
      } else {
        await createLead(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save lead.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: LeadStatus) => {
    setError(null);
    try {
      await updateLeadStatus(id, status);
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, status } : l)));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update lead status.");
    }
  };

  const handleConvert = async (lead: LeadRecord) => {
    setError(null);
    try {
      await convertLeadToCustomer(lead);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert lead to customer.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this lead enquiry?")) return;
    setError(null);
    try {
      await deleteLead(id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete lead.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 3 • Lead Pipeline"
        title="Website Enquiries & Leads"
        subtitle="Automatically captures enquiries from the public WhatsApp booking form alongside manual enquiries, follow-up reminders, and conversion tracking."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5] hover:bg-[#523A36]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Lead</span>
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <GlassCard className="mb-6">
        <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#6E5652] absolute left-3.5 top-3" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search lead by name, phone, city, or service..."
              className="w-full rounded-xl border border-[#E8BFC3] bg-white pl-10 pr-4 py-2 text-sm"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter by lead status"
            className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
          >
            <option value="ALL">All Statuses</option>
            {LEAD_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s.replace(/_/g, " ")}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setDueOnly((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors ${
              dueOnly
                ? "bg-[#3B2926] text-[#FFF9F5] border-[#3B2926]"
                : "bg-white text-[#3B2926] border-[#E8BFC3]"
            }`}
          >
            <BellRing className="h-3.5 w-3.5" />
            <span>Follow-Ups Due</span>
          </button>
        </div>
      </GlassCard>

      {loading ? (
        <LoadingState />
      ) : filteredLeads.length === 0 ? (
        <EmptyState
          icon={<UserPlus className="h-6 w-6" />}
          title="No Leads Match Filter"
          description="Incoming website enquiries from the booking form will appear here automatically once Supabase is connected."
        />
      ) : (
        <div className="space-y-4">
          {filteredLeads.map((l) => {
            const isOverdue = Boolean(
              l.follow_up_date &&
                l.follow_up_date <= todayIso &&
                l.status !== "CONVERTED" &&
                l.status !== "LOST"
            );

            return (
              <GlassCard key={l.id} className="transition-all hover:border-[#C5A46D]/60">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                        {l.customer_name}
                      </h3>
                      <StatusBadge status={l.status} />
                      {isOverdue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-semibold text-amber-900">
                          <BellRing className="h-3 w-3" />
                          Follow-up: {formatDateShort(l.follow_up_date)}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-[#6E5652]">
                      <strong className="text-[#3B2926]">{l.requested_service}</strong> •{" "}
                      {l.city} • {l.contact_number}
                      {l.email ? ` • ${l.email}` : ""}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#6E5652]">
                      <span>Event: {formatDateShort(l.event_date)}</span>
                      <span>Budget: {l.budget ? formatInr(l.budget) : "Not specified"}</span>
                      <span>Source: {l.source}</span>
                      <span>Created: {formatDateShort(l.created_at)}</span>
                    </div>

                    {(l.message || l.notes) && (
                      <p className="text-xs text-[#3B2926]/85 bg-[#FDF2F3]/80 rounded-xl px-3 py-2 mt-2 border border-[#E8BFC3]/40">
                        {l.message || l.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={l.status}
                      aria-label={`Change status for ${l.customer_name}`}
                      onChange={(e) => void handleStatusChange(l.id, e.target.value as LeadStatus)}
                      className="rounded-full border border-[#E8BFC3] bg-white px-3 py-1.5 text-xs font-semibold text-[#3B2926]"
                    >
                      {LEAD_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>

                    <a
                      href={buildCustomerWhatsAppUrl(
                        l.contact_number,
                        `Hello ${l.customer_name} ji, thank you for your ${l.requested_service} enquiry with MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi!`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366]/15 px-3.5 py-1.5 text-xs font-semibold text-emerald-900 hover:bg-[#25D366]/25"
                    >
                      <MessageCircle className="h-3.5 w-3.5" />
                      <span>WhatsApp</span>
                    </a>

                    {l.status !== "CONVERTED" && (
                      <button
                        type="button"
                        onClick={() => void handleConvert(l)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-3.5 py-1.5 text-xs font-semibold text-[#FFF9F5] hover:bg-[#523A36]"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#E8BFC3]" />
                        <span>Convert to Client</span>
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEdit(l)}
                      aria-label="Edit lead"
                      className="rounded-full p-2 text-[#3B2926] hover:bg-[#FDF2F3]"
                    >
                      <Edit2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(l.id)}
                      aria-label="Delete lead"
                      className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        title={editingLead ? "Update Lead & Follow-Up" : "Add New Lead"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Name *
              </label>
              <input
                type="text"
                required
                value={form.customer_name}
                onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Contact Number *
              </label>
              <input
                type="tel"
                required
                value={form.contact_number}
                onChange={(e) => setForm({ ...form, contact_number: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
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
                Requested Service
              </label>
              <select
                value={form.requested_service}
                onChange={(e) => setForm({ ...form, requested_service: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {SERVICES.map((s) => (
                  <option key={s.slug} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="Complete Bridal Package">Complete Bridal Package</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Event Date
              </label>
              <input
                type="date"
                value={form.event_date}
                onChange={(e) => setForm({ ...form, event_date: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Estimated Budget (INR)
              </label>
              <input
                type="number"
                min={0}
                value={form.budget}
                onChange={(e) => setForm({ ...form, budget: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Follow-Up Reminder Date
              </label>
              <input
                type="date"
                value={form.follow_up_date}
                onChange={(e) => setForm({ ...form, follow_up_date: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Lead Source
              </label>
              <input
                type="text"
                value={form.source}
                onChange={(e) => setForm({ ...form, source: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as LeadStatus })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                {LEAD_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.replace(/_/g, " ")}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Enquiry Message / Notes
            </label>
            <textarea
              rows={3}
              value={form.notes || form.message}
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
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : editingLead ? "Save Changes" : "Create Lead"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
