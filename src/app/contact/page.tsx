import { Phone, MapPin, Clock, Mail, Sparkles } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { BookingForm } from "@/components/BookingForm";
import { QuickWhatsAppSection } from "@/components/QuickWhatsAppSection";
import { SocialBusinessLinks } from "@/components/SocialBusinessLinks";

export const metadata = buildPageMetadata({
  title: `Contact & Book Appointment | ${BUSINESS_CONFIG.brandName}`,
  description:
    "Book bridal, engagement, reception, or party makeup via WhatsApp (+91 91793 31169) with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="bg-[#FFF9F5]">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>Appointments &amp; Enquiries</span>
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] mt-2">
            Contact &amp; Book Appointment
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6E5652] leading-relaxed">
            Reach {BUSINESS_CONFIG.artistName} directly on WhatsApp to check wedding or occasion
            date availability, travel feasibility, and customized pricing.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Business Details */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-3xl bg-white border border-[#C5A46D]/35 p-7 space-y-5 shadow-sm">
              <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3B2926]">
                Official Contact Details
              </h2>

              <div className="space-y-4 text-sm text-[#6E5652]">
                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-[#A56970] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#3B2926]">WhatsApp &amp; Phone</p>
                    <p>{BUSINESS_CONFIG.contact.phoneDisplay}</p>
                    <p className="text-xs text-[#6E5652]/85 mt-0.5">
                      Primary channel for all booking enquiries
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[#A56970] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#3B2926]">Primary Service Location</p>
                    <p>{BUSINESS_CONFIG.primaryLocation.displayLabel}</p>
                    <p className="text-xs text-[#6E5652]/85 mt-0.5">
                      Service-area artist traveling to Nagda, Khachrod, Ujjain, Indore &amp; Ratlam
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-[#A56970] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#3B2926]">Appointment Hours</p>
                    {BUSINESS_CONFIG.businessHours.map((item) => (
                      <p key={item.day} className="text-xs mt-1">
                        <span className="font-medium text-[#3B2926]">{item.day}:</span>{" "}
                        {item.hours}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-[#A56970] shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-[#3B2926]">Business Email</p>
                    {BUSINESS_CONFIG.contact.email ? (
                      <a
                        href={`mailto:${BUSINESS_CONFIG.contact.email}`}
                        className="text-[#A56970] hover:underline"
                      >
                        {BUSINESS_CONFIG.contact.email}
                      </a>
                    ) : (
                      <p className="text-xs text-[#6E5652]">
                        To be configured by owner. Please contact via WhatsApp for immediate replies.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Booking Form */}
          <div className="lg:col-span-7">
            <BookingForm />
          </div>
        </div>
      </section>

      <QuickWhatsAppSection />
      <SocialBusinessLinks />
    </div>
  );
}
