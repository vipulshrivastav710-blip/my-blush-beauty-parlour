import Link from "next/link";
import { MapPin, Car, Sparkles, ArrowRight } from "lucide-react";
import {
  BUSINESS_CONFIG,
  CITY_LANDING_PAGES,
  SERVICES,
  type CityLandingConfig,
} from "@/config/business";
import { ServiceCard } from "@/components/ServiceCard";
import { BookingForm } from "@/components/BookingForm";
import { WhatsAppButton } from "@/components/WhatsAppButton";

interface CityPageTemplateProps {
  city: CityLandingConfig;
}

export function CityPageTemplate({ city }: CityPageTemplateProps) {
  const recommended = SERVICES.filter((s) =>
    city.recommendedServices.includes(s.slug)
  );
  const otherCities = CITY_LANDING_PAGES.filter((c) => c.slug !== city.slug);

  return (
    <div className="bg-[#FFF9F5]">
      {/* City Hero */}
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-[#C5A46D]/40 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A56970] mb-5">
              <MapPin className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
              <span>
                {city.heroEyebrow} • {city.regionLabel}
              </span>
            </div>

            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold text-[#3B2926] leading-[1.1]">
              {city.heroHeadline}
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#6E5652] leading-relaxed">
              {city.heroSubheading}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <WhatsAppButton
                label={`WhatsApp for ${city.cityName} Booking`}
                message={`Hello Vandana ji (${BUSINESS_CONFIG.brandName}), I am looking for makeup services in ${city.cityName}, Madhya Pradesh. Please share availability and pricing.`}
                trackingLabel={`city_hero_${city.cityName.toLowerCase()}`}
                trackingLocation={city.slug}
                variant="primary"
              />
              <a
                href="#booking-form"
                className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-white px-5 py-2.5 text-sm font-medium text-[#3B2926] hover:bg-[#FDF2F3] transition-colors"
              >
                <span>Fill Enquiry Form</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* City Unique Details + Travel Info */}
      <section className="py-14">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 space-y-5">
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926]">
              Personalized Artistry in {city.cityName}
            </h2>
            <p className="text-base text-[#6E5652] leading-relaxed">
              {city.introParagraph}
            </p>
            <p className="text-base text-[#6E5652] leading-relaxed">
              {city.localOccasionsNote}
            </p>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-3xl border border-[#C5A46D]/40 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A56970]">
                <Car className="h-4 w-4 text-[#C5A46D]" aria-hidden="true" />
                <span>Travel &amp; Venue Availability</span>
              </div>
              <p className="mt-3 text-sm text-[#3B2926] leading-relaxed">
                {city.travelAvailabilityNote}
              </p>
              <div className="mt-4 pt-4 border-t border-[#E8BFC3]/50 text-xs text-[#6E5652] space-y-1">
                <p>
                  <strong>Coverage:</strong> {city.nearbyAreasLabel}
                </p>
                <p>
                  <strong>Artist:</strong> {BUSINESS_CONFIG.artistName}
                </p>
                <p>
                  <strong>Pricing:</strong> Contact for Pricing (depends on look &amp; travel)
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Available in City */}
      <section className="py-14 bg-[#FDF2F3]/70 border-y border-[#E8BFC3]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A56970]">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>Services in {city.cityName}</span>
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-1">
                Popular Looks Booked in {city.cityName}
              </h2>
            </div>
            <Link
              href="/services"
              className="text-sm font-semibold text-[#3B2926] hover:text-[#A56970] inline-flex items-center gap-1"
            >
              <span>View All 9 Services</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommended.map((service) => (
              <ServiceCard
                key={service.slug}
                service={service}
                locationContext={city.slug}
              />
            ))}
          </div>
        </div>
      </section>

      {/* City FAQs */}
      <section className="py-14">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-editorial text-3xl font-semibold text-[#3B2926] mb-6">
            {city.cityName} Booking FAQs
          </h2>
          <div className="space-y-4">
            {city.faqs.map((faq) => (
              <div
                key={faq.question}
                className="rounded-2xl border border-[#E8BFC3]/70 bg-white p-5"
              >
                <h3 className="font-semibold text-base text-[#3B2926]">{faq.question}</h3>
                <p className="mt-2 text-sm text-[#6E5652] leading-relaxed">{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* City-specific Booking Form */}
      <section className="py-14 bg-[#FDF2F3]/60 border-t border-[#E8BFC3]/40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <BookingForm
            defaultCity={city.cityName}
            heading={`Enquire for Makeup in ${city.cityName}`}
            subheading={`Share your ${city.cityName} event date, venue, and preferred look to connect with ${BUSINESS_CONFIG.artistName} on WhatsApp.`}
          />
        </div>
      </section>

      {/* Cross-links to Other Target Cities */}
      <section className="py-12 bg-white border-t border-[#E8BFC3]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-editorial text-2xl font-semibold text-[#3B2926] mb-4">
            Also Serving Nearby Cities in Madhya Pradesh
          </h2>
          <div className="flex flex-wrap gap-3">
            {otherCities.map((other) => (
              <Link
                key={other.slug}
                href={`/${other.slug}`}
                className="rounded-full border border-[#E8BFC3] bg-[#FFF9F5] px-5 py-2.5 text-sm font-medium text-[#3B2926] hover:border-[#C58B91] hover:bg-[#FDF2F3] transition-colors"
              >
                Makeup Artist in {other.cityName} →
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
