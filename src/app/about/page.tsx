import Image from "next/image";
import Link from "next/link";
import { Sparkles, Heart, MapPin, ArrowRight } from "lucide-react";
import { BUSINESS_CONFIG, CITY_LANDING_PAGES } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { WhatsAppButton } from "@/components/WhatsAppButton";
import { SocialBusinessLinks } from "@/components/SocialBusinessLinks";

export const metadata = buildPageMetadata({
  title: `About ${BUSINESS_CONFIG.artistName} | ${BUSINESS_CONFIG.brandName}`,
  description: `Learn about Vandana Raghuvanshi, founder of MY BLUSH BEAUTY PARLOUR — bridal and occasion makeup artist serving Nagda, Khachrod, Ujjain, Indore, and Ratlam.`,
  path: "/about",
});

export default function AboutPage() {
  return (
    <div className="bg-[#FFF9F5]">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
              <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
              <span>About The Artist &amp; Brand</span>
            </span>
            <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] leading-[1.1]">
              {BUSINESS_CONFIG.brandName}
            </h1>
            <p className="font-editorial italic text-2xl text-[#A56970]">
              &ldquo;{BUSINESS_CONFIG.tagline}&rdquo;
            </p>
            <p className="text-base text-[#6E5652] leading-relaxed">
              Founded by <strong className="text-[#3B2926]">{BUSINESS_CONFIG.artistName}</strong>{" "}
              in {BUSINESS_CONFIG.primaryLocation.displayLabel}, {BUSINESS_CONFIG.brandName} is built
              around a simple belief: bridal and occasion makeup should elevate your natural
              confidence rather than hiding who you are.
            </p>
            <p className="text-base text-[#6E5652] leading-relaxed">
              From intimate home ceremonies in Nagda and Khachrod to grand wedding celebrations in
              Ujjain, Indore, and Ratlam, every appointment starts with listening—understanding your
              skin comfort, outfit colors, jewelry, and ceremony lighting before picking up a brush.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <WhatsAppButton
                label="Connect With Vandana on WhatsApp"
                message={BUSINESS_CONFIG.whatsappPresets.general}
                trackingLabel="about_whatsapp"
                trackingLocation="about_page"
                variant="primary"
              />
              <Link
                href="/services"
                className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-white px-5 py-2.5 text-sm font-medium text-[#3B2926] hover:bg-[#FDF2F3]"
              >
                <span>Explore Services</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#C5A46D]/35 shadow-xl bg-white">
              <Image
                src="/images/artist-vanity.jpg"
                alt="MY BLUSH BEAUTY PARLOUR luxury makeup brushes and beauty aesthetic"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 560px"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="luxury-card rounded-3xl p-7 space-y-3">
            <Heart className="h-6 w-6 text-[#C58B91]" aria-hidden="true" />
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Skin-First Approach
            </h2>
            <p className="text-sm text-[#6E5652] leading-relaxed">
              Every look begins with calm skin prep and undertone matching so your foundation sits
              smoothly and feels comfortable across long ceremonies.
            </p>
          </div>

          <div className="luxury-card rounded-3xl p-7 space-y-3">
            <Sparkles className="h-6 w-6 text-[#C5A46D]" aria-hidden="true" />
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Honest Consultation
            </h2>
            <p className="text-sm text-[#6E5652] leading-relaxed">
              We communicate clearly on WhatsApp about look options, HD vs. Airbrush finishes,
              timings, and travel availability before confirming any booking.
            </p>
          </div>

          <div className="luxury-card rounded-3xl p-7 space-y-3">
            <MapPin className="h-6 w-6 text-[#A56970]" aria-hidden="true" />
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Regional Travel
            </h2>
            <p className="text-sm text-[#6E5652] leading-relaxed">
              Serving {CITY_LANDING_PAGES.map((c) => c.cityName).join(", ")} by prior appointment,
              subject to schedule and travel availability.
            </p>
          </div>
        </div>
      </section>

      <SocialBusinessLinks />
    </div>
  );
}
