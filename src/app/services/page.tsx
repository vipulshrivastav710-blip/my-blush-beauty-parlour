import { Sparkles } from "lucide-react";
import { BUSINESS_CONFIG, SERVICES } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { ServiceCard } from "@/components/ServiceCard";
import { QuickWhatsAppSection } from "@/components/QuickWhatsAppSection";

export const metadata = buildPageMetadata({
  title: `Makeup Services | ${BUSINESS_CONFIG.brandName}`,
  description:
    "Explore Bridal, Engagement, Reception, Party, Haldi, Mehendi, HD, Airbrush Makeup and Hair Styling by Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.",
  path: "/services",
});

export default function ServicesPage() {
  return (
    <div className="bg-[#FFF9F5]">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>Complete Menu</span>
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] mt-2">
            Makeup &amp; Hair Styling Services
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6E5652] leading-relaxed">
            From luminous bridal artistry to fresh sunlit Haldi and effortless party glam—every
            service is customized for your event and available for enquiry on WhatsApp.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {SERVICES.map((service) => (
              <ServiceCard
                key={service.slug}
                service={service}
                locationContext="all_services_page"
              />
            ))}
          </div>
        </div>
      </section>

      <QuickWhatsAppSection />
    </div>
  );
}
