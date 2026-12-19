"use client";

import { MessageCircle } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackWhatsAppCta } from "@/lib/analytics";

export function FloatingWhatsApp() {
  const href = buildWhatsAppUrl(BUSINESS_CONFIG.whatsappPresets.general);

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat on WhatsApp with MY BLUSH BEAUTY PARLOUR"
        onClick={() => trackWhatsAppCta("floating_whatsapp", "global_floating")}
        className="group flex items-center gap-2.5 rounded-full bg-[#3B2926] px-4 py-3 text-[#FFF9F5] shadow-[0_12px_30px_-6px_rgba(59,41,38,0.45)] ring-1 ring-[#C5A46D]/60 transition-all duration-300 hover:bg-[#523A36] hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
      >
        <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366] text-white shadow-inner">
          <span
            className="animate-whatsapp-pulse absolute inset-0 rounded-full bg-[#25D366]"
            aria-hidden="true"
          />
          <MessageCircle className="relative h-4 w-4" aria-hidden="true" />
        </span>
        <span className="hidden sm:flex flex-col text-left leading-tight pr-1">
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#E8BFC3]">
            WhatsApp Enquiry
          </span>
          <span className="text-xs font-semibold text-[#FFF9F5]">
            {BUSINESS_CONFIG.contact.phoneDisplay}
          </span>
        </span>
      </a>
    </div>
  );
}
