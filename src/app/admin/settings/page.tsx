"use client";

import { useCallback, useMemo, useState, type FormEvent } from "react";
import { Clock, Save, Settings } from "lucide-react";
import { getAdminSettings, updateAdminSettings } from "@/lib/admin/repository";
import type { BusinessSettingRecord, CronRunRecord } from "@/lib/admin/types";
import { formatDateShort } from "@/lib/admin/utils";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  PageHeader,
  StatusBadge,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

type SettingsBundle = {
  settings: BusinessSettingRecord[];
  cronRuns: CronRunRecord[];
};

const INITIAL_BUNDLE: SettingsBundle = { settings: [], cronRuns: [] };

const FIELD_LABELS: Array<{ key: string; label: string; hint: string }> = [
  { key: "brand_name", label: "Studio Brand Name", hint: "Shown on invoices & headers" },
  { key: "artist_name", label: "Lead Makeup Artist", hint: "Vandana Raghuvanshi" },
  { key: "whatsapp_number", label: "WhatsApp Number (Country Code)", hint: "e.g. 919179331169" },
  { key: "studio_city", label: "Primary Studio City", hint: "Nagda, Madhya Pradesh" },
  { key: "service_cities", label: "Service Coverage Cities", hint: "Nagda, Khachrod, Ujjain, Indore, Ratlam" },
  { key: "instagram_handle", label: "Instagram Handle", hint: "@myblush_beauty" },
  { key: "booking_advance_percent", label: "Default Booking Advance (%)", hint: "Typical bridal advance % (e.g. 30)" },
];

export default function AdminSettingsPage() {
  const fetcher = useCallback(() => getAdminSettings(), []);
  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );

  const [draftOverrides, setDraftOverrides] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  const values = useMemo(() => {
    const mapped: Record<string, string> = {};
    for (const row of data.settings) {
      mapped[row.key] = row.value;
    }
    return { ...mapped, ...draftOverrides };
  }, [data.settings, draftOverrides]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    setError(null);
    try {
      await updateAdminSettings(values);
      setDraftOverrides({});
      setSavedMsg("Business settings saved to Cloudflare D1.");
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Workers Configuration & Cron"
        title="Studio Settings & Automation"
        subtitle="Manage studio configuration stored in Cloudflare D1 and inspect scheduled Cron Trigger execution logs."
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <GlassCard className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <Settings className="h-5 w-5 text-[#A56970]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Studio Configuration
              </h2>
            </div>

            {savedMsg && (
              <div className="mb-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-medium text-emerald-900">
                {savedMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {FIELD_LABELS.map((field) => (
                  <div key={field.key}>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1">
                      {field.label}
                    </label>
                    <input
                      type="text"
                      value={values[field.key] ?? ""}
                      onChange={(e) =>
                        setDraftOverrides((prev) => ({ ...prev, [field.key]: e.target.value }))
                      }
                      placeholder={field.hint}
                      className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-6 py-2.5 text-xs font-semibold text-[#FFF9F5] shadow-md disabled:opacity-60"
                >
                  <Save className="h-4 w-4 text-[#C5A46D]" />
                  <span>{saving ? "Saving Settings..." : "Save Studio Settings"}</span>
                </button>
              </div>
            </form>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#A56970]" />
              <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                Cron Trigger History
              </h2>
            </div>
            <p className="text-xs text-[#6E5652]">
              Daily Cloudflare Cron (<code className="bg-white px-1 rounded">0 3 * * *</code>) cleans expired login rate-limit windows and archives upcoming appointment &amp; follow-up summaries to R2.
            </p>
            {data.cronRuns.length === 0 ? (
              <p className="text-xs text-[#6E5652] rounded-2xl bg-[#FFF9F5] border border-[#E8BFC3]/50 p-3">
                No scheduled cron runs recorded yet. Runs automatically on Cloudflare Workers or via local wrangler cron test.
              </p>
            ) : (
              <div className="space-y-2.5">
                {data.cronRuns.map((run) => {
                  let summaryText = run.summary_json;
                  try {
                    const parsed = JSON.parse(run.summary_json) as {
                      prunedRateLimits?: number;
                      tomorrowsAppointments?: number;
                      dueLeadFollowUps?: number;
                    };
                    summaryText = `Pruned ${parsed.prunedRateLimits ?? 0} rate-limit records · ${parsed.tomorrowsAppointments ?? 0} appointments tomorrow · ${parsed.dueLeadFollowUps ?? 0} follow-ups due`;
                  } catch {
                    // keep raw JSON string
                  }
                  return (
                    <div
                      key={run.id}
                      className="rounded-2xl bg-[#FFF9F5]/90 border border-[#E8BFC3]/60 p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#3B2926]">{run.job_name}</span>
                        <StatusBadge status="COMPLETED" />
                      </div>
                      <p className="text-[11px] text-[#6E5652]">{summaryText}</p>
                      <p className="text-[10px] text-[#A56970]">{formatDateShort(run.ran_at)}</p>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}
