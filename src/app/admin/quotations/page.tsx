"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Download, FileText, Plus, Printer, Trash2 } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  createQuotation,
  deleteQuotation,
  listBookings,
  listCustomers,
  listPayments,
  listQuotations,
  listServicesCatalog,
  updateQuotation,
} from "@/lib/admin/repository";
import type {
  BookingRecord,
  CustomerRecord,
  PaymentRecord,
  QuotationDocType,
  QuotationLineItem,
  QuotationRecord,
  QuotationStatus,
  ServiceCatalogRecord,
} from "@/lib/admin/types";
import {
  formatDateShort,
  formatInr,
  generateDocumentNumber,
} from "@/lib/admin/utils";
import { downloadQuotationPdf } from "@/lib/admin/pdf";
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

const DEFAULT_TERMS =
  "1. Booking dates are blocked only upon advance payment confirmation.\n2. Outstation travel & early-morning conveyance charges (if applicable) are confirmed prior to booking.\n3. Remaining balance is payable on or before the event readiness time.";

type QuotationsBundle = {
  docs: QuotationRecord[];
  customers: CustomerRecord[];
  bookings: BookingRecord[];
  payments: PaymentRecord[];
  services: ServiceCatalogRecord[];
};

const INITIAL_BUNDLE: QuotationsBundle = {
  docs: [],
  customers: [],
  bookings: [],
  payments: [],
  services: [],
};

