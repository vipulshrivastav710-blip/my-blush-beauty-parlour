import Image from "next/image";
import Link from "next/link";
import { Check, ArrowLeft, MapPin, HelpCircle } from "lucide-react";
import {
  BUSINESS_CONFIG,
  CITY_LANDING_PAGES,
  SERVICES,
  type MakeupService,
} from "@/config/business";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { BookingForm } from "@/components/BookingForm";

interface ServicePageTemplateProps {
  service: MakeupService;
}

export function ServicePageTemplate({ service }: ServicePageTemplateProps) {
  const relatedServices = SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);

  return (
    <div className="bg-[#FFF9F5]">
      {/* Breadcrumb & Hero */}
      <section className="py-10 sm:py-16 border-b border-[#E8BFC3]/40 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#A56970] hover:text-[#3B2926] mb-6"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Makeup Services</span>
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-block rounded-full bg-[#E8BFC3]/40 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#3B2926]">
                {service.category} • {BUSINESS_CONFIG.shortBrandName}
              </span>
              <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] leading-[1.12]">
                {service.title}
              </h1>
              <p className="font-editorial italic text-xl text-[#A56970]">
                {service.tagline}
              </p>
              <p className="text-base text-[#6E5652] leading-relaxed">
                {service.fullDescription}
              </p>

              <div className="rounded-2xl border border-[#C5A46D]/40 bg-white px-5 py-4 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6E5652]">
                    Service Pricing
                  </span>
                  <p className="font-editorial text-2xl font-semibold text-[#3B2926]">
                    {service.priceLabel}
                  </p>
                </div>
                <WhatsAppButton
                  label={`Enquire for ${service.shortTitle}`}
                  message={service.whatsappPrefill}
                  trackingLabel={`service_hero_${service.slug}`}
                  trackingLocation={`service_${service.slug}`}
                  variant="primary"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden shadow-xl border border-[#C5A46D]/30 bg-white">
                <Image
                  src={service.image}
                  alt={service.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 550px"
                  className="object-cover"
                />
                {service.isSamplePlaceholderImage && (
                  <span className="absolute bottom-3 left-3 rounded-full bg-[#3B2926]/80 backdrop-blur-sm px-3 py-1 text-[11px] text-[#FFF9F5]">
                    Editorial Style Preview — Replace with actual client photo
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights & Ideal For */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="rounded-3xl bg-white border border-[#E8BFC3]/70 p-7 sm:p-8">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3B2926]">
              What Is Included
            </h2>
            <ul className="mt-5 space-y-3.5">
              {service.highlights.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#6E5652]">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#FDF2F3] text-[#A56970]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-3xl bg-[#FDF2F3] border border-[#E8BFC3] p-7 sm:p-8">
            <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3B2926]">
              Ideal For
            </h2>
            <ul className="mt-5 space-y-3.5">
              {service.idealFor.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-[#3B2926]">
                  <span className="mt-1.5 h-2 w-2 rounded-full bg-[#C5A46D] shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <div className="mt-7 pt-5 border-t border-[#E8BFC3]">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#A56970] mb-3">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Available Across 5 Cities</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {CITY_LANDING_PAGES.map((city) => (
                  <Link
                    key={city.slug}
                    href={`/${city.slug}`}
                    className="rounded-full bg-white border border-[#C5A46D]/40 px-3 py-1 text-xs font-medium text-[#3B2926] hover:bg-[#3B2926] hover:text-[#FFF9F5] transition-colors"
                  >
                    {city.cityName}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQs */}
      {service.faqs.length > 0 && (
        <section className="py-12 bg-white border-y border-[#E8BFC3]/40">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A56970] mb-2">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>Frequently Asked Questions</span>
            </div>
            <h2 className="font-editorial text-3xl font-semibold text-[#3B2926] mb-6">
              {service.title} Enquiries
            </h2>
            <div className="space-y-4">
              {service.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-[#E8BFC3]/70 bg-[#FFF9F5] p-5"
                >
                  <h3 className="font-semibold text-base text-[#3B2926]">{faq.question}</h3>
                  <p className="mt-2 text-sm text-[#6E5652] leading-relaxed">{faq.answer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Pre-selected Booking Form */}
      <section className="py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <BookingForm
            defaultService={service.title}
            heading={`Enquire About ${service.title}`}
            subheading={`Fill in your event date and city to message ${BUSINESS_CONFIG.artistName} directly on WhatsApp regarding ${service.title}.`}
          />
        </div>
      </section>

      {/* Related Services */}
      <section className="py-12 bg-[#FDF2F3] border-t border-[#E8BFC3]/50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3B2926] mb-6">
            Explore More Services
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {relatedServices.map((rel) => (
              <Link
                key={rel.slug}
                href={`/${rel.slug}`}
                className="luxury-card rounded-2xl p-5 flex items-center gap-4"
              >
                <div className="relative h-16 w-16 rounded-xl overflow-hidden shrink-0 bg-[#FFF9F5]">
                  <Image
                    src={rel.image}
                    alt={rel.imageAlt}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                </div>
                <div>
                  <h3 className="font-editorial text-xl font-semibold text-[#3B2926]">
                    {rel.title}
                  </h3>
                  <p className="text-xs text-[#A56970] mt-0.5">{rel.priceLabel}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
