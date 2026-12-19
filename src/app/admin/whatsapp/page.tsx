"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Check, Copy, ExternalLink, MessageCircle, Plus, Trash2 } from "lucide-react";
import {
  createWhatsAppTemplate,
  deleteWhatsAppTemplate,
  listBookings,
  listCustomers,
  listLeads,
  listWhatsAppTemplates,
} from "@/lib/admin/repository";
import type {
  BookingRecord,
  CustomerRecord,
  LeadRecord,
  WhatsAppTemplateCategory,
  WhatsAppTemplateRecord,
} from "@/lib/admin/types";
import {
  buildCustomerWhatsAppUrl,
  fillWhatsAppTemplate,
  formatDateShort,
  formatInr,
} from "@/lib/admin/utils";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const CATEGORIES: Array<{ value: WhatsAppTemplateCategory; label: string }> = [
  { value: "ENQUIRY_FOLLOWUP", label: "Enquiry Follow-Up" },
  { value: "BOOKING_CONFIRMATION", label: "Booking Confirmation" },
  { value: "APPOINTMENT_REMINDER", label: "Appointment Reminder" },
  { value: "PAYMENT_REMINDER", label: "Payment Reminder" },
  { value: "FEEDBACK_REQUEST", label: "Feedback Request" },
  { value: "CUSTOM", label: "Custom" },
];

type WhatsAppBundle = {
  templates: WhatsAppTemplateRecord[];
  leads: LeadRecord[];
  bookings: BookingRecord[];
  customers: CustomerRecord[];
};

const INITIAL_BUNDLE: WhatsAppBundle = {
  templates: [],
  leads: [],
  bookings: [],
  customers: [],
};

