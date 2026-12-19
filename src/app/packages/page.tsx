import { Check, Sparkles } from "lucide-react";
import { BUSINESS_CONFIG, PACKAGES } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { BookingForm } from "@/components/BookingForm";

export const metadata = buildPageMetadata({
  title: `Makeup Packages | ${BUSINESS_CONFIG.brandName}`,
  description:
    "View customizable Bridal, Engagement, Reception, Haldi, Mehendi, and Party makeup packages at MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi. Contact for pricing.",
  path: "/packages",
});

export default function PackagesPage() {
  return (
    <div className="bg-[#FFF9F5]">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>Curated Collections</span>
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] mt-2">
            Bridal &amp; Occasion Packages
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6E5652] leading-relaxed">
            Every celebration is unique. Connect on WhatsApp with your event date, city, and
            number of looks to receive tailored package details and transparent pricing.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className={`rounded-3xl p-7 sm:p-8 flex flex-col justify-between border ${
                pkg.featured
                  ? "bg-white border-[#C5A46D] shadow-[0_20px_50px_-20px_rgba(197,164,109,0.35)]"
                  : "bg-white border-[#E8BFC3]/80 shadow-sm"
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A56970]">
                    {pkg.category}
                  </span>
                  {pkg.featured && (
                    <span className="rounded-full bg-[#FDF2F3] border border-[#C5A46D]/40 px-3 py-0.5 text-[11px] font-semibold text-[#3B2926]">
                      Most Enquired
                    </span>
                  )}
                </div>

                <h2 className="font-editorial text-3xl font-semibold text-[#3B2926] mt-2">
                  {pkg.name}
                </h2>

                <p className="mt-2 font-editorial text-xl font-semibold text-[#C5A46D]">
                  {pkg.price}
                </p>

                <p className="mt-3 text-sm text-[#6E5652] leading-relaxed">
                  {pkg.description}
                </p>

                <div className="mt-5 pt-5 border-t border-[#E8BFC3]/40">
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-3">
                    Typical Inclusions
                  </p>
                  <ul className="space-y-2.5">
                    {pkg.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-sm text-[#6E5652]">
                        <Check
                          className="h-4 w-4 text-[#A56970] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-[#E8BFC3]/40 flex flex-wrap items-center justify-between gap-4">
                <span className="text-xs text-[#6E5652]">
                  Ideal for: <strong className="text-[#3B2926]">{pkg.idealFor}</strong>
                </span>

                <WhatsAppButton
                  label="Request Package Quote"
                  message={pkg.whatsappPrefill}
                  trackingLabel={`package_${pkg.id}`}
                  trackingLocation="packages_page"
                  variant={pkg.featured ? "primary" : "secondary"}
                />
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="py-14 bg-[#FDF2F3]/70 border-t border-[#E8BFC3]/40">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <BookingForm
            heading="Customize Your Event Enquiry"
            subheading="Planning multiple ceremonies or group bookings? Send your requirements directly to Vandana Raghuvanshi on WhatsApp."
          />
        </div>
      </section>
    </div>
  );
}
