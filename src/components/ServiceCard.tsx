"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { MakeupService } from "@/config/business";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { fetchPublicServicesCatalog } from "@/lib/admin/repository";
import type { ServiceCatalogRecord } from "@/lib/admin/types";

let catalogCachePromise: Promise<ServiceCatalogRecord[]> | null = null;

function getSharedPublicServices(): Promise<ServiceCatalogRecord[]> {
  if (!catalogCachePromise) {
    catalogCachePromise = fetchPublicServicesCatalog().catch(() => []);
  }
  return catalogCachePromise;
}

interface ServiceCardProps {
  service: MakeupService;
  locationContext?: string;
}

export function ServiceCard({ service, locationContext = "services_grid" }: ServiceCardProps) {
  const [liveOverride, setLiveOverride] = useState<ServiceCatalogRecord | null>(null);

  useEffect(() => {
    let active = true;
    getSharedPublicServices().then((items) => {
      if (!active) return;
      const match = items.find((item) => item.slug === service.slug);
      if (match) setLiveOverride(match);
    });
    return () => {
      active = false;
    };
  }, [service.slug]);

  const title = liveOverride?.name || service.title;
  const priceLabel = liveOverride?.price_label || service.priceLabel;
  const shortDescription = liveOverride?.description || service.shortDescription;
  const imageSrc = liveOverride?.image_url || service.image;
  const category = liveOverride?.category || service.category;

  return (
    <article className="group luxury-card rounded-3xl overflow-hidden flex flex-col">
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FDF2F3]">
        <Image
          src={imageSrc}
          alt={service.imageAlt}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
        />
        {service.isSamplePlaceholderImage && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#3B2926]/80 backdrop-blur-sm px-2.5 py-1 text-[10px] font-medium tracking-wide text-[#FFF9F5]">
            Editorial Concept Preview
          </span>
        )}
        <span className="absolute top-3 right-3 rounded-full bg-[#FFF9F5]/95 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#A56970] border border-[#C5A46D]/30">
          {category}
        </span>
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-editorial text-2xl font-semibold text-[#3B2926]">
            {title}
          </h3>
        </div>
        <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[#C5A46D]">
          {priceLabel}
        </p>
        <p className="mt-3 text-sm text-[#6E5652] leading-relaxed flex-1">
          {shortDescription}
        </p>

        <div className="mt-6 pt-4 border-t border-[#E8BFC3]/40 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/${service.slug}`}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2926] hover:text-[#A56970] transition-colors"
          >
            <span>Explore Details</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </Link>

          <WhatsAppButton
            label="Book via WhatsApp"
            message={service.whatsappPrefill}
            trackingLabel={`service_card_${service.slug}`}
            trackingLocation={locationContext}
            variant="secondary"
            className="px-4 py-2 text-xs"
          />
        </div>
      </div>
    </article>
  );
}
