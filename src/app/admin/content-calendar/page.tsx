"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Calendar, Camera, Plus, Trash2 } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  createContentItem,
  deleteContentItem,
  listContentCalendar,
  updateContentItem,
} from "@/lib/admin/repository";
import type { ContentCalendarRecord, ContentStatus, ContentType } from "@/lib/admin/types";
import { formatDateShort } from "@/lib/admin/utils";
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

const SEO_CITIES = [...BUSINESS_CONFIG.targetCities, "All Malwa"];
const STATUSES: ContentStatus[] = ["IDEA", "DRAFTED", "SCHEDULED", "PUBLISHED"];

export default function AdminContentCalendarPage() {
  const fetcher = useCallback(() => listContentCalendar(), []);
  const { data: items, loading, error, setError, reload: loadData } = useAdminQuery<
    ContentCalendarRecord[]
  >(fetcher, []);

  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    title: "",
    platform: "Instagram",
    content_type: "REEL" as ContentType,
    scheduled_date: new Date().toISOString().slice(0, 10),
    status: "SCHEDULED" as ContentStatus,
    target_city: "Nagda",
    caption_notes: "",
    hashtags: "#MyBlushBeautyParlour #VandanaRaghuvanshi #BridalMakeupNagda",
  });

  const filtered = useMemo(() => {
    return items.filter((item) => statusFilter === "ALL" || item.status === statusFilter);
  }, [items, statusFilter]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createContentItem({
        title: form.title.trim(),
        platform: form.platform,
        content_type: form.content_type,
        scheduled_date: form.scheduled_date,
        status: form.status,
        target_city: form.target_city,
        caption_notes: form.caption_notes.trim(),
        hashtags: form.hashtags.trim(),
      });
      setModalOpen(false);
      setForm((f) => ({ ...f, title: "", caption_notes: "" }));
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save content item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Instagram Reels, Posts & Stories"
        title="Content Calendar"
        subtitle="Plan bridal transformations, GRWM reels, and city-specific wedding campaigns across Malwa."
        actions={
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5] shadow-md"
          >
            <Plus className="h-3.5 w-3.5 text-[#C5A46D]" />
            <span>Schedule Post / Reel</span>
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      <div className="flex flex-wrap gap-2 mb-5">
        {["ALL", ...STATUSES].map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold border transition-colors ${
              statusFilter === st
                ? "bg-[#3B2926] text-[#FFF9F5] border-[#3B2926]"
                : "bg-white text-[#6E5652] border-[#E8BFC3]"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingState />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Camera className="h-6 w-6" />}
          title="No planned posts in this status"
          description="Schedule Instagram Reels, Stories, or Carousels targeted for Indore, Ujjain, Ratlam, Nagda, and Khachrod."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <GlassCard key={item.id} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                    <Camera className="h-3.5 w-3.5 text-[#C5A46D]" />
                    {item.platform} · {item.content_type}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
                <h2 className="font-editorial text-xl font-semibold text-[#3B2926]">{item.title}</h2>
                <p className="text-xs text-[#6E5652] flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C5A46D]" />
                  {formatDateShort(item.scheduled_date)} · {item.target_city}
                </p>
                {item.caption_notes && (
                  <p className="text-xs text-[#3B2926] whitespace-pre-wrap">{item.caption_notes}</p>
                )}
                {item.hashtags && <p className="text-[11px] text-[#A56970]">{item.hashtags}</p>}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E8BFC3]/50">
                <select
                  value={item.status}
                  onChange={(e) =>
                    void updateContentItem(item.id, {
                      status: e.target.value as ContentStatus,
                    }).then(loadData)
                  }
                  className="rounded-xl border border-[#E8BFC3] bg-white px-2.5 py-1 text-xs"
                >
                  {STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => void deleteContentItem(item.id).then(loadData)}
                  aria-label={`Delete ${item.title}`}
                  className="rounded-full p-1.5 text-rose-700 hover:bg-rose-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        title="Schedule Social Media Content"
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Content Title *
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="e.g., Royal Rajputana Bridal Look Transformation"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Platform
              </label>
              <select
                value={form.platform}
                onChange={(e) => setForm((f) => ({ ...f, platform: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="Instagram">Instagram</option>
                <option value="Facebook">Facebook</option>
                <option value="YouTube Shorts">YouTube Shorts</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Format
              </label>
              <select
                value={form.content_type}
                onChange={(e) =>
                  setForm((f) => ({ ...f, content_type: e.target.value as ContentType }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                <option value="REEL">REEL</option>
                <option value="POST">POST</option>
                <option value="STORY">STORY</option>
                <option value="CAROUSEL">CAROUSEL</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Scheduled Date
              </label>
              <input
                type="date"
                required
                value={form.scheduled_date}
                onChange={(e) => setForm((f) => ({ ...f, scheduled_date: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Target City
              </label>
              <select
                value={form.target_city}
                onChange={(e) => setForm((f) => ({ ...f, target_city: e.target.value }))}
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
                value={form.status}
                onChange={(e) =>
                  setForm((f) => ({ ...f, status: e.target.value as ContentStatus }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Caption / Script Notes
            </label>
            <textarea
              rows={2}
              value={form.caption_notes}
              onChange={(e) => setForm((f) => ({ ...f, caption_notes: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm mb-2"
            />
            <input
              type="text"
              value={form.hashtags}
              onChange={(e) => setForm((f) => ({ ...f, hashtags: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-xs"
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
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : "Schedule Content"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