export default function AdminWhatsAppPage() {
  const fetcher = useCallback(async (): Promise<WhatsAppBundle> => {
    const [tRows, lRows, bRows, cRows] = await Promise.all([
      listWhatsAppTemplates(),
      listLeads(),
      listBookings(),
      listCustomers(),
    ]);
    return { templates: tRows, leads: lRows, bookings: bRows, customers: cRows };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { templates, leads, bookings, customers } = data;

  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [recipientMode, setRecipientMode] = useState<"lead" | "booking" | "customer">("booking");
  const [recipientId, setRecipientId] = useState("");
  const [copied, setCopied] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [newTpl, setNewTpl] = useState({
    name: "",
    category: "CUSTOM" as WhatsAppTemplateCategory,
    body: "",
  });

  const selectedTemplate = useMemo(
    () => templates.find((t) => t.id === selectedTemplateId) || templates[0] || null,
    [templates, selectedTemplateId]
  );

  const recipientDetails = useMemo(() => {
    if (recipientMode === "lead") {
      const l = leads.find((x) => x.id === recipientId) || leads[0];
      if (!l) return null;
      return {
        phone: l.contact_number,
        vars: {
          name: l.customer_name,
          service: l.requested_service,
          date: formatDateShort(l.event_date),
          time: "TBD",
          city: l.city,
          location: l.city,
          advance: "₹0",
          balance: l.budget ? formatInr(l.budget) : "As discussed",
        },
      };
    }

    if (recipientMode === "customer") {
      const c = customers.find((x) => x.id === recipientId) || customers[0];
      if (!c) return null;
      return {
        phone: c.phone,
        vars: {
          name: c.name,
          service: "Makeup Service",
          date: "Upcoming Date",
          time: "Scheduled Time",
          city: c.city,
          location: c.city,
          advance: "—",
          balance: "—",
        },
      };
    }

    const b = bookings.find((x) => x.id === recipientId) || bookings[0];
    if (!b) return null;
    return {
      phone: b.customer?.phone || "",
      vars: {
        name: b.customer?.name || "Client",
        service: b.service_name,
        date: formatDateShort(b.event_date),
        time: b.event_time.slice(0, 5),
        city: b.city,
        location: b.event_location || b.city,
        advance: formatInr(b.advance_amount),
        balance: formatInr(b.remaining_amount),
      },
    };
  }, [recipientMode, recipientId, leads, bookings, customers]);

  const previewText = useMemo(() => {
    if (!selectedTemplate) return "";
    return fillWhatsAppTemplate(
      selectedTemplate.body,
      recipientDetails?.vars || { name: "Client", service: "Bridal Makeup" }
    );
  }, [selectedTemplate, recipientDetails]);

  const handleSaveTemplate = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      const created = await createWhatsAppTemplate({
        name: newTpl.name.trim(),
        category: newTpl.category,
        body: newTpl.body.trim(),
        is_default: false,
      });
      setModalOpen(false);
      setNewTpl({ name: "", category: "CUSTOM", body: "" });
      setSelectedTemplateId(created.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save template.");
    }
  };

  const handleCopy = async () => {
    if (!previewText) return;
    await navigator.clipboard.writeText(previewText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 9 • WhatsApp Communication"
        title="Click-to-Chat Templates & Reminders"
        subtitle="Generate personalized enquiry follow-ups, booking confirmations, appointment reminders, payment reminders, and feedback requests using official click-to-chat links."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>New Template</span>
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <div className="mb-5 rounded-2xl border border-[#C5A46D]/40 bg-[#FDF2F3] px-4 py-3 text-xs text-[#6E5652]">
        <strong>Click-to-Chat Note:</strong> Tapping &ldquo;Open in WhatsApp&rdquo; opens WhatsApp
        with the pre-filled message for you to review and tap Send manually (no automated WhatsApp
        Business API claims).
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <GlassCard className="lg:col-span-5 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Templates ({templates.length})
            </h2>
            {templates.length === 0 ? (
              <p className="text-sm text-[#6E5652] py-4">
                No templates found. Run 002_seed_defaults.sql or add one above.
              </p>
            ) : (
              <div className="space-y-2.5">
                {templates.map((t) => (
                  <div
                    key={t.id}
                    onClick={() => setSelectedTemplateId(t.id)}
                    className={`cursor-pointer rounded-2xl border p-3.5 transition-all ${
                      selectedTemplate?.id === t.id
                        ? "border-[#3B2926] bg-[#3B2926] text-[#FFF9F5]"
                        : "border-[#E8BFC3]/70 bg-white hover:border-[#C5A46D]"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p
                          className={`text-[10px] font-semibold uppercase tracking-wider ${
                            selectedTemplate?.id === t.id ? "text-[#E8BFC3]" : "text-[#A56970]"
                          }`}
                        >
                          {t.category.replace(/_/g, " ")}
                        </p>
                        <h3 className="font-semibold text-sm mt-0.5">{t.name}</h3>
                      </div>
                      {!t.is_default && (
                        <button
                          type="button"
                          onClick={async (e) => {
                            e.stopPropagation();
                            await deleteWhatsAppTemplate(t.id);
                            await loadData();
                          }}
                          className="text-rose-400 hover:text-rose-200 p-1"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          <GlassCard className="lg:col-span-7 space-y-5">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Compose &amp; Launch Message
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Recipient Source
                </label>
                <select
                  value={recipientMode}
                  onChange={(e) => {
                    setRecipientMode(e.target.value as typeof recipientMode);
                    setRecipientId("");
                  }}
                  className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
                >
                  <option value="booking">Existing Booking</option>
                  <option value="lead">Lead Enquiry</option>
                  <option value="customer">CRM Customer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                  Select Person
                </label>
                <select
                  value={recipientId}
                  onChange={(e) => setRecipientId(e.target.value)}
                  className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
                >
                  {recipientMode === "booking" &&
                    bookings.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.customer?.name || "Client"} — {b.service_name} ({b.event_date})
                      </option>
                    ))}
                  {recipientMode === "lead" &&
                    leads.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.customer_name} — {l.requested_service} ({l.contact_number})
                      </option>
                    ))}
                  {recipientMode === "customer" &&
                    customers.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.phone})
                      </option>
                    ))}
                </select>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A56970] mb-1.5">
                Live Message Preview
              </p>
              <pre className="whitespace-pre-wrap rounded-2xl border border-[#E8BFC3] bg-white p-4 text-sm text-[#3B2926] font-sans leading-relaxed">
                {previewText || "Select a template to preview."}
              </pre>
            </div>

            <div className="flex flex-wrap gap-3">
              {recipientDetails?.phone && (
                <a
                  href={buildCustomerWhatsAppUrl(recipientDetails.phone, previewText)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-semibold text-[#0E2917] shadow-sm hover:brightness-95"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Open in WhatsApp</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-white px-5 py-2.5 text-xs font-semibold text-[#3B2926]"
              >
                {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
                <span>{copied ? "Copied!" : "Copy Message"}</span>
              </button>
            </div>
          </GlassCard>
        </div>
      )}

      <ModalDialog open={modalOpen} title="Add WhatsApp Template" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSaveTemplate} className="space-y-4">
          <input
            type="text"
            required
            placeholder="Template name *"
            value={newTpl.name}
            onChange={(e) => setNewTpl({ ...newTpl, name: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
          />
          <select
            value={newTpl.category}
            onChange={(e) =>
              setNewTpl({ ...newTpl, category: e.target.value as WhatsAppTemplateCategory })
            }
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
          >
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
          <div>
            <p className="text-[11px] text-[#6E5652] mb-1">
              Variables supported: {"{{name}}"}, {"{{service}}"}, {"{{date}}"}, {"{{time}}"},{" "}
              {"{{city}}"}, {"{{location}}"}, {"{{advance}}"}, {"{{balance}}"}
            </p>
            <textarea
              rows={4}
              required
              placeholder="Message body..."
              value={newTpl.body}
              onChange={(e) => setNewTpl({ ...newTpl, body: e.target.value })}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              Save Template
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
