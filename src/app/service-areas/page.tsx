import Link from "next/link";
import { MapPin, Car, ArrowRight } from "lucide-react";
import { BUSINESS_CONFIG, CITY_LANDING_PAGES } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export const metadata = buildPageMetadata({
  title: `Service Areas — Nagda, Khachrod, Ujjain, Indore & Ratlam | ${BUSINESS_CONFIG.brandName}`,
  description:
    "MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi provides bridal and occasion makeup across Nagda, Khachrod, Ujjain, Indore, and Ratlam in Madhya Pradesh.",
  path: "/service-areas",
});

export default function ServiceAreasPage() {
  return (
    <div className="bg-[#FFF9F5]">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>Madhya Pradesh Service Coverage</span>
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] mt-2">
            Cities We Serve
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6E5652] leading-relaxed">
            Based in Nagda, Madhya Pradesh, {BUSINESS_CONFIG.artistName} accepts bridal,
            engagement, reception, and party makeup bookings across five target cities—subject to
            date and travel availability.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {CITY_LANDING_PAGES.map((city) => (
            <article
              key={city.slug}
              className="luxury-card rounded-3xl p-7 flex flex-col justify-between"
            >
              <div>
                <span className="inline-block rounded-full bg-[#FDF2F3] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                  {city.regionLabel}
                </span>
                <h2 className="font-editorial text-3xl font-semibold text-[#3B2926] mt-3">
                  {city.cityName}
                </h2>
                <p className="mt-3 text-sm text-[#6E5652] leading-relaxed">
                  {city.introParagraph}
                </p>
                <div className="mt-4 rounded-2xl bg-[#FFF9F5] border border-[#E8BFC3]/70 p-3.5 text-xs text-[#6E5652] flex items-start gap-2">
                  <Car className="h-4 w-4 text-[#C5A46D] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{city.travelAvailabilityNote}</span>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#E8BFC3]/40 flex flex-wrap items-center justify-between gap-3">
                <Link
                  href={`/${city.slug}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2926] hover:text-[#A56970]"
                >
                  <span>View {city.cityName} Details</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>

                <WhatsAppButton
                  label="Check Availability"
                  message={`Hello Vandana ji (${BUSINESS_CONFIG.brandName}), I would like to check makeup availability in ${city.cityName}.`}
                  trackingLabel={`service_areas_${city.cityName.toLowerCase()}`}
                  trackingLocation="service_areas_page"
                  variant="secondary"
                  className="px-4 py-2 text-xs"
                />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