export default function AdminQuotationsPage() {
  const fetcher = useCallback(async (): Promise<QuotationsBundle> => {
    const [qRows, cRows, bRows, pRows, sRows] = await Promise.all([
      listQuotations(),
      listCustomers(),
      listBookings(),
      listPayments(),
      listServicesCatalog(),
    ]);
    return { docs: qRows, customers: cRows, bookings: bRows, payments: pRows, services: sRows };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { docs, customers, bookings, payments, services } = data;

  const [selectedDocState, setSelectedDoc] = useState<QuotationRecord | null>(null);
  const selectedDoc = selectedDocState || docs[0] || null;
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [docType, setDocType] = useState<QuotationDocType>("QUOTATION");
  const [customerId, setCustomerId] = useState("");
  const [bookingId, setBookingId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerCity, setCustomerCity] = useState("Nagda");
  const [items, setItems] = useState<QuotationLineItem[]>([
    { name: "Bridal Makeup", description: "HD / Custom bridal look & draping", price: 0, qty: 1 },
  ]);
  const [discount, setDiscount] = useState("0");
  const [terms, setTerms] = useState(DEFAULT_TERMS);
  const [issueDate, setIssueDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [validUntil, setValidUntil] = useState("");
  const [status, setStatus] = useState<QuotationStatus>("DRAFT");

  // Derive actual recorded advance ONLY from real payment rows linked to the selected booking
  const recordedBookingAdvance = useMemo(() => {
    if (!bookingId) return 0;
    return payments
      .filter((p) => p.booking_id === bookingId)
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
  }, [bookingId, payments]);

  const subtotal = useMemo(
    () => items.reduce((sum, it) => sum + Number(it.price || 0) * Number(it.qty || 1), 0),
    [items]
  );

  const handleSelectCustomer = (id: string) => {
    setCustomerId(id);
    const c = customers.find((x) => x.id === id);
    if (c) {
      setCustomerName(c.name);
      setCustomerPhone(c.phone);
      setCustomerEmail(c.email || "");
      setCustomerCity(c.city);
    }
  };

  const handleSelectBooking = (id: string) => {
    setBookingId(id);
    const b = bookings.find((x) => x.id === id);
    if (b) {
      handleSelectCustomer(b.customer_id);
      setItems([
        {
          name: b.service_name,
          description: `${formatDateShort(b.event_date)} • ${b.city}${b.event_location ? ` (${b.event_location})` : ""}`,
          price: Number(b.package_price || 0),
          qty: 1,
        },
      ]);
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const created = await createQuotation({
        quote_number: generateDocumentNumber(docType),
        doc_type: docType,
        customer_id: customerId || null,
        booking_id: bookingId || null,
        customer_name: customerName.trim(),
        customer_phone: customerPhone.trim(),
        customer_email: customerEmail.trim(),
        customer_city: customerCity.trim(),
        items,
        subtotal,
        discount: Number(discount || 0),
        advance_paid: recordedBookingAdvance,
        terms: terms.trim(),
        status,
        issue_date: issueDate,
        valid_until: validUntil || null,
      });
      setModalOpen(false);
      setSelectedDoc(created);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save quotation/invoice.");
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (doc: QuotationRecord, nextStatus: QuotationStatus) => {
    setError(null);
    try {
      const updated = await updateQuotation(doc.id, { status: nextStatus });
      setSelectedDoc(updated);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update status.");
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this quotation/invoice?")) return;
    setError(null);
    try {
      await deleteQuotation(id);
      if (selectedDoc?.id === id) setSelectedDoc(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete document.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 6 • Quotations & Invoices"
        title="Branded Quote & Invoice Generator"
        subtitle="Create itemized quotes and invoices with MY BLUSH branding, discounts, recorded advance payments, PDF download, and print layout."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Create Quote / Invoice</span>
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : docs.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-6 w-6" />}
          title="No Quotations or Invoices Yet"
          description="Create your first branded quotation or invoice with automatic PDF export and printable preview."
          action={
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="rounded-full bg-[#3B2926] px-5 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              Create First Document
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Document List */}
          <GlassCard className="no-print lg:col-span-5 space-y-3">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Saved Documents ({docs.length})
            </h2>
            <div className="space-y-2.5 max-h-[640px] overflow-y-auto pr-1">
              {docs.map((d) => (
                <div
                  key={d.id}
                  onClick={() => setSelectedDoc(d)}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    selectedDoc?.id === d.id
                      ? "border-[#3B2926] bg-[#3B2926] text-[#FFF9F5]"
                      : "border-[#E8BFC3]/70 bg-white hover:border-[#C5A46D]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        className={`text-[10px] font-semibold uppercase tracking-wider ${
                          selectedDoc?.id === d.id ? "text-[#E8BFC3]" : "text-[#A56970]"
                        }`}
                      >
                        {d.doc_type} • #{d.quote_number}
                      </p>
                      <h3 className="font-editorial text-xl font-semibold mt-0.5">
                        {d.customer_name}
                      </h3>
                      <p
                        className={`text-xs ${
                          selectedDoc?.id === d.id ? "text-[#FFF9F5]/80" : "text-[#6E5652]"
                        }`}
                      >
                        {formatDateShort(d.issue_date)} • Total {formatInr(d.total_amount)}
                      </p>
                    </div>
                    <StatusBadge status={d.status} />
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Live Branded Preview + Print / PDF */}
          <div className="lg:col-span-7">
            {selectedDoc ? (
              <div className="space-y-4">
                <div className="no-print flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedDoc.status}
                      onChange={(e) =>
                        void handleStatusChange(selectedDoc, e.target.value as QuotationStatus)
                      }
                      className="rounded-full border border-[#E8BFC3] bg-white px-3.5 py-2 text-xs font-semibold"
                    >
                      {(["DRAFT", "SENT", "ACCEPTED", "PAID", "CANCELLED"] as QuotationStatus[]).map(
                        (s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        )
                      )}
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => downloadQuotationPdf(selectedDoc)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PDF</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
                    >
                      <Printer className="h-3.5 w-3.5" />
                      <span>Print</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(selectedDoc.id)}
                      aria-label="Delete document"
                      className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Printable Branded Document Surface */}
                <div className="print-surface rounded-3xl bg-white border border-[#C5A46D]/40 overflow-hidden shadow-lg">
                  <div className="bg-[#3B2926] text-[#FFF9F5] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h2 className="font-editorial text-3xl font-semibold tracking-wide">
                        {BUSINESS_CONFIG.brandName}
                      </h2>
                      <p className="text-xs text-[#E8BFC3] mt-1">
                        By {BUSINESS_CONFIG.artistName} • {BUSINESS_CONFIG.primaryLocation.displayLabel}
                      </p>
                      <p className="text-xs text-[#FFF9F5]/80 mt-0.5">
                        WhatsApp: {BUSINESS_CONFIG.contact.phoneDisplay} •{" "}
                        {BUSINESS_CONFIG.contact.websiteUrl}
                      </p>
                    </div>
                    <div className="sm:text-right">
                      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
                        {selectedDoc.doc_type}
                      </p>
                      <p className="text-lg font-semibold mt-0.5">#{selectedDoc.quote_number}</p>
                      <p className="text-xs text-[#FFF9F5]/80">
                        Issued: {formatDateShort(selectedDoc.issue_date)}
                      </p>
                    </div>
                  </div>

                  <div className="p-6 sm:p-8 space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="uppercase tracking-wider font-semibold text-[#A56970]">
                          Prepared For
                        </p>
                        <p className="text-base font-semibold text-[#3B2926] mt-1">
                          {selectedDoc.customer_name}
                        </p>
                        <p className="text-[#6E5652]">{selectedDoc.customer_phone}</p>
                        {selectedDoc.customer_city && (
                          <p className="text-[#6E5652]">{selectedDoc.customer_city}</p>
                        )}
                      </div>
                      <div className="sm:text-right">
                        <p className="uppercase tracking-wider font-semibold text-[#A56970]">
                          Document Status
                        </p>
                        <div className="mt-1">
                          <StatusBadge status={selectedDoc.status} />
                        </div>
                        {selectedDoc.valid_until && (
                          <p className="text-[#6E5652] mt-1">
                            Valid Until: {formatDateShort(selectedDoc.valid_until)}
                          </p>
                        )}
                      </div>
                    </div>

                    <table className="w-full text-left text-sm border-t border-b border-[#E8BFC3]">
                      <thead>
                        <tr className="bg-[#FDF2F3] text-[11px] uppercase tracking-wider text-[#3B2926]">
                          <th className="py-2.5 px-3">Service</th>
                          <th className="py-2.5 px-3 text-right">Qty</th>
                          <th className="py-2.5 px-3 text-right">Rate</th>
                          <th className="py-2.5 px-3 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E8BFC3]/40">
                        {selectedDoc.items.map((item, idx) => (
                          <tr key={idx}>
                            <td className="py-3 px-3">
                              <p className="font-semibold text-[#3B2926]">{item.name}</p>
                              {item.description && (
                                <p className="text-xs text-[#6E5652]">{item.description}</p>
                              )}
                            </td>
                            <td className="py-3 px-3 text-right">{item.qty}</td>
                            <td className="py-3 px-3 text-right">{formatInr(item.price)}</td>
                            <td className="py-3 px-3 text-right font-semibold">
                              {formatInr(item.price * item.qty)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    <div className="flex justify-end">
                      <div className="w-full sm:w-72 space-y-2 text-sm">
                        <div className="flex justify-between text-[#6E5652]">
                          <span>Subtotal</span>
                          <span>{formatInr(selectedDoc.subtotal)}</span>
                        </div>
                        {Number(selectedDoc.discount) > 0 && (
                          <div className="flex justify-between text-emerald-700">
                            <span>Discount</span>
                            <span>- {formatInr(selectedDoc.discount)}</span>
                          </div>
                        )}
                        <div className="flex justify-between font-semibold text-[#3B2926] pt-2 border-t border-[#E8BFC3]">
                          <span>Net Total</span>
                          <span>{formatInr(selectedDoc.total_amount)}</span>
                        </div>
                        <div className="flex justify-between text-[#6E5652]">
                          <span>Advance Recorded</span>
                          <span>{formatInr(selectedDoc.advance_paid)}</span>
                        </div>
                        <div className="flex justify-between font-semibold text-[#A56970] text-base pt-2 border-t border-[#C5A46D]/40">
                          <span>Remaining Balance</span>
                          <span>{formatInr(selectedDoc.remaining_balance)}</span>
                        </div>
                      </div>
                    </div>

                    {selectedDoc.terms && (
                      <div className="pt-4 border-t border-[#E8BFC3]/50 text-xs text-[#6E5652] whitespace-pre-line">
                        <p className="font-semibold uppercase tracking-wider text-[#A56970] mb-1">
                          Terms &amp; Conditions
                        </p>
                        {selectedDoc.terms}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        title="Create Quotation or Invoice"
        onClose={() => setModalOpen(false)}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Document Type
              </label>
              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value as QuotationDocType)}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="QUOTATION">Quotation</option>
                <option value="INVOICE">Invoice</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Link Existing Customer
              </label>
              <select
                value={customerId}
                onChange={(e) => handleSelectCustomer(e.target.value)}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="">Manual entry</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Link Booking (Optional)
              </label>
              <select
                value={bookingId}
                onChange={(e) => handleSelectBooking(e.target.value)}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="">None</option>
                {bookings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.customer?.name || "Client"} — {b.service_name} ({b.event_date})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              required
              placeholder="Customer Name *"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="tel"
              required
              placeholder="Phone Number *"
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="City"
              value={customerCity}
              onChange={(e) => setCustomerCity(e.target.value)}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
            <input
              type="email"
              placeholder="Email (optional)"
              value={customerEmail}
              onChange={(e) => setCustomerEmail(e.target.value)}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          {/* Line Items */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#3B2926]">
                Services &amp; Line Items
              </span>
              <button
                type="button"
                onClick={() =>
                  setItems([
                    ...items,
                    { name: services[0]?.name || "Party Makeup", description: "", price: 0, qty: 1 },
                  ])
                }
                className="text-xs font-semibold text-[#A56970] hover:underline"
              >
                + Add Line Item
              </button>
            </div>

            {items.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  required
                  placeholder="Service name"
                  value={item.name}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, name: e.target.value };
                    setItems(next);
                  }}
                  className="col-span-5 rounded-xl border border-[#E8BFC3] bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  placeholder="Notes"
                  value={item.description}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, description: e.target.value };
                    setItems(next);
                  }}
                  className="col-span-3 rounded-xl border border-[#E8BFC3] bg-white px-3 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min={1}
                  value={item.qty}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, qty: Number(e.target.value || 1) };
                    setItems(next);
                  }}
                  className="col-span-1 rounded-xl border border-[#E8BFC3] bg-white px-2 py-1.5 text-xs text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={item.price}
                  onChange={(e) => {
                    const next = [...items];
                    next[idx] = { ...item, price: Number(e.target.value || 0) };
                    setItems(next);
                  }}
                  className="col-span-2 rounded-xl border border-[#E8BFC3] bg-white px-2 py-1.5 text-xs"
                />
                <button
                  type="button"
                  disabled={items.length === 1}
                  onClick={() => setItems(items.filter((_, i) => i !== idx))}
                  className="col-span-1 text-rose-700 text-xs disabled:opacity-30"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Discount (INR)
              </label>
              <input
                type="number"
                min={0}
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Issue Date
              </label>
              <input
                type="date"
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Valid Until
              </label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="rounded-2xl bg-[#FDF2F3] p-3.5 text-xs text-[#6E5652] flex flex-wrap justify-between gap-2">
            <span>Subtotal: {formatInr(subtotal)}</span>
            <span>
              Recorded Advance (from Finance payments):{" "}
              <strong className="text-[#3B2926]">{formatInr(recordedBookingAdvance)}</strong>
            </span>
            <span className="font-semibold text-[#3B2926]">
              Balance: {formatInr(Math.max(subtotal - Number(discount || 0) - recordedBookingAdvance, 0))}
            </span>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Terms &amp; Conditions
            </label>
            <textarea
              rows={3}
              value={terms}
              onChange={(e) => setTerms(e.target.value)}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-xs"
            />
          </div>

          <div className="flex justify-between items-center pt-2">
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as QuotationStatus)}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="DRAFT">Draft</option>
              <option value="SENT">Sent</option>
              <option value="ACCEPTED">Accepted</option>
              <option value="PAID">Paid</option>
            </select>
            <div className="flex gap-2">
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
                {saving ? "Saving..." : "Save Document"}
              </button>
            </div>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
