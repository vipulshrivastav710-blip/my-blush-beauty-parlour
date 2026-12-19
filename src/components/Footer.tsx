import Link from "next/link";
import { MapPin, Phone, Clock, ExternalLink } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import {
  BUSINESS_CONFIG,
  SERVICES,
  CITY_LANDING_PAGES,
} from "@/config/business";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

export function Footer() {
  const whatsappGeneralUrl = buildWhatsAppUrl(BUSINESS_CONFIG.whatsappPresets.general);

  return (
    <footer className="bg-[#3B2926] text-[#FFF9F5] border-t border-[#C5A46D]/30">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Column 1: Brand & NAP */}
          <div className="space-y-4">
            <BrandLogo variant="light" />
            <p className="font-editorial italic text-base text-[#E8BFC3]">
              &ldquo;{BUSINESS_CONFIG.tagline}&rdquo;
            </p>
            <p className="text-xs leading-relaxed text-[#FFF9F5]/80">
              {BUSINESS_CONFIG.businessType} based in{" "}
              {BUSINESS_CONFIG.primaryLocation.displayLabel}. Serving bridal, engagement,
              reception, and party makeup enquiries across Malwa.
            </p>

            <div className="space-y-2 pt-2 text-xs text-[#FFF9F5]/90">
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-[#C5A46D] shrink-0 mt-0.5" aria-hidden="true" />
                <a
                  href={whatsappGeneralUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#E8BFC3] transition-colors"
                >
                  WhatsApp: {BUSINESS_CONFIG.contact.phoneDisplay}
                </a>
              </div>
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#C5A46D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Service-Area Business • Nagda, Madhya Pradesh</span>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-[#C5A46D] shrink-0 mt-0.5" aria-hidden="true" />
                <span>Appointments via prior WhatsApp enquiry</span>
              </div>
            </div>
          </div>

          {/* Column 2: Services */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D] mb-4">
              Makeup Services
            </h3>
            <ul className="space-y-2 text-sm text-[#FFF9F5]/85">
              {SERVICES.map((service) => (
                <li key={service.slug}>
                  <Link
                    href={`/${service.slug}`}
                    className="hover:text-[#E8BFC3] transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Service Cities */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D] mb-4">
              Local Service Areas
            </h3>
            <ul className="space-y-2 text-sm text-[#FFF9F5]/85">
              {CITY_LANDING_PAGES.map((city) => (
                <li key={city.slug}>
                  <Link
                    href={`/${city.slug}`}
                    className="hover:text-[#E8BFC3] transition-colors"
                  >
                    Makeup Artist in {city.cityName}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href="/service-areas"
                  className="text-xs uppercase tracking-[0.16em] text-[#E8BFC3] hover:underline"
                >
                  View Travel Coverage →
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Quick Links & Social */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D] mb-4">
              Explore &amp; Connect
            </h3>
            <ul className="space-y-2 text-sm text-[#FFF9F5]/85">
              <li>
                <Link href="/about" className="hover:text-[#E8BFC3] transition-colors">
                  About {BUSINESS_CONFIG.artistName}
                </Link>
              </li>
              <li>
                <Link href="/portfolio" className="hover:text-[#E8BFC3] transition-colors">
                  Portfolio &amp; Reviews
                </Link>
              </li>
              <li>
                <Link href="/packages" className="hover:text-[#E8BFC3] transition-colors">
                  Makeup Packages
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[#E8BFC3] transition-colors">
                  Book Appointment
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="hover:text-[#E8BFC3] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>

            <div className="mt-5 pt-4 border-t border-[#FFF9F5]/15 space-y-2 text-xs">
              {BUSINESS_CONFIG.contact.instagramUrl ? (
                <a
                  href={BUSINESS_CONFIG.contact.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#E8BFC3] hover:underline"
                >
                  <span>Instagram ({BUSINESS_CONFIG.contact.instagramHandle || "Official"})</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              ) : (
                <p className="text-[#FFF9F5]/65">
                  Instagram: Official profile link coming soon
                </p>
              )}

              {BUSINESS_CONFIG.contact.googleBusinessProfileUrl && (
                <a
                  href={BUSINESS_CONFIG.contact.googleBusinessProfileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[#E8BFC3] hover:underline block"
                >
                  <span>Google Business Profile</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-[#FFF9F5]/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFF9F5]/70">
          <p>{BUSINESS_CONFIG.signature}</p>
          <p>
            © {new Date().getFullYear()} {BUSINESS_CONFIG.brandName}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
