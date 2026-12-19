import Image from "next/image";
import Link from "next/link";
import {
  Sparkles,
  Heart,
  ShieldCheck,
  MapPin,
  ArrowRight,
  CalendarHeart,
} from "lucide-react";
import {
  BUSINESS_CONFIG,
  CITY_LANDING_PAGES,
  SERVICES,
} from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { ServiceCard } from "@/components/ServiceCard";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { TestimonialsAndReviewWorkflow } from "@/components/TestimonialsAndReviewWorkflow";
import { InstagramSection } from "@/components/InstagramSection";
import { QuickWhatsAppSection } from "@/components/QuickWhatsAppSection";
import { BookingForm } from "@/components/BookingForm";
import { RevealOnScroll } from "@/components/RevealOnScroll";

export const metadata = buildPageMetadata({
  title: `${BUSINESS_CONFIG.brandName} | Bridal & Occasion Makeup by ${BUSINESS_CONFIG.artistName}`,
  description:
    "Feel Beautiful. Look Unforgettable. Bridal, engagement, reception, HD, Airbrush & party makeup by Vandana Raghuvanshi in Nagda, Khachrod, Ujjain, Indore & Ratlam.",
  path: "/",
});

const WHY_CHOOSE_PILLARS = [
  {
    icon: Sparkles,
    title: "Beauty That Feels Like You",
    description:
      "Every bridal and party look is customized around your natural features, skin tone, and comfort—refined and radiant, never heavy or mask-like.",
  },
  {
    icon: Heart,
    title: "Calm, Dedicated Prep",
    description:
      "Thoughtful skin preparation, hygiene-conscious brush care, and unhurried attention from your first WhatsApp chat to final dupatta setting.",
  },
  {
    icon: ShieldCheck,
    title: "Camera-Ready Longevity",
    description:
      "Balanced HD and Airbrush complexion techniques designed for ceremony lighting, flash photography, and long celebration hours.",
  },
  {
    icon: MapPin,
    title: "Serving Five Malwa Cities",
    description:
      "Available across Nagda, Khachrod, Ujjain, Indore, and Ratlam, subject to date and travel availability.",
  },
];

