"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { X, Info, Sparkles } from "lucide-react";
import {
  GALLERY_ITEMS,
  type GalleryCategory,
  type GalleryItem,
} from "@/config/business";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { fetchPublicPortfolioItems } from "@/lib/admin/repository";

type DisplayGalleryItem = GalleryItem & {
  beforeImageUrl?: string;
  afterImageUrl?: string;
};

const CATEGORIES: Array<"All" | GalleryCategory> = [
  "All",
  "Bridal",
  "Engagement",
  "Reception",
  "Party",
  "Traditional",
  "HD / Airbrush",
];

interface PortfolioGalleryProps {
  limit?: number;
  showFilters?: boolean;
}

export function PortfolioGallery({
  limit,
  showFilters = true,
}: PortfolioGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | GalleryCategory>("All");
  const [activeItem, setActiveItem] = useState<DisplayGalleryItem | null>(null);
  const [liveItems, setLiveItems] = useState<DisplayGalleryItem[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicPortfolioItems()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        setLiveItems(
          rows.map((item) => ({
            id: item.id,
            title: item.title,
            category: item.category,
            image: item.image_url,
            alt: `${item.title} — ${item.category} by Vandana Raghuvanshi`,
            caption: item.caption || `${item.category} look by MY BLUSH BEAUTY PARLOUR`,
            isSampleEditorial: false,
            beforeImageUrl: item.before_image_url || undefined,
            afterImageUrl: item.after_image_url || undefined,
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const sourceItems: DisplayGalleryItem[] = liveItems.length > 0 ? liveItems : GALLERY_ITEMS;

  const filtered =
    selectedCategory === "All"
      ? sourceItems
      : sourceItems.filter((item) => item.category === selectedCategory);

  const visibleItems = limit ? filtered.slice(0, limit) : filtered;
  const hasOnlySampleItems = visibleItems.some((item) => item.isSampleEditorial);

  return (
    <div>
      {hasOnlySampleItems && (
        <div className="mb-7 rounded-2xl border border-[#C5A46D]/35 bg-[#FDF2F3] px-4 py-3.5 text-xs sm:text-sm text-[#6E5652] flex items-start gap-2.5">
          <Info className="h-4 w-4 text-[#A56970] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Transparency Notice:</strong> Images currently shown below are curated
            sample editorial lookbook previews illustrating style categories. Real client
            photographs by Vandana Raghuvanshi will be published here only with client permission.
          </p>
        </div>
      )}

      {showFilters && (
        <div
          className="flex flex-wrap items-center justify-center gap-2.5 mb-8"
          role="tablist"
          aria-label="Filter portfolio by category"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`rounded-full px-4 py-2 text-xs sm:text-sm font-medium transition-all ${
                  active
                    ? "bg-[#3B2926] text-[#FFF9F5] shadow-sm"
                    : "bg-white text-[#6E5652] border border-[#E8BFC3] hover:border-[#C58B91] hover:text-[#3B2926]"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visibleItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setActiveItem(item)}
            className="group luxury-card rounded-3xl overflow-hidden text-left focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
          >
            <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#FDF2F3]">
              <Image
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#3B2926]/85 via-[#3B2926]/35 to-transparent p-5 text-[#FFF9F5]">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C5A46D]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#3B2926]">
                  <Sparkles className="h-2.5 w-2.5" aria-hidden="true" />
                  {item.category}
                </span>
                <h3 className="font-editorial text-xl font-semibold mt-2">{item.title}</h3>
                {item.isSampleEditorial && (
                  <p className="text-[11px] text-[#E8BFC3] mt-0.5">
                    Sample Editorial Style Preview
                  </p>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {activeItem && (
        <div
          className="animate-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-[#3B2926]/80 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label={activeItem.title}
          onClick={() => setActiveItem(null)}
        >
          <div
            className="animate-modal-in relative w-full max-w-2xl rounded-3xl bg-[#FFF9F5] overflow-hidden shadow-2xl border border-[#C5A46D]/40"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setActiveItem(null)}
              aria-label="Close look preview"
              className="absolute right-4 top-4 z-10 rounded-full bg-[#FFF9F5]/90 p-2 text-[#3B2926] shadow hover:bg-white"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="relative aspect-[3/4] w-full bg-[#FDF2F3]">
                <Image
                  src={activeItem.image}
                  alt={activeItem.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, 350px"
                  className="object-cover"
                />
              </div>
              <div className="p-6 sm:p-8 flex flex-col justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A56970]">
                    {activeItem.category}
                  </span>
                  <h3 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3B2926] mt-2">
                    {activeItem.title}
                  </h3>
                  <p className="mt-3 text-xs sm:text-sm text-[#6E5652] leading-relaxed">
                    {activeItem.caption}
                  </p>
                  {(activeItem.beforeImageUrl || activeItem.afterImageUrl) && (
                    <div className="mt-4 grid grid-cols-2 gap-2.5">
                      {activeItem.beforeImageUrl && (
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A56970] mb-1">
                            Before
                          </p>
                          <div className="relative h-24 w-full overflow-hidden rounded-xl border border-[#E8BFC3]">
                            <Image
                              src={activeItem.beforeImageUrl}
                              alt={`${activeItem.title} before`}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        </div>
                      )}
                      {activeItem.afterImageUrl && (
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A56970] mb-1">
                            After
                          </p>
                          <div className="relative h-24 w-full overflow-hidden rounded-xl border border-[#C5A46D]/50">
                            <Image
                              src={activeItem.afterImageUrl}
                              alt={`${activeItem.title} after`}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-6 pt-5 border-t border-[#E8BFC3]/50 space-y-3">
                  <p className="text-xs text-[#6E5652]">
                    Want a custom look inspired by this style? Send an enquiry on WhatsApp.
                  </p>
                  <WhatsAppButton
                    label="Enquire About This Look"
                    message={`Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I liked the "${activeItem.title}" (${activeItem.category}) style on your website and would like to enquire about availability and pricing.`}
                    trackingLabel={`portfolio_lightbox_${activeItem.id}`}
                    trackingLocation="portfolio_lightbox"
                    variant="primary"
                    className="w-full"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
