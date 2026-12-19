"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Edit2, Megaphone, Plus, Tag, Trash2, TrendingUp, Users } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  createCampaign,
  createOffer,
  deleteCampaign,
  deleteOffer,
  listCampaigns,
  listLeads,
  listOffers,
  updateCampaign,
  updateOffer,
} from "@/lib/admin/repository";
import type {
  CampaignRecord,
  CampaignStatus,
  DiscountType,
  LeadRecord,
  OfferRecord,
} from "@/lib/admin/types";
import { formatInr } from "@/lib/admin/utils";
import {
  EmptyState,
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
  StatCard,
  StatusBadge,
} from "@/components/admin/AdminUi";
import { HorizontalBreakdownBars } from "@/components/admin/AdminCharts";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const SEO_CITIES = [...BUSINESS_CONFIG.targetCities, "All Malwa"];

type Bundle = {
  campaigns: CampaignRecord[];
  offers: OfferRecord[];
  leads: LeadRecord[];
};

const INITIAL_BUNDLE: Bundle = { campaigns: [], offers: [], leads: [] };

export default function AdminCampaignsPage() {
  const fetcher = useCallback(async (): Promise<Bundle> => {
    const [campaigns, offers, leads] = await Promise.all([
      listCampaigns(),
      listOffers(),
      listLeads(),
    ]);
    return { campaigns, offers, leads };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { campaigns, offers, leads } = data;

  const [campModalOpen, setCampModalOpen] = useState(false);
  const [editingCamp, setEditingCamp] = useState<CampaignRecord | null>(null);
  const [offerModalOpen, setOfferModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [campForm, setCampForm] = useState({
    name: "",
    channel: "Instagram",
    target_city: "Nagda",
    budget: "",
    spent: "",
    leads_generated: "0",
    bookings_generated: "0",
    status: "ACTIVE" as CampaignStatus,
    notes: "",
  });

  const [offerForm, setOfferForm] = useState({
    title: "",
    code: "",
    discount_type: "PERCENTAGE" as DiscountType,
    discount_value: "",
    target_city: "All Malwa",
    description: "",
  });

  const totals = useMemo(() => {
    const budget = campaigns.reduce((s, c) => s + Number(c.budget || 0), 0);
    const spent = campaigns.reduce((s, c) => s + Number(c.spent || 0), 0);
    const genLeads = campaigns.reduce((s, c) => s + Number(c.leads_generated || 0), 0);
    const genBookings = campaigns.reduce((s, c) => s + Number(c.bookings_generated || 0), 0);
    return { budget, spent, genLeads, genBookings };
  }, [campaigns]);

  const leadSources = useMemo(() => {
    const counts = new Map<string, number>();
    for (const lead of leads) {
      const key = lead.source || "Direct";
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value);
  }, [leads]);

  const openCreateCampaign = () => {
    setEditingCamp(null);
    setCampForm({
      name: "",
      channel: "Instagram",
      target_city: "Nagda",
      budget: "",
      spent: "",
      leads_generated: "0",
      bookings_generated: "0",
      status: "ACTIVE",
      notes: "",
    });
    setCampModalOpen(true);
  };

  const openEditCampaign = (c: CampaignRecord) => {
    setEditingCamp(c);
    setCampForm({
      name: c.name,
      channel: c.channel,
      target_city: c.target_city,
      budget: String(c.budget),
      spent: String(c.spent),
      leads_generated: String(c.leads_generated),
      bookings_generated: String(c.bookings_generated),
      status: c.status,
      notes: c.notes,
    });
    setCampModalOpen(true);
  };

  const handleSaveCampaign = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const payload = {
        name: campForm.name.trim(),
        channel: campForm.channel,
        target_city: campForm.target_city,
        budget: Number(campForm.budget || 0),
        spent: Number(campForm.spent || 0),
        leads_generated: Number(campForm.leads_generated || 0),
        bookings_generated: Number(campForm.bookings_generated || 0),
        status: campForm.status,
        start_date: null,
        end_date: null,
        notes: campForm.notes.trim(),
      };
      if (editingCamp) {
        await updateCampaign(editingCamp.id, payload);
      } else {
        await createCampaign(payload);
      }
      setCampModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save campaign.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveOffer = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createOffer({
        title: offerForm.title.trim(),
        code: offerForm.code.trim().toUpperCase(),
        discount_type: offerForm.discount_type,
        discount_value: Number(offerForm.discount_value || 0),
        target_city: offerForm.target_city,
        valid_from: null,
        valid_until: null,
        is_active: true,
        description: offerForm.description.trim(),
      });
      setOfferModalOpen(false);
      setOfferForm({
        title: "",
        code: "",
        discount_type: "PERCENTAGE",
        discount_value: "",
        target_city: "All Malwa",
        description: "",
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create offer.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Instagram, Facebook & Google"
        title="Campaigns & ROI"
        subtitle="Manage paid ad budgets, cost-per-lead performance, and seasonal Malwa promotional offers."
        actions={
          <>
            <button
              type="button"
              onClick={() => setOfferModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8BFC3] bg-white px-4 py-2.5 text-xs font-semibold text-[#3B2926]"
            >
              <Tag className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>New Offer</span>
            </button>
            <button
              type="button"
              onClick={openCreateCampaign}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5] shadow-md"
            >
              <Plus className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>New Campaign</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingState />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Total Ad Budget"
              value={formatInr(totals.budget)}
              hint={`${formatInr(totals.spent)} spent so far`}
              icon={<Megaphone className="h-4 w-4" />}
              tone="dark"
            />
            <StatCard
              label="Campaign Leads"
              value={String(totals.genLeads)}
              hint={
                totals.genLeads > 0
                  ? `${formatInr(Math.round(totals.spent / totals.genLeads))} CPL`
                  : "Track leads generated"
              }
              icon={<Users className="h-4 w-4" />}
              tone="rose"
            />
            <StatCard
              label="Bookings Won"
              value={String(totals.genBookings)}
              hint="Attributed to campaigns"
              icon={<TrendingUp className="h-4 w-4" />}
              tone="emerald"
            />
            <StatCard
              label="Active Offers"
              value={String(offers.filter((o) => o.is_active).length)}
              hint={`${offers.length} total promo codes`}
              icon={<Tag className="h-4 w-4" />}
              tone="gold"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="lg:col-span-2 space-y-4">
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Marketing Campaigns
              </h2>
              {campaigns.length === 0 ? (
                <EmptyState
                  icon={<Megaphone className="h-6 w-6" />}
                  title="No campaigns created"
                  description="Create campaigns for Instagram Reels Boost, Facebook Bridal Ads, or Google Local Search."
                />
              ) : (
                <div className="space-y-3">
                  {campaigns.map((c) => {
                    const cpl =
                      c.leads_generated > 0 ? Math.round(c.spent / c.leads_generated) : 0;
                    return (
                      <div
                        key={c.id}
                        className="rounded-2xl bg-[#FFF9F5]/85 border border-[#E8BFC3]/55 p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm text-[#3B2926]">{c.name}</p>
                            <StatusBadge status={c.status} />
                          </div>
                          <p className="text-xs text-[#6E5652] mt-1">
                            {c.channel} · {c.target_city} · Budget {formatInr(c.budget)} · Spent{" "}
                            {formatInr(c.spent)}
                          </p>
                          <p className="text-xs text-[#A56970] mt-0.5 font-medium">
                            {c.leads_generated} leads · {c.bookings_generated} bookings
                            {cpl > 0 ? ` · ${formatInr(cpl)} per lead` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openEditCampaign(c)}
                            className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F3] border border-[#E8BFC3] px-3 py-1.5 text-xs font-medium text-[#3B2926]"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            <span>Edit ROI</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteCampaign(c.id).then(loadData)}
                            aria-label={`Delete ${c.name}`}
                            className="rounded-full p-1.5 text-rose-700 hover:bg-rose-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>

            <div className="space-y-6">
              <GlassCard>
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-3">
                  Website Lead Sources
                </h2>
                <HorizontalBreakdownBars
                  items={leadSources}
                  formatValue={(val) => `${val} leads`}
                />
              </GlassCard>

              <GlassCard className="space-y-3">
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  Bridal &amp; Studio Offers
                </h2>
                {offers.length === 0 ? (
                  <p className="text-xs text-[#6E5652]">No seasonal offers yet.</p>
                ) : (
                  offers.map((o) => (
                    <div
                      key={o.id}
                      className="rounded-2xl bg-[#FFF9F5]/85 border border-[#E8BFC3]/55 p-3 flex items-center justify-between gap-2"
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#3B2926]">
                          {o.title} ({o.code})
                        </p>
                        <p className="text-xs text-[#6E5652]">
                          {o.discount_type === "PERCENTAGE"
                            ? `${o.discount_value}% OFF`
                            : `${formatInr(o.discount_value)} OFF`}{" "}
                          · {o.target_city}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() =>
                            void updateOffer(o.id, { is_active: !o.is_active }).then(loadData)
                          }
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            o.is_active
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-stone-100 text-stone-600"
                          }`}
                        >
                          {o.is_active ? "Active" : "Paused"}
                        </button>
                        <button
                          type="button"
                          onClick={() => void deleteOffer(o.id).then(loadData)}
                          aria-label={`Delete ${o.title}`}
                          className="rounded-full p-1 text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </GlassCard>
            </div>
          </div>
        </div>
      )}

      <ModalDialog
        open={campModalOpen}
        title={editingCamp ? `Update ${editingCamp.name}` : "Create Marketing Campaign"}
        onClose={() => setCampModalOpen(false)}
      >
        <form onSubmit={handleSaveCampaign} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Campaign Name *
            </label>
            <input
              type="text"
              required
              value={campForm.name}
              onChange={(e) => setCampForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="e.g., Wedding Season Ujjain & Nagda Reels"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Channel
              </label>
              <select
                value={campForm.channel}
                onChange={(e) => setCampForm((f) => ({ ...f, channel: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="Google Ads">Google Ads</option>
                <option value="YouTube">YouTube</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Target City
              </label>
              <select
                value={campForm.target_city}
                onChange={(e) => setCampForm((f) => ({ ...f, target_city: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                {SEO_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Status
              </label>
              <select
                value={campForm.status}
                onChange={(e) =>
                  setCampForm((f) => ({ ...f, status: e.target.value as CampaignStatus }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="PLANNED">PLANNED</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="PAUSED">PAUSED</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Budget
              </label>
              <input
                type="number"
                value={campForm.budget}
                onChange={(e) => setCampForm((f) => ({ ...f, budget: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Spent
              </label>
              <input
                type="number"
                value={campForm.spent}
                onChange={(e) => setCampForm((f) => ({ ...f, spent: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Leads
              </label>
              <input
                type="number"
                value={campForm.leads_generated}
                onChange={(e) => setCampForm((f) => ({ ...f, leads_generated: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Bookings
              </label>
              <input
                type="number"
                value={campForm.bookings_generated}
                onChange={(e) => setCampForm((f) => ({ ...f, bookings_generated: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setCampModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : editingCamp ? "Update Campaign" : "Create Campaign"}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={offerModalOpen}
        title="Create Offer / Coupon"
        onClose={() => setOfferModalOpen(false)}
      >
        <form onSubmit={handleSaveOffer} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={offerForm.title}
                onChange={(e) => setOfferForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Early Bridal Booking Offer"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Promo Code *
              </label>
              <input
                type="text"
                required
                value={offerForm.code}
                onChange={(e) => setOfferForm((f) => ({ ...f, code: e.target.value }))}
                placeholder="BLUSH10"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm uppercase"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Type
              </label>
              <select
                value={offerForm.discount_type}
                onChange={(e) =>
                  setOfferForm((f) => ({ ...f, discount_type: e.target.value as DiscountType }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="PERCENTAGE">PERCENTAGE</option>
                <option value="FLAT">FLAT INR</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Value *
              </label>
              <input
                type="number"
                required
                value={offerForm.discount_value}
                onChange={(e) => setOfferForm((f) => ({ ...f, discount_value: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Target City
              </label>
              <select
                value={offerForm.target_city}
                onChange={(e) => setOfferForm((f) => ({ ...f, target_city: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                {SEO_CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setOfferModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : "Save Offer"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
