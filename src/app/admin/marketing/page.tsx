"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Calendar, Camera, Megaphone, Plus, Tag, Trash2 } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  createCampaign,
  createContentItem,
  createOffer,
  deleteCampaign,
  deleteContentItem,
  deleteOffer,
  listCampaigns,
  listContentCalendar,
  listLeads,
  listOffers,
  updateContentItem,
  updateOffer,
} from "@/lib/admin/repository";
import type {
  CampaignRecord,
  CampaignStatus,
  ContentCalendarRecord,
  ContentStatus,
  ContentType,
  DiscountType,
  LeadRecord,
  OfferRecord,
} from "@/lib/admin/types";
import { formatDateShort, formatInr } from "@/lib/admin/utils";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
  StatusBadge,
} from "@/components/admin/AdminUi";
import { HorizontalBreakdownBars } from "@/components/admin/AdminCharts";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const SEO_CITIES = [...BUSINESS_CONFIG.targetCities, "All Malwa"];

type MarketingBundle = {
  campaigns: CampaignRecord[];
  contentItems: ContentCalendarRecord[];
  offers: OfferRecord[];
  leads: LeadRecord[];
};

const INITIAL_BUNDLE: MarketingBundle = {
  campaigns: [],
  contentItems: [],
  offers: [],
  leads: [],
};

