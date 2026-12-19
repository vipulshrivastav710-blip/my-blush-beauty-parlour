import { ExternalLink } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { WhatsAppButton } from "@/components/WhatsAppButton";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function InstagramSection() {
  const hasInstagram = Boolean(BUSINESS_CONFIG.contact.instagramUrl);

  return (
    <section className="py-14 bg-white border-y border-[#E8BFC3]/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-gradient-to-br from-[#FFF9F5] via-[#FDF2F3] to-[#F6E2E5] border border-[#C5A46D]/35 p-8 sm:p-12 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
              <InstagramIcon className="h-4 w-4 text-[#C58B91]" aria-hidden="true" />
              <span>Instagram Artistry Journal</span>
            </div>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-2">
              {hasInstagram
                ? `Follow ${BUSINESS_CONFIG.brandName} on Instagram`
                : "Our Official Instagram Lookbook Is Connecting Soon"}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#6E5652] leading-relaxed">
              {hasInstagram
                ? `Explore genuine bridal looks, behind-the-scenes prep, and occasion inspiration curated by ${BUSINESS_CONFIG.artistName}.`
                : `The official Instagram profile link for ${BUSINESS_CONFIG.brandName} will be connected here once finalized by ${BUSINESS_CONFIG.artistName}. Until then, you can request lookbook references and availability directly on WhatsApp.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {hasInstagram ? (
              <a
                href={BUSINESS_CONFIG.contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-6 py-3 text-sm font-medium text-[#FFF9F5] hover:bg-[#523A36] transition-colors"
              >
                <InstagramIcon className="h-4 w-4 text-[#E8BFC3]" aria-hidden="true" />
                <span>
                  Follow {BUSINESS_CONFIG.contact.instagramHandle || "on Instagram"}
                </span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <WhatsAppButton
                label="Request Lookbook on WhatsApp"
                message={`Hello Vandana ji (${BUSINESS_CONFIG.brandName}), I would love to see recent bridal/occasion makeup references and check availability.`}
                trackingLabel="instagram_placeholder_whatsapp"
                trackingLocation="instagram_section"
                variant="primary"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
