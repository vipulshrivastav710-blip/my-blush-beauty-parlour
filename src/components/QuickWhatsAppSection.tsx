import { Sparkles } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { WhatsAppButton } from "@/components/WhatsAppButton";

export function QuickWhatsAppSection() {
  return (
    <section className="py-14 bg-[#FDF2F3] border-y border-[#E8BFC3]/50">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#A56970] font-semibold mb-2">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
              <span>Direct WhatsApp Concierge</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926]">
              Instant WhatsApp Enquiries
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#6E5652] leading-relaxed">
              Choose your occasion below to open a pre-filled WhatsApp enquiry directly with{" "}
              <span className="font-medium text-[#3B2926]">{BUSINESS_CONFIG.artistName}</span>.
              Share your date and city to check availability and custom pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 shrink-0">
            <WhatsAppButton
              label="Bridal Booking Enquiry"
              message={BUSINESS_CONFIG.whatsappPresets.bridal}
              trackingLabel="quick_bridal_cta"
              trackingLocation="quick_whatsapp_strip"
              variant="primary"
            />
            <WhatsAppButton
              label="Engagement Makeup"
              message={BUSINESS_CONFIG.whatsappPresets.engagement}
              trackingLabel="quick_engagement_cta"
              trackingLocation="quick_whatsapp_strip"
              variant="secondary"
            />
            <WhatsAppButton
              label="Party Makeup Enquiry"
              message={BUSINESS_CONFIG.whatsappPresets.party}
              trackingLabel="quick_party_cta"
              trackingLocation="quick_whatsapp_strip"
              variant="subtle"
            />
            <WhatsAppButton
              label="General Enquiries"
              message={BUSINESS_CONFIG.whatsappPresets.general}
              trackingLabel="quick_general_cta"
              trackingLocation="quick_whatsapp_strip"
              variant="outline"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