export default function AdminMarketingPage() {
  const fetcher = useCallback(async (): Promise<MarketingBundle> => {
    const [cRows, calRows, oRows, lRows] = await Promise.all([
      listCampaigns(),
      listContentCalendar(),
      listOffers(),
      listLeads(),
    ]);
    return { campaigns: cRows, contentItems: calRows, offers: oRows, leads: lRows };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { campaigns, contentItems, offers, leads } = data;
  const [tab, setTab] = useState<"campaigns" | "calendar" | "offers" | "analytics">("campaigns");

  const [campModal, setCampModal] = useState(false);
  const [contentModal, setContentModal] = useState(false);
  const [offerModal, setOfferModal] = useState(false);

  const [campForm, setCampForm] = useState({
    name: "",
    channel: "Instagram Reels",
    target_city: "Nagda",
    budget: "0",
    spent: "0",
    leads_generated: "0",
    bookings_generated: "0",
    status: "ACTIVE" as CampaignStatus,
    notes: "",
  });

  const [contentForm, setContentForm] = useState({
    title: "",
    content_type: "REEL" as ContentType,
    scheduled_date: new Date().toISOString().slice(0, 10),
    status: "IDEA" as ContentStatus,
    target_city: "Indore",
    caption_notes: "",
    hashtags: "#MyBlushBeautyParlour #BridalMakeupIndore #NagdaMakeupArtist",
  });

  const [offerForm, setOfferForm] = useState({
    title: "",
    code: "",
    discount_type: "PERCENTAGE" as DiscountType,
    discount_value: "10",
    target_city: "All Malwa",
    valid_until: "",
    description: "",
  });

  const sourceAnalytics = useMemo(() => {
    const map = new Map<string, number>();
    for (const l of leads) {
      const src = l.source || "website";
      map.set(src, (map.get(src) || 0) + 1);
    }
    return Array.from(map.entries()).map(([label, value]) => ({ label, value }));
  }, [leads]);

  const citySeoAnalytics = useMemo(() => {
    return BUSINESS_CONFIG.targetCities.map((city) => {
      const cityLeads = leads.filter((l) => l.city.toLowerCase() === city.toLowerCase());
      const converted = cityLeads.filter((l) => l.status === "CONVERTED").length;
      return {
        label: city,
        value: cityLeads.length,
        sublabel: `${converted} converted`,
      };
    });
  }, [leads]);

  const saveCampaign = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createCampaign({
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
      });
      setCampModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save campaign.");
    }
  };

  const saveContent = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createContentItem({
        title: contentForm.title.trim(),
        platform: "Instagram",
        content_type: contentForm.content_type,
        scheduled_date: contentForm.scheduled_date,
        status: contentForm.status,
        target_city: contentForm.target_city,
        caption_notes: contentForm.caption_notes.trim(),
        hashtags: contentForm.hashtags.trim(),
      });
      setContentModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save content item.");
    }
  };

  const saveOffer = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createOffer({
        title: offerForm.title.trim(),
        code: offerForm.code.trim().toUpperCase(),
        discount_type: offerForm.discount_type,
        discount_value: Number(offerForm.discount_value || 0),
        target_city: offerForm.target_city,
        valid_from: new Date().toISOString().slice(0, 10),
        valid_until: offerForm.valid_until || null,
        is_active: true,
        description: offerForm.description.trim(),
      });
      setOfferModal(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save offer.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 8 • Marketing & Local SEO"
        title="Campaigns, Instagram Planner & Offers"
        subtitle="Track campaigns, Instagram Reels/Posts/Stories calendar, festive offers, and local SEO lead performance across Indore, Ujjain, Ratlam, Nagda & Khachrod."
        actions={
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setCampModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Campaign</span>
            </button>
            <button
              type="button"
              onClick={() => setContentModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#C5A46D] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Content Post</span>
            </button>
            <button
              type="button"
              onClick={() => setOfferModal(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8BFC3] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Offer</span>
            </button>
          </div>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { key: "campaigns", label: "Campaigns", icon: Megaphone },
          { key: "calendar", label: "Instagram Content Calendar", icon: Camera },
          { key: "offers", label: "Offers & Discounts", icon: Tag },
          { key: "analytics", label: "Lead Source & Local SEO", icon: Calendar },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                tab === t.key
                  ? "bg-[#3B2926] text-[#FFF9F5] shadow-sm"
                  : "bg-white border border-[#E8BFC3] text-[#6E5652]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {loading ? (
        <LoadingState />
      ) : tab === "campaigns" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {campaigns.length === 0 ? (
            <GlassCard className="md:col-span-2 text-center py-8 text-sm text-[#6E5652]">
              No marketing campaigns created yet.
            </GlassCard>
          ) : (
            campaigns.map((c) => (
              <GlassCard key={c.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                      {c.channel} • {c.target_city}
                    </p>
                    <h3 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                      {c.name}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={c.status} />
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteCampaign(c.id);
                        await loadData();
                      }}
                      className="text-rose-700 p-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-2 text-xs bg-[#FDF2F3] rounded-2xl p-3">
                  <div>
                    <p className="text-[#6E5652]">Budget</p>
                    <p className="font-semibold">{formatInr(c.budget)}</p>
                  </div>
                  <div>
                    <p className="text-[#6E5652]">Spent</p>
                    <p className="font-semibold">{formatInr(c.spent)}</p>
                  </div>
                  <div>
                    <p className="text-[#6E5652]">Leads</p>
                    <p className="font-semibold">{c.leads_generated}</p>
                  </div>
                  <div>
                    <p className="text-[#6E5652]">Bookings</p>
                    <p className="font-semibold">{c.bookings_generated}</p>
                  </div>
                </div>
              </GlassCard>
            ))
          )}
        </div>
      ) : tab === "calendar" ? (
        <GlassCard>
          <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-4">
            Instagram Reels, Posts &amp; Stories Calendar
          </h2>
          {contentItems.length === 0 ? (
            <p className="text-sm text-[#6E5652] py-6 text-center">
              No Instagram content scheduled yet.
            </p>
          ) : (
            <div className="space-y-3">
              {contentItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#E8BFC3] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#A56970]">
                      {formatDateShort(item.scheduled_date)} • {item.content_type} • Target:{" "}
                      {item.target_city}
                    </p>
                    <h3 className="font-editorial text-xl font-semibold text-[#3B2926]">
                      {item.title}
                    </h3>
                    {item.caption_notes && (
                      <p className="text-xs text-[#6E5652] mt-1">{item.caption_notes}</p>
                    )}
                    {item.hashtags && (
                      <p className="text-[11px] text-[#A56970] mt-1">{item.hashtags}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={item.status}
                      onChange={async (e) => {
                        await updateContentItem(item.id, {
                          status: e.target.value as ContentStatus,
                        });
                        await loadData();
                      }}
                      className="rounded-full border border-[#E8BFC3] bg-[#FFF9F5] px-3 py-1 text-xs font-semibold"
                    >
                      <option value="IDEA">Idea</option>
                      <option value="DRAFTED">Drafted</option>
                      <option value="SCHEDULED">Scheduled</option>
                      <option value="PUBLISHED">Published</option>
                    </select>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteContentItem(item.id);
                        await loadData();
                      }}
                      className="p-2 text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>
      ) : tab === "offers" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {offers.length === 0 ? (
            <GlassCard className="md:col-span-2 text-center py-8 text-sm text-[#6E5652]">
              No promotional offers created yet.
            </GlassCard>
          ) : (
            offers.map((o) => (
              <GlassCard key={o.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                      {o.target_city} • Code: {o.code || "DIRECT"}
                    </p>
                    <h3 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                      {o.title}
                    </h3>
                    <p className="text-sm font-semibold text-emerald-800 mt-0.5">
                      {o.discount_type === "PERCENTAGE"
                        ? `${o.discount_value}% Off`
                        : `${formatInr(o.discount_value)} Off`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={async () => {
                        await updateOffer(o.id, { is_active: !o.is_active });
                        await loadData();
                      }}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        o.is_active
                          ? "bg-emerald-50 text-emerald-800"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {o.is_active ? "Active" : "Paused"}
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteOffer(o.id);
                        await loadData();
                      }}
                      className="p-1.5 text-rose-700"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                {o.description && <p className="text-xs text-[#6E5652]">{o.description}</p>}
              </GlassCard>
            ))
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GlassCard>
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-4">
              Local SEO City Demand (Indore, Ujjain, Ratlam, Nagda, Khachrod)
            </h2>
            <HorizontalBreakdownBars
              items={citySeoAnalytics}
              formatValue={(v) => `${v} enquiry`}
            />
          </GlassCard>
          <GlassCard>
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-4">
              Lead Source Breakdown
            </h2>
            <HorizontalBreakdownBars
              items={sourceAnalytics}
              formatValue={(v) => `${v} leads`}
            />
          </GlassCard>
        </div>
      )}

      {/* Campaign Modal */}
      <ModalDialog open={campModal} title="New Marketing Campaign" onClose={() => setCampModal(false)}>
        <form onSubmit={saveCampaign} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Campaign name *"
            value={campForm.name}
            onChange={(e) => setCampForm({ ...campForm, name: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={campForm.target_city}
              onChange={(e) => setCampForm({ ...campForm, target_city: e.target.value })}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            >
              {SEO_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={campForm.channel}
              onChange={(e) => setCampForm({ ...campForm, channel: e.target.value })}
              placeholder="Channel (Instagram, Google, WedMeGood)"
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              value={campForm.budget}
              onChange={(e) => setCampForm({ ...campForm, budget: e.target.value })}
              placeholder="Budget INR"
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            />
            <input
              type="number"
              min={0}
              value={campForm.spent}
              onChange={(e) => setCampForm({ ...campForm, spent: e.target.value })}
              placeholder="Spent INR"
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="submit"
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              Save Campaign
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Content Calendar Modal */}
      <ModalDialog
        open={contentModal}
        title="Schedule Instagram Content"
        onClose={() => setContentModal(false)}
      >
        <form onSubmit={saveContent} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Content title / hook *"
            value={contentForm.title}
            onChange={(e) => setContentForm({ ...contentForm, title: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
          />
          <div className="grid grid-cols-3 gap-3">
            <select
              value={contentForm.content_type}
              onChange={(e) =>
                setContentForm({ ...contentForm, content_type: e.target.value as ContentType })
              }
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            >
              <option value="REEL">Reel</option>
              <option value="POST">Post</option>
              <option value="STORY">Story</option>
              <option value="CAROUSEL">Carousel</option>
            </select>
            <input
              type="date"
              required
              value={contentForm.scheduled_date}
              onChange={(e) =>
                setContentForm({ ...contentForm, scheduled_date: e.target.value })
              }
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            />
            <select
              value={contentForm.target_city}
              onChange={(e) => setContentForm({ ...contentForm, target_city: e.target.value })}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            >
              {SEO_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <textarea
            rows={2}
            placeholder="Caption notes"
            value={contentForm.caption_notes}
            onChange={(e) => setContentForm({ ...contentForm, caption_notes: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
          />
          <input
            type="text"
            placeholder="Hashtags"
            value={contentForm.hashtags}
            onChange={(e) => setContentForm({ ...contentForm, hashtags: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-xs"
          />
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              Save Content
            </button>
          </div>
        </form>
      </ModalDialog>

      {/* Offer Modal */}
      <ModalDialog open={offerModal} title="Create Offer / Discount" onClose={() => setOfferModal(false)}>
        <form onSubmit={saveOffer} className="space-y-3">
          <input
            type="text"
            required
            placeholder="Offer title *"
            value={offerForm.title}
            onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Promo code e.g. BRIDAL10"
              value={offerForm.code}
              onChange={(e) => setOfferForm({ ...offerForm, code: e.target.value })}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            />
            <select
              value={offerForm.target_city}
              onChange={(e) => setOfferForm({ ...offerForm, target_city: e.target.value })}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            >
              {SEO_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <select
              value={offerForm.discount_type}
              onChange={(e) =>
                setOfferForm({ ...offerForm, discount_type: e.target.value as DiscountType })
              }
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            >
              <option value="PERCENTAGE">Percentage (%)</option>
              <option value="FLAT">Flat INR (₹)</option>
            </select>
            <input
              type="number"
              min={1}
              required
              value={offerForm.discount_value}
              onChange={(e) => setOfferForm({ ...offerForm, discount_value: e.target.value })}
              className="rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
            />
          </div>
          <textarea
            rows={2}
            placeholder="Terms / description"
            value={offerForm.description}
            onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
            className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
          />
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              Save Offer
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
