import { ExternalLink, MessageCircle, Globe } from "lucide-react";
import { BUSINESS_CONFIG, EXTERNAL_PLATFORMS } from "@/config/business";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function SocialBusinessLinks() {
  const whatsappUrl = buildWhatsAppUrl(BUSINESS_CONFIG.whatsappPresets.general);

  return (
    <section className="py-14 bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            Verified Digital Profiles
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-2">
            Social &amp; Wedding Directory Links
          </h2>
          <p className="mt-2.5 text-sm text-[#6E5652] leading-relaxed">
            Connect with {BUSINESS_CONFIG.brandName} directly on WhatsApp or visit our verified
            platform profiles as each listing goes live.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Primary Active WhatsApp Business Card */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="luxury-card rounded-2xl p-5 flex flex-col justify-between border-[#25D366]/40 bg-white"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                  Active Primary
                </span>
                <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
              </div>
              <h3 className="font-editorial text-xl font-semibold text-[#3B2926] mt-3">
                WhatsApp Business
              </h3>
              <p className="mt-1.5 text-xs text-[#6E5652] leading-relaxed">
                Direct booking enquiries &amp; availability checks at{" "}
                {BUSINESS_CONFIG.contact.phoneDisplay}.
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#3B2926]">
              <span>Message Now</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </a>

          {/* Configurable External Profiles */}
          {EXTERNAL_PLATFORMS.map((platform) => {
            const isLive = Boolean(platform.url);
            return (
              <div
                key={platform.key}
                className="rounded-2xl border border-[#E8BFC3]/70 bg-white p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                        isLive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-[#FDF2F3] text-[#A56970]"
                      }`}
                    >
                      {isLive ? "Verified Link" : "Setup Pending"}
                    </span>
                    <Globe className="h-4 w-4 text-[#C5A46D]" aria-hidden="true" />
                  </div>
                  <h3 className="font-editorial text-xl font-semibold text-[#3B2926] mt-3">
                    {platform.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#6E5652] leading-relaxed">
                    {platform.description}
                  </p>
                </div>

                {isLive ? (
                  <a
                    href={platform.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#A56970] hover:underline"
                  >
                    <span>Visit Profile</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                ) : (
                  <span className="mt-4 text-[11px] text-[#6E5652]/80">
                    Link configurable in <code className="text-[10px]">src/config/business.ts</code>
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
