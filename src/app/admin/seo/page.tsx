"use client";

import { useCallback, useState, type FormEvent } from "react";
import Link from "next/link";
import { Edit2, ExternalLink, Globe, MapPin } from "lucide-react";
import { listSeoPages, updateSeoPage } from "@/lib/admin/repository";
import type { SeoPageRecord } from "@/lib/admin/types";
import {
  EmptyState,
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

export default function AdminSeoPage() {
  const fetcher = useCallback(() => listSeoPages(), []);
  const { data: pages, loading, error, setError, reload: loadData } = useAdminQuery<
    SeoPageRecord[]
  >(fetcher, []);

  const [editing, setEditing] = useState<SeoPageRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    seo_title: "",
    seo_description: "",
    hero_headline: "",
    hero_subheading: "",
    local_keywords: "",
    travel_note: "",
    is_active: true,
  });

  const openEdit = (page: SeoPageRecord) => {
    setEditing(page);
    setForm({
      seo_title: page.seo_title,
      seo_description: page.seo_description,
      hero_headline: page.hero_headline,
      hero_subheading: page.hero_subheading,
      local_keywords: page.local_keywords,
      travel_note: page.travel_note,
      is_active: page.is_active,
    });
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    setError(null);
    try {
      await updateSeoPage(editing.id, form);
      setEditing(null);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update SEO page.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Malwa Regional Visibility"
        title="Local SEO Management"
        subtitle="Manage search metadata, local keywords, and travel coverage notes for Indore, Ujjain, Ratlam, Nagda, and Khachrod."
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingState />
      ) : pages.length === 0 ? (
        <EmptyState
          icon={<Globe className="h-6 w-6" />}
          title="No SEO pages seeded"
          description="Apply D1 migration 0003_workers_platform_features.sql to manage city SEO settings."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {pages.map((page) => (
            <GlassCard key={page.id} className="space-y-3 flex flex-col justify-between">
              <div className="space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#FDF2F3] border border-[#E8BFC3] text-[#A56970]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                        {page.city_name}
                      </h2>
                      <p className="text-[11px] text-[#6E5652]">/{page.slug}</p>
                    </div>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold border ${
                      page.is_active
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-stone-100 text-stone-600 border-stone-200"
                    }`}
                  >
                    {page.is_active ? "Indexed" : "Paused"}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                    SEO Title
                  </p>
                  <p className="text-sm font-semibold text-[#3B2926]">{page.seo_title}</p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                    Meta Description
                  </p>
                  <p className="text-xs text-[#6E5652] leading-relaxed">{page.seo_description}</p>
                </div>

                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                    Keywords
                  </p>
                  <p className="text-xs text-[#3B2926]">{page.local_keywords}</p>
                </div>

                {page.travel_note && (
                  <p className="text-xs rounded-2xl bg-[#FFF9F5]/85 border border-[#E8BFC3]/50 px-3 py-2 text-[#6E5652]">
                    {page.travel_note}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E8BFC3]/50">
                <Link
                  href={`/${page.slug}`}
                  target="_blank"
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A56970] hover:underline"
                >
                  <span>Preview Live City Page</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => openEdit(page)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-1.5 text-xs font-semibold text-[#FFF9F5]"
                >
                  <Edit2 className="h-3.5 w-3.5 text-[#C5A46D]" />
                  <span>Edit SEO</span>
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ModalDialog
        open={Boolean(editing)}
        title={editing ? `Edit Local SEO — ${editing.city_name}` : "Edit SEO"}
        onClose={() => setEditing(null)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              SEO Page Title *
            </label>
            <input
              type="text"
              required
              value={form.seo_title}
              onChange={(e) => setForm((f) => ({ ...f, seo_title: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Meta Description
            </label>
            <textarea
              rows={2}
              value={form.seo_description}
              onChange={(e) => setForm((f) => ({ ...f, seo_description: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Hero Headline
            </label>
            <input
              type="text"
              value={form.hero_headline}
              onChange={(e) => setForm((f) => ({ ...f, hero_headline: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Target Keywords (comma-separated)
            </label>
            <textarea
              rows={2}
              value={form.local_keywords}
              onChange={(e) => setForm((f) => ({ ...f, local_keywords: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Outstation / Travel Note
            </label>
            <input
              type="text"
              value={form.travel_note}
              onChange={(e) => setForm((f) => ({ ...f, travel_note: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm((f) => ({ ...f, is_active: e.target.checked }))}
              className="accent-[#3B2926]"
            />
            <span>Active in Local SEO Directory</span>
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : "Save SEO"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
