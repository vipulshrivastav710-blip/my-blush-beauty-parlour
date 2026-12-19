"use client";

import { useCallback, useState, type FormEvent } from "react";
import { Check, Edit2, Eye, EyeOff, Package, Plus, Star, Trash2 } from "lucide-react";
import {
  createPackage,
  deletePackage,
  listPackages,
  updatePackage,
} from "@/lib/admin/repository";
import type { PackageRecord } from "@/lib/admin/types";
import { formatInr } from "@/lib/admin/utils";
import {
  EmptyState,
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const EMPTY_FORM = {
  slug: "",
  name: "",
  category: "Bridal",
  price: "",
  price_label: "Contact for Pricing",
  ideal_for: "",
  description: "",
  includes_text: "",
  is_featured: false,
  is_available: true,
  sort_order: "10",
};

export default function AdminPackagesPage() {
  const fetcher = useCallback(() => listPackages(), []);
  const { data: items, loading, error, setError, reload: loadData } = useAdminQuery<PackageRecord[]>(
    fetcher,
    []
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<PackageRecord | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (pkg: PackageRecord) => {
    setEditing(pkg);
    setForm({
      slug: pkg.slug,
      name: pkg.name,
      category: pkg.category,
      price: pkg.price !== null ? String(pkg.price) : "",
      price_label: pkg.price_label,
      ideal_for: pkg.ideal_for,
      description: pkg.description,
      includes_text: pkg.includes.join("\n"),
      is_featured: pkg.is_featured,
      is_available: pkg.is_available,
      sort_order: String(pkg.sort_order),
    });
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const numericPrice = form.price.trim() ? Number(form.price) : null;
      const slug =
        form.slug.trim() ||
        form.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "");
      const includes = form.includes_text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        slug,
        name: form.name.trim(),
        category: form.category.trim() || "Bridal",
        price: numericPrice,
        price_label:
          form.price_label.trim() ||
          (numericPrice !== null ? formatInr(numericPrice) : "Contact for Pricing"),
        ideal_for: form.ideal_for.trim(),
        description: form.description.trim(),
        includes,
        is_featured: form.is_featured,
        is_available: form.is_available,
        sort_order: Number(form.sort_order || 0),
      };

      if (editing) {
        await updatePackage(editing.id, payload);
      } else {
        await createPackage(payload);
      }
      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save package.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (pkg: PackageRecord, field: "is_available" | "is_featured") => {
    try {
      await updatePackage(pkg.id, { [field]: !pkg[field] });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async (pkg: PackageRecord) => {
    if (!window.confirm(`Delete package "${pkg.name}"?`)) return;
    try {
      await deletePackage(pkg.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Bridal & Occasion Bundles"
        title="Makeup Packages"
        subtitle="Manage bridal, engagement, party, and freelance makeup packages stored in Cloudflare D1."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5] shadow-md hover:bg-[#523A36]"
          >
            <Plus className="h-4 w-4 text-[#C5A46D]" />
            <span>Add Package</span>
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Package className="h-6 w-6" />}
          title="No packages found"
          description="Create custom bridal, party, or reception packages to use in bookings and quotations."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5]"
            >
              Add First Package
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((pkg) => (
            <GlassCard key={pkg.id} className="flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#A56970]">
                      {pkg.category}
                    </span>
                    <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                      {pkg.name}
                    </h2>
                    {pkg.ideal_for && (
                      <p className="text-xs text-[#6E5652] mt-0.5">Ideal for: {pkg.ideal_for}</p>
                    )}
                  </div>
                  <div className="text-right">
                    <p className="font-editorial text-xl font-semibold text-[#3B2926]">
                      {pkg.price !== null ? formatInr(pkg.price) : pkg.price_label}
                    </p>
                    <p className="text-[11px] text-[#6E5652]">
                      {pkg.is_available ? "Visible" : "Hidden"}
                      {pkg.is_featured ? " · Featured" : ""}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[#6E5652] leading-relaxed">{pkg.description}</p>

                {pkg.includes.length > 0 && (
                  <ul className="space-y-1.5 rounded-2xl bg-[#FFF9F5]/85 border border-[#E8BFC3]/50 p-3.5 text-xs text-[#3B2926]">
                    {pkg.includes.map((inc, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="h-3.5 w-3.5 text-[#C5A46D] shrink-0 mt-0.5" />
                        <span>{inc}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E8BFC3]/50">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleToggle(pkg, "is_available")}
                    className="inline-flex items-center gap-1 rounded-full border border-[#E8BFC3] bg-white px-3 py-1.5 text-xs text-[#3B2926]"
                  >
                    {pkg.is_available ? (
                      <Eye className="h-3.5 w-3.5 text-emerald-700" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5 text-stone-400" />
                    )}
                    <span>{pkg.is_available ? "Active" : "Paused"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleToggle(pkg, "is_featured")}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs ${
                      pkg.is_featured
                        ? "border-[#C5A46D] bg-[#C5A46D]/15 text-[#3B2926]"
                        : "border-[#E8BFC3] bg-white text-[#6E5652]"
                    }`}
                  >
                    <Star className="h-3.5 w-3.5 text-[#C5A46D]" />
                    <span>{pkg.is_featured ? "Featured" : "Feature"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEdit(pkg)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F3] border border-[#E8BFC3] px-3 py-1.5 text-xs font-medium text-[#3B2926]"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(pkg)}
                    aria-label={`Delete ${pkg.name}`}
                    className="rounded-full border border-rose-200 bg-white p-1.5 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : "Create Makeup Package"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Package Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="e.g., Signature Bridal Couture"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <input
                type="text"
                value={form.category}
                onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                placeholder="Bridal / Party / Occasion"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Numeric Price (INR)
              </label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                placeholder="Optional"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Display Price Label
              </label>
              <input
                type="text"
                value={form.price_label}
                onChange={(e) => setForm((f) => ({ ...f, price_label: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Sort Order
              </label>
              <input
                type="number"
                value={form.sort_order}
                onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Ideal For
            </label>
            <input
              type="text"
              value={form.ideal_for}
              onChange={(e) => setForm((f) => ({ ...f, ideal_for: e.target.value }))}
              placeholder="Wedding ceremony & pheras"
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Package Inclusions (one per line)
            </label>
            <textarea
              rows={4}
              value={form.includes_text}
              onChange={(e) => setForm((f) => ({ ...f, includes_text: e.target.value }))}
              placeholder={"Luxury skin prep & HD base\nHairstyling, dupatta & jewellery setting\nPremium lashes & finishing mist"}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-5 pt-1">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm((f) => ({ ...f, is_available: e.target.checked }))}
                className="accent-[#3B2926]"
              />
              <span>Available for Booking</span>
            </label>
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm((f) => ({ ...f, is_featured: e.target.checked }))}
                className="accent-[#3B2926]"
              />
              <span>Featured Package</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2">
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
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5] disabled:opacity-60"
            >
              {saving ? "Saving..." : editing ? "Save Package" : "Create Package"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
