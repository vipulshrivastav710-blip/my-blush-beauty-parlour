import { BUSINESS_CONFIG } from "@/config/business";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Privacy-conscious CTA event helper.
 * Fires ONLY if NEXT_PUBLIC_GA_MEASUREMENT_ID is explicitly configured by the owner.
 * Stores no personal form input or customer phone numbers.
 */
export function trackWhatsAppCta(label: string, location: string): void {
  if (typeof window === "undefined") return;
  if (!BUSINESS_CONFIG.analytics.gaMeasurementId) return;

  if (typeof window.gtag === "function") {
    window.gtag("event", "whatsapp_cta_click", {
      event_category: "engagement",
      event_label: label,
      cta_location: location,
    });
  }
}
