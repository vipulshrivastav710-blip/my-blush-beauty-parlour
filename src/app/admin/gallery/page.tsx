"use client";

import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import {
  CheckCircle2,
  FolderLock,
  Globe,
  ImagePlus,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import {
  createPortfolioItem,
  createTestimonial,
  deleteMediaAsset,
  deletePortfolioItem,
  deleteTestimonial,
  listMediaAssets,
  listPortfolioItems,
  listTestimonials,
  updatePortfolioItem,
  updateTestimonial,
  uploadPortfolioImage,
} from "@/lib/admin/repository";
import type {
  MediaAssetRecord,
  MediaVisibility,
  PortfolioCategory,
  PortfolioItemRecord,
  TestimonialRecord,
} from "@/lib/admin/types";
import {
  ErrorBanner,
  GlassCard,
  LoadingState,
  ModalDialog,
  PageHeader,
} from "@/components/admin/AdminUi";
import { useAdminQuery } from "@/components/admin/useAdminQuery";

const PORTFOLIO_CATEGORIES: PortfolioCategory[] = [
  "Bridal",
  "Engagement",
  "Reception",
  "Party",
  "Traditional",
  "HD / Airbrush",
];

type GalleryBundle = {
  reviews: TestimonialRecord[];
  portfolio: PortfolioItemRecord[];
  media: MediaAssetRecord[];
};

const INITIAL_BUNDLE: GalleryBundle = {
  reviews: [],
  portfolio: [],
  media: [],
};

export default function AdminGalleryPage() {
  const fetcher = useCallback(async (): Promise<GalleryBundle> => {
    const [reviews, portfolio, media] = await Promise.all([
      listTestimonials(),
      listPortfolioItems(),
      listMediaAssets(),
    ]);
    return { reviews, portfolio, media };
  }, []);

  const { data, loading, error, setError, reload: loadData } = useAdminQuery(
    fetcher,
    INITIAL_BUNDLE
  );
  const { reviews, portfolio, media } = data;

  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [r2UploadVis, setR2UploadVis] = useState<MediaVisibility>("PUBLIC");
  const [r2UploadTitle, setR2UploadTitle] = useState("");

  const [reviewForm, setReviewForm] = useState({
    client_name: "",
    city: "Nagda",
    service: "Bridal Makeup",
    quote: "",
    verified_source: "Google Review",
    is_approved: true,
    is_featured: false,
  });

  const [portForm, setPortForm] = useState({
    title: "",
    category: "Bridal" as PortfolioCategory,
    image_url: "",
    before_image_url: "",
    after_image_url: "",
    caption: "",
    is_featured: true,
    is_published: true,
  });

  const handleSaveReview = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createTestimonial(reviewForm);
      setReviewModalOpen(false);
      setReviewForm({
        client_name: "",
        city: "Nagda",
        service: "Bridal Makeup",
        quote: "",
        verified_source: "Google Review",
        is_approved: true,
        is_featured: false,
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save testimonial.");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePortfolio = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await createPortfolioItem({
        ...portForm,
        sort_order: portfolio.length + 1,
      });
      setPortfolioModalOpen(false);
      setPortForm({
        title: "",
        category: "Bridal",
        image_url: "",
        before_image_url: "",
        after_image_url: "",
        caption: "",
        is_featured: true,
        is_published: true,
      });
      await loadData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save portfolio look.");
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    field: "image_url" | "before_image_url" | "after_image_url"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField(field);
    setError(null);
    try {
      const publicUrl = await uploadPortfolioImage(file, "PUBLIC", portForm.title || file.name);
      setPortForm((prev) => ({ ...prev, [field]: publicUrl }));
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Image upload requires Cloudflare R2 MEDIA_BUCKET binding. You can also paste an image URL."
      );
    } finally {
      setUploadingField(null);
    }
  };

  const handleVaultUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingField("vault");
    setError(null);
    try {
      await uploadPortfolioImage(file, r2UploadVis, r2UploadTitle.trim() || file.name);
      setR2UploadTitle("");
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Upload requires Cloudflare R2 MEDIA_BUCKET binding in wrangler.jsonc."
      );
    } finally {
      setUploadingField(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Gallery, R2 Storage & Reviews"
        title="Gallery & Testimonials"
        subtitle="Manage public portfolio looks, Before/After showcases, private client R2 assets, and client reviews."
        actions={
          <>
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#E8BFC3] bg-white px-4 py-2.5 text-xs font-semibold text-[#3B2926]"
            >
              <Plus className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>Add Testimonial</span>
            </button>
            <button
              type="button"
              onClick={() => setPortfolioModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-5 py-2.5 text-xs font-semibold text-[#FFF9F5] shadow-md"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#C5A46D]" />
              <span>Add Portfolio Look</span>
            </button>
          </>
        }
      />

      {error && <ErrorBanner message={error} onRetry={loadData} />}

      {loading ? (
        <LoadingState />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <GlassCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  Client Testimonials
                </h2>
                <span className="text-xs text-[#6E5652]">
                  {reviews.filter((r) => r.is_approved).length} approved
                </span>
              </div>

              {reviews.length === 0 ? (
                <p className="text-xs text-[#6E5652]">
                  Add verified Google or Instagram client reviews to display on the website.
                </p>
              ) : (
                <div className="space-y-3">
                  {reviews.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-2xl bg-[#FFF9F5]/90 border border-[#E8BFC3]/55 p-4 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-semibold text-sm text-[#3B2926]">{rev.client_name}</p>
                          <p className="text-xs text-[#6E5652]">
                            {rev.service} · {rev.city} · {rev.verified_source}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteTestimonial(rev.id).then(loadData)}
                          aria-label={`Delete review from ${rev.client_name}`}
                          className="rounded-full p-1 text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#3B2926] italic">&ldquo;{rev.quote}&rdquo;</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() =>
                            void updateTestimonial(rev.id, {
                              is_approved: !rev.is_approved,
                            }).then(loadData)
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold border ${
                            rev.is_approved
                              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                              : "bg-stone-100 text-stone-700 border-stone-200"
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          <span>{rev.is_approved ? "Approved (Public)" : "Approve Review"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void updateTestimonial(rev.id, {
                              is_featured: !rev.is_featured,
                            }).then(loadData)
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold border ${
                            rev.is_featured
                              ? "bg-[#C5A46D]/20 text-[#3B2926] border-[#C5A46D]"
                              : "bg-white text-[#6E5652] border-[#E8BFC3]"
                          }`}
                        >
                          <Star className="h-3 w-3 text-[#C5A46D]" />
                          <span>{rev.is_featured ? "Featured" : "Feature"}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>

            <GlassCard className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  Portfolio &amp; Before/After Looks
                </h2>
                <span className="text-xs text-[#6E5652]">{portfolio.length} items</span>
              </div>

              {portfolio.length === 0 ? (
                <p className="text-xs text-[#6E5652]">
                  Upload bridal &amp; editorial looks or Before/After pairs to sync with the gallery.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl bg-[#FFF9F5]/90 border border-[#E8BFC3]/55 overflow-hidden flex flex-col"
                    >
                      <div className="relative h-36 w-full bg-[#FDF2F3]">
                        {item.image_url && (
                          <Image
                            src={item.image_url}
                            alt={item.title}
                            fill
                            unoptimized
                            className="object-cover"
                            sizes="(max-width: 768px) 100vw, 320px"
                          />
                        )}
                      </div>
                      <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                            {item.category}
                          </p>
                          <p className="text-sm font-semibold text-[#3B2926]">{item.title}</p>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E8BFC3]/40">
                          <button
                            type="button"
                            onClick={() =>
                              void updatePortfolioItem(item.id, {
                                is_published: !item.is_published,
                              }).then(loadData)
                            }
                            className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                              item.is_published
                                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                                : "bg-stone-100 text-stone-600"
                            }`}
                          >
                            {item.is_published ? "Published" : "Hidden"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void deletePortfolioItem(item.id).then(loadData)}
                            aria-label={`Delete ${item.title}`}
                            className="rounded-full p-1 text-rose-700"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>

          {/* Cloudflare R2 Media Vault (Public & Private Assets) */}
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
                  Cloudflare R2 Media Library
                </h2>
                <p className="text-xs text-[#6E5652]">
                  Upload PUBLIC website assets or PRIVATE owner-only bridal trial &amp; reference photos.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={r2UploadTitle}
                  onChange={(e) => setR2UploadTitle(e.target.value)}
                  placeholder="Asset label"
                  className="rounded-full border border-[#E8BFC3] bg-white px-3.5 py-1.5 text-xs"
                />
                <select
                  value={r2UploadVis}
                  onChange={(e) => setR2UploadVis(e.target.value as MediaVisibility)}
                  className="rounded-full border border-[#E8BFC3] bg-white px-3 py-1.5 text-xs font-medium"
                >
                  <option value="PUBLIC">PUBLIC</option>
                  <option value="PRIVATE">PRIVATE (Admin Only)</option>
                </select>
                <label className="inline-flex items-center gap-1.5 rounded-full bg-[#3B2926] px-4 py-1.5 text-xs font-semibold text-[#FFF9F5] cursor-pointer">
                  <Upload className="h-3.5 w-3.5 text-[#C5A46D]" />
                  <span>{uploadingField === "vault" ? "Uploading..." : "Upload to R2"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleVaultUpload(e)}
                  />
                </label>
              </div>
            </div>

            {media.length === 0 ? (
              <p className="text-xs text-[#6E5652]">No R2 assets uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {media.map((asset) => {
                  const srcUrl =
                    asset.visibility === "PRIVATE"
                      ? `/api/admin/media/file/${encodeURIComponent(asset.r2_key)}`
                      : `/api/public/media/${encodeURIComponent(asset.r2_key)}`;
                  return (
                    <div
                      key={asset.id}
                      className="rounded-2xl bg-[#FFF9F5]/90 border border-[#E8BFC3]/60 overflow-hidden"
                    >
                      <div className="relative h-28 w-full bg-[#FDF2F3]">
                        <Image
                          src={srcUrl}
                          alt={asset.title}
                          fill
                          unoptimized
                          className="object-cover"
                          sizes="240px"
                        />
                      </div>
                      <div className="p-3 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-[#3B2926] truncate">
                            {asset.title}
                          </p>
                          <p className="text-[11px] text-[#6E5652] inline-flex items-center gap-1">
                            {asset.visibility === "PRIVATE" ? (
                              <FolderLock className="h-3 w-3 text-[#A56970]" />
                            ) : (
                              <Globe className="h-3 w-3 text-emerald-700" />
                            )}
                            <span>{asset.visibility}</span>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => void deleteMediaAsset(asset.id).then(loadData)}
                          aria-label={`Delete ${asset.title}`}
                          className="rounded-full p-1 text-rose-700 hover:bg-rose-50 shrink-0"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </GlassCard>
        </div>
      )}

      <ModalDialog
        open={reviewModalOpen}
        title="Add Client Testimonial"
        onClose={() => setReviewModalOpen(false)}
      >
        <form onSubmit={handleSaveReview} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Client Name *
              </label>
              <input
                type="text"
                required
                value={reviewForm.client_name}
                onChange={(e) => setReviewForm((f) => ({ ...f, client_name: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                City
              </label>
              <select
                value={reviewForm.city}
                onChange={(e) => setReviewForm((f) => ({ ...f, city: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                {BUSINESS_CONFIG.targetCities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Service
              </label>
              <input
                type="text"
                value={reviewForm.service}
                onChange={(e) => setReviewForm((f) => ({ ...f, service: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Source
              </label>
              <input
                type="text"
                value={reviewForm.verified_source}
                onChange={(e) => setReviewForm((f) => ({ ...f, verified_source: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Review Quote *
            </label>
            <textarea
              required
              rows={3}
              value={reviewForm.quote}
              onChange={(e) => setReviewForm((f) => ({ ...f, quote: e.target.value }))}
              className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setReviewModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : "Save Testimonial"}
            </button>
          </div>
        </form>
      </ModalDialog>

      <ModalDialog
        open={portfolioModalOpen}
        title="Add Portfolio / Before-After Look"
        onClose={() => setPortfolioModalOpen(false)}
      >
        <form onSubmit={handleSavePortfolio} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Title *
              </label>
              <input
                type="text"
                required
                value={portForm.title}
                onChange={(e) => setPortForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Royal Bridal Crimson Look"
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Category
              </label>
              <select
                value={portForm.category}
                onChange={(e) =>
                  setPortForm((f) => ({ ...f, category: e.target.value as PortfolioCategory }))
                }
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-sm"
              >
                {PORTFOLIO_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
              Main Image URL *
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                required
                value={portForm.image_url}
                onChange={(e) => setPortForm((f) => ({ ...f, image_url: e.target.value }))}
                placeholder="/images/service-bridal.jpg or R2 URL"
                className="flex-1 rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm"
              />
              <label className="inline-flex items-center gap-1 rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-xs font-semibold cursor-pointer">
                <Upload className="h-3.5 w-3.5" />
                <span>{uploadingField === "image_url" ? "..." : "Upload"}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImageUpload(e, "image_url")}
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                Before Photo URL
              </label>
              <input
                type="text"
                value={portForm.before_image_url}
                onChange={(e) => setPortForm((f) => ({ ...f, before_image_url: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1">
                After Photo URL
              </label>
              <input
                type="text"
                value={portForm.after_image_url}
                onChange={(e) => setPortForm((f) => ({ ...f, after_image_url: e.target.value }))}
                className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPortfolioModalOpen(false)}
              className="rounded-full border border-[#E8BFC3] px-5 py-2 text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#3B2926] px-6 py-2 text-xs font-semibold text-[#FFF9F5]"
            >
              {saving ? "Saving..." : "Save Portfolio Look"}
            </button>
          </div>
        </form>
      </ModalDialog>
    </div>
  );
}
