"use client";

import { useCallback, useState, type FormEvent } from "react";
import Image from "next/image";
import { Edit2, Eye, EyeOff, Palette, Plus, Star, Trash2 } from "lucide-react";
import {
  createServiceItem,
  deleteServiceItem,
  listServicesCatalog,
  updateServiceItem,
} from "@/lib/admin/repository";
import type { ServiceCatalogRecord } from "@/lib/admin/types";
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

const EMPTY_SERVICE = {
  slug: "",
  name: "",
  category: "Bridal",
  description: "",
  price: "",
  price_label: "Contact for Pricing",
  duration: "2-3 Hours",
  image_url: "/images/service-bridal.jpg",
  is_available: true,
  is_featured: false,
  sort_order: "10",
};

export default function AdminServicesPage() {
  const fetcher = useCallback(() => listServicesCatalog(), []);
  const { data: items, loading, error, setError, reload: loadData } = useAdminQuery<
    ServiceCatalogRecord[]
  >(fetcher, []);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ServiceCatalogRecord | null>(null);
  const [form, setForm] = useState(EMPTY_SERVICE);
  const [saving, setSaving] = useState(false);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_SERVICE);
    setModalOpen(true);
  };

  const openEdit = (item: ServiceCatalogRecord) => {
    setEditing(item);
    setForm({
      slug: item.slug,
      name: item.name,
      category: item.category,
      description: item.description,
      price: item.price !== null ? String(item.price) : "",
      price_label: item.price_label,
      duration: item.duration,
      image_url: item.image_url,
      is_available: item.is_available,
      is_featured: item.is_featured,
      sort_order: String(item.sort_order),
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

      const payload = {
        slug,
        name: form.name.trim(),
        category: form.category.trim(),
        description: form.description.trim(),
        price: numericPrice,
        price_label:
          form.price_label.trim() ||
          (numericPrice !== null ? formatInr(numericPrice) : "Contact for Pricing"),
        duration: form.duration.trim(),
        image_url: form.image_url.trim() || "/images/service-bridal.jpg",
        is_available: form.is_available,
        is_featured: form.is_featured,
        sort_order: Number(form.sort_order || 0),
      };

      if (editing) {
        await updateServiceItem(editing.id, payload);
      } else {
        await createServiceItem(payload);
      }

      setModalOpen(false);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save service.");
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (
    item: ServiceCatalogRecord,
    field: "is_available" | "is_featured"
  ) => {
    setError(null);
    try {
      await updateServiceItem(item.id, {
        [field]: !item[field],
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update service.");
    }
  };

  const handleDelete = async (item: ServiceCatalogRecord) => {
    if (!window.confirm(`Delete service "${item.name}"?`)) return;
    setError(null);
    try {
      await deleteServiceItem(item.id);
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete service.");
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Module 5 • Services & Packages"
        title="Makeup Services & Pricing Catalog"
        subtitle="Manage Bridal, Engagement, Party, Reception, Haldi, and Freelance packages. Published pricing and descriptions also hydrate the public website."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Service / Package</span>
          </button>
        }
      />

      {error && <ErrorBanner message={error} onRetry={() => void loadData()} />}

      {loading ? (
        <LoadingState />
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Palette className="h-6 w-6" />}
          title="No Services in Catalog Yet"
          description="Run supabase/migrations/002_seed_defaults.sql to import the 9 default MY BLUSH services, or create a service here."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-full bg-[#3B2926] px-5 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              Create First Service
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <GlassCard key={item.id} className="flex flex-col justify-between gap-4">
              <div>
                <div className="relative h-40 w-full rounded-2xl overflow-hidden bg-[#FDF2F3] mb-4">
                  <Image
                    src={item.image_url}
                    alt={item.name}
                    fill
                    unoptimized
                    className="object-cover"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-full bg-[#FFF9F5]/95 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#A56970]">
                    {item.category}
                  </span>
                  {item.is_featured && (
                    <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#3B2926] px-2.5 py-0.5 text-[10px] font-semibold text-[#C5A46D]">
                      <Star className="h-2.5 w-2.5 fill-current" /> Featured
                    </span>
                  )}
                </div>

                <h3 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  {item.name}
                </h3>
                <p className="text-xs font-semibold text-[#C5A46D] mt-0.5">
                  {item.price !== null ? `${formatInr(item.price)} (${item.price_label})` : item.price_label} •{" "}
                  {item.duration}
                </p>
                <p className="text-xs text-[#6E5652] mt-2 leading-relaxed">{item.description}</p>
              </div>

              <div className="pt-3 border-t border-[#E8BFC3]/50 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => void toggleFlag(item, "is_available")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      item.is_available
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {item.is_available ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                    <span>{item.is_available ? "Available" : "Hidden"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleFlag(item, "is_featured")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      item.is_featured
                        ? "bg-amber-50 text-amber-800"
                        : "bg-[#FDF2F3] text-[#6E5652]"
                    }`}
                  >
                    <Star className="h-3 w-3" />
                    <span>{item.is_featured ? "Featured" : "Standard"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={`Edit ${item.name}`}
                    className="rounded-full p-2 text-[#3B2926] hover:bg-[#FDF2F3]"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(item)}
                    aria-label={`Delete ${item.name}`}
                    className="rounded-full p-2 text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <ModalDialog
        open={modalOpen}
        title={editing ? `Edit ${editing.name}` : "Add Service or Package"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Service Name *
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              >
                <option value="Bridal">Bridal</option>
                <option value="Occasion">Occasion</option>
                <option value="Pre-Wedding">Pre-Wedding</option>
                <option value="Technique">Technique</option>
                <option value="Styling">Styling</option>
                <option value="Freelance">Freelance</option>
                <option value="Package">Package</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Numeric Price (INR)
              </label>
              <input
                type="number"
                min={0}
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="Optional e.g. 15000"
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
                onChange={(e) => setForm({ ...form, price_label: e.target.value })}
                placeholder="e.g. Starting from ₹15,000 or Contact for Pricing"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Duration
              </label>
              <input
                type="text"
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Slug (URL key)
              </label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="auto-generated if blank"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Image URL
            </label>
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => setForm({ ...form, image_url: e.target.value })}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-6 text-xs font-semibold text-[#3B2926]">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_available}
                onChange={(e) => setForm({ ...form, is_available: e.target.checked })}
              />
              <span>Available / Published</span>
            </label>
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.is_featured}
                onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
              />
              <span>Featured Service</span>
            </label>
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
              {saving ? "Saving..." : editing ? "Save Service" : "Add Service"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