export default function HomePage() {
  const featuredServices = SERVICES.slice(0, 6);

  return (
    <div>
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF9F5] via-[#FDF2F3] to-[#F5DDE0] border-b border-[#E8BFC3]/50">
        {/* Subtle ambient blush & gold glow accents */}
        <div
          className="animate-float-gentle pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-[#E8BFC3]/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="animate-float-gentle pointer-events-none absolute -bottom-24 right-10 h-80 w-80 rounded-full bg-[#C5A46D]/15 blur-3xl"
          style={{ animationDelay: "1.8s" }}
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-6">
              <div className="animate-fade-up inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/45 bg-white/85 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#A56970]">
                <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
                <span>{BUSINESS_CONFIG.brandName}</span>
              </div>

              <h1 className="animate-fade-up-delay-1 font-editorial text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight text-[#3B2926] leading-[1.08]">
                {BUSINESS_CONFIG.homepage.headline}
              </h1>

              <p className="animate-fade-up-delay-2 text-base sm:text-lg text-[#6E5652] leading-relaxed max-w-xl">
                {BUSINESS_CONFIG.homepage.subheading}
              </p>

              <p className="animate-fade-up-delay-2 font-editorial italic text-lg text-[#A56970]">
                &ldquo;{BUSINESS_CONFIG.tagline}&rdquo;
              </p>

              <div className="animate-fade-up-delay-3 flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  href="/contact#booking-form"
                  className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-7 py-3.5 text-sm font-semibold tracking-wide text-[#FFF9F5] shadow-md transition-all duration-300 hover:bg-[#523A36] hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#C5A46D] focus:ring-offset-2"
                >
                  <CalendarHeart className="h-4 w-4 text-[#E8BFC3]" aria-hidden="true" />
                  <span>{BUSINESS_CONFIG.homepage.primaryCta}</span>
                </Link>

                <Link
                  href="/portfolio"
                  className="group inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-white/80 px-6 py-3.5 text-sm font-semibold text-[#3B2926] transition-all duration-300 hover:bg-[#FDF2F3] hover:-translate-y-0.5 active:scale-[0.98]"
                >
                  <span>{BUSINESS_CONFIG.homepage.secondaryCta}</span>
                  <ArrowRight
                    className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </div>

              <p className="animate-fade-up-delay-3 text-xs text-[#6E5652] pt-2">
                Serving{" "}
                <span className="font-semibold text-[#3B2926]">
                  Nagda • Khachrod • Ujjain • Indore • Ratlam
                </span>{" "}
                | Direct WhatsApp: {BUSINESS_CONFIG.contact.phoneDisplay}
              </p>
            </div>

            <div className="lg:col-span-6 animate-scale-in">
              <div className="group relative aspect-[16/11] sm:aspect-[4/3] w-full rounded-[2rem] overflow-hidden shadow-[0_25px_60px_-20px_rgba(59,41,38,0.28)] border border-[#C5A46D]/40 bg-white">
                <Image
                  src="/images/hero-bridal.jpg"
                  alt="Sample luxury Indian bridal makeup editorial portrait for MY BLUSH BEAUTY PARLOUR"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 620px"
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
                <div className="absolute bottom-3 left-3 rounded-full bg-[#3B2926]/80 backdrop-blur-sm px-3.5 py-1 text-[11px] text-[#FFF9F5]">
                  Editorial Concept Visual • Custom Looks by {BUSINESS_CONFIG.artistName}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK WHATSAPP BOOKING STRIP */}
      <QuickWhatsAppSection />

      {/* 3. ABOUT THE ARTIST */}
      <section className="py-16 sm:py-20 bg-[#FFF9F5]">
        <RevealOnScroll className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="group relative aspect-[4/3] w-full rounded-3xl overflow-hidden border border-[#C5A46D]/35 shadow-lg bg-white">
              <Image
                src="/images/artist-vanity.jpg"
                alt="Curated makeup artistry brushes and warm luxury palette at MY BLUSH BEAUTY PARLOUR"
                fill
                sizes="(max-width: 1024px) 100vw, 460px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
              Meet The Founder &amp; Makeup Artist
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926]">
              {BUSINESS_CONFIG.artistName}
            </h2>
            <p className="text-base text-[#6E5652] leading-relaxed">
              Founder of{" "}
              <strong className="text-[#3B2926]">{BUSINESS_CONFIG.brandName}</strong>,{" "}
              {BUSINESS_CONFIG.artistName} is a freelance makeup artist based in Nagda, Madhya
              Pradesh, dedicated to enhancing your natural beauty for life&apos;s most cherished
              occasions.
            </p>
            <p className="text-base text-[#6E5652] leading-relaxed">
              Whether you envision a classic traditional Indian bride look, luminous soft glam for
              an engagement evening, or fresh sunlit radiance for your Haldi, every appointment is
              thoughtfully personalized around your skin, outfit, and personal comfort.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                href="/about"
                className="group inline-flex items-center gap-2 rounded-full border border-[#3B2926] px-5 py-2.5 text-sm font-medium text-[#3B2926] hover:bg-[#3B2926] hover:text-[#FFF9F5] transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>Read Our Story</span>
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                href="/packages"
                className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D]/60 bg-white px-5 py-2.5 text-sm font-medium text-[#3B2926] hover:bg-[#FDF2F3] transition-all duration-300 hover:-translate-y-0.5"
              >
                <span>Explore Packages</span>
              </Link>
            </div>
          </div>
        </RevealOnScroll>
      </section>

      {/* 4. FEATURED SERVICES */}
      <section className="py-16 sm:py-20 bg-[#FDF2F3]/70 border-y border-[#E8BFC3]/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
                Tailored Makeup Artistry
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-1">
                Featured Makeup Services
              </h2>
            </div>
            <Link
              href="/services"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2926] hover:text-[#A56970] transition-colors"
            >
              <span>View All 9 Services</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </RevealOnScroll>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {featuredServices.map((service, idx) => (
              <RevealOnScroll key={service.slug} delayMs={(idx % 3) * 80}>
                <ServiceCard
                  service={service}
                  locationContext="home_featured_services"
                />
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BRIDAL PORTFOLIO PREVIEW */}
      <section className="py-16 sm:py-20 bg-[#FFF9F5]">
        <RevealOnScroll className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
                Lookbook &amp; Inspiration
              </span>
              <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-1">
                Bridal &amp; Occasion Portfolio
              </h2>
            </div>
            <Link
              href="/portfolio"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#3B2926] hover:text-[#A56970] transition-colors"
            >
              <span>Open Full Gallery</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </div>

          <PortfolioGallery limit={6} showFilters={false} />
        </RevealOnScroll>
      </section>

      {/* 6. WHY CHOOSE MY BLUSH */}
      <section className="py-16 sm:py-20 bg-[#3B2926] text-[#FFF9F5]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#C5A46D]">
              The My Blush Promise
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold mt-2">
              Why Brides &amp; Families Choose Us
            </h2>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {WHY_CHOOSE_PILLARS.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <RevealOnScroll key={pillar.title} delayMs={idx * 80} className="h-full">
                  <div className="h-full rounded-3xl border border-[#C5A46D]/30 bg-[#FFF9F5]/5 p-6 space-y-3 transition-all duration-300 hover:-translate-y-1 hover:border-[#C5A46D]/60 hover:bg-[#FFF9F5]/10">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#E8BFC3]/15 text-[#E8BFC3]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <h3 className="font-editorial text-2xl font-semibold text-[#FFF9F5]">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#FFF9F5]/80 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </RevealOnScroll>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. GENUINE TESTIMONIALS & REVIEW WORKFLOW */}
      <TestimonialsAndReviewWorkflow showOwnerWorkflow={false} />

      {/* 8. SERVICE AREA COVERAGE */}
      <section className="py-16 sm:py-20 bg-[#FDF2F3] border-t border-[#E8BFC3]/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <RevealOnScroll className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
              Regional Coverage Across MP
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-2">
              Makeup Services Across Five Cities
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#6E5652]">
              Based in Nagda and traveling by appointment for weddings and special events across
              Malwa, subject to date and travel availability.
            </p>
          </RevealOnScroll>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CITY_LANDING_PAGES.map((city, idx) => (
              <RevealOnScroll key={city.slug} delayMs={idx * 65} className="h-full">
                <Link
                  href={`/${city.slug}`}
                  className="group luxury-card h-full rounded-2xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A56970]">
                      {city.isPrimaryBase ? "Primary Base" : "Service City"}
                    </span>
                    <h3 className="font-editorial text-2xl font-semibold text-[#3B2926] mt-1">
                      {city.cityName}
                    </h3>
                    <p className="text-xs text-[#6E5652] mt-1.5">{city.regionLabel}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#3B2926]">
                    <span>Explore {city.cityName}</span>
                    <ArrowRight
                      className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* 9. INSTAGRAM SECTION */}
      <InstagramSection />

      {/* 10. WHATSAPP BOOKING ENQUIRY FORM */}
      <section className="py-16 sm:py-20 bg-[#FFF9F5]">
        <RevealOnScroll className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <BookingForm />
        </RevealOnScroll>
      </section>
    </div>
  );
}
