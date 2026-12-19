"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, X, CalendarHeart } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { SERVICES, CITY_LANDING_PAGES } from "@/config/business";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [areasOpen, setAreasOpen] = useState(false);

  const isActive = (href: string) => pathname === href;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8BFC3]/40 bg-[#FFF9F5]/95 backdrop-blur-md">
      {/* Subtle Top Utility Strip */}
      <div className="bg-[#3B2926] text-[#FFF9F5] text-[11px] sm:text-xs py-1.5 px-4 text-center tracking-wide">
        <span className="text-[#E8BFC3]">Bridal &amp; Occasion Makeup</span>
        <span className="mx-2 text-[#C5A46D]">•</span>
        <span>Nagda, Khachrod, Ujjain, Indore &amp; Ratlam</span>
        <span className="hidden sm:inline mx-2 text-[#C5A46D]">•</span>
        <span className="hidden sm:inline">WhatsApp: +91 91793 31169</span>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <BrandLogo variant="default" />

          {/* Desktop Navigation */}
          <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 text-sm font-medium text-[#3B2926]">
            <Link
              href="/"
              className={`transition-colors hover:text-[#A56970] ${
                isActive("/") ? "text-[#A56970] font-semibold" : ""
              }`}
            >
              Home
            </Link>

            <Link
              href="/about"
              className={`transition-colors hover:text-[#A56970] ${
                isActive("/about") ? "text-[#A56970] font-semibold" : ""
              }`}
            >
              About Us
            </Link>

            {/* Services Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((prev) => !prev)}
                aria-expanded={servicesOpen}
                className={`inline-flex items-center gap-1 transition-colors hover:text-[#A56970] py-2 ${
                  pathname.startsWith("/services") ||
                  SERVICES.some((s) => pathname === `/${s.slug}`)
                    ? "text-[#A56970] font-semibold"
                    : ""
                }`}
              >
                <span>Makeup Services</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {servicesOpen && (
                <div className="absolute left-0 top-full w-64 rounded-2xl border border-[#C5A46D]/30 bg-[#FFF9F5] p-2.5 shadow-xl">
                  <Link
                    href="/services"
                    onClick={() => setServicesOpen(false)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A56970] hover:bg-[#FDF2F3]"
                  >
                    All Makeup Services →
                  </Link>
                  <div className="my-1 border-t border-[#E8BFC3]/40" />
                  <div className="grid grid-cols-1 gap-0.5">
                    {SERVICES.map((service) => (
                      <Link
                        key={service.slug}
                        href={`/${service.slug}`}
                        onClick={() => setServicesOpen(false)}
                        className={`rounded-xl px-3.5 py-2 text-sm transition-colors hover:bg-[#FDF2F3] hover:text-[#A56970] ${
                          pathname === `/${service.slug}`
                            ? "bg-[#FDF2F3] text-[#A56970] font-semibold"
                            : "text-[#3B2926]"
                        }`}
                      >
                        {service.title}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/portfolio"
              className={`transition-colors hover:text-[#A56970] ${
                isActive("/portfolio") ? "text-[#A56970] font-semibold" : ""
              }`}
            >
              Portfolio
            </Link>

            <Link
              href="/packages"
              className={`transition-colors hover:text-[#A56970] ${
                isActive("/packages") ? "text-[#A56970] font-semibold" : ""
              }`}
            >
              Packages
            </Link>

            {/* Service Areas Dropdown */}
            <div
              className="relative"
              onMouseEnter={() => setAreasOpen(true)}
              onMouseLeave={() => setAreasOpen(false)}
            >
              <button
                type="button"
                onClick={() => setAreasOpen((prev) => !prev)}
                aria-expanded={areasOpen}
                className={`inline-flex items-center gap-1 transition-colors hover:text-[#A56970] py-2 ${
                  pathname === "/service-areas" ||
                  CITY_LANDING_PAGES.some((c) => pathname === `/${c.slug}`)
                    ? "text-[#A56970] font-semibold"
                    : ""
                }`}
              >
                <span>Service Areas</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              {areasOpen && (
                <div className="absolute left-0 top-full w-60 rounded-2xl border border-[#C5A46D]/30 bg-[#FFF9F5] p-2.5 shadow-xl">
                  <Link
                    href="/service-areas"
                    onClick={() => setAreasOpen(false)}
                    className="block rounded-xl px-3.5 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A56970] hover:bg-[#FDF2F3]"
                  >
                    All 5 Target Cities →
                  </Link>
                  <div className="my-1 border-t border-[#E8BFC3]/40" />
                  {CITY_LANDING_PAGES.map((city) => (
                    <Link
                      key={city.slug}
                      href={`/${city.slug}`}
                      onClick={() => setAreasOpen(false)}
                      className={`block rounded-xl px-3.5 py-2 text-sm transition-colors hover:bg-[#FDF2F3] hover:text-[#A56970] ${
                        pathname === `/${city.slug}`
                          ? "bg-[#FDF2F3] text-[#A56970] font-semibold"
                          : "text-[#3B2926]"
                      }`}
                    >
                      Makeup Artist in {city.cityName}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <Link
              href="/contact"
              className={`transition-colors hover:text-[#A56970] ${
                isActive("/contact") ? "text-[#A56970] font-semibold" : ""
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Desktop Primary CTA */}
          <div className="hidden lg:flex items-center gap-3">
            <Link
              href="/contact#booking-form"
              className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-5 py-2.5 text-sm font-medium text-[#FFF9F5] shadow-sm transition-all hover:bg-[#523A36] focus:outline-none focus:ring-2 focus:ring-[#C5A46D]"
            >
              <CalendarHeart className="h-4 w-4 text-[#E8BFC3]" aria-hidden="true" />
              <span>Book Appointment</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileOpen}
            className="lg:hidden inline-flex items-center justify-center rounded-xl border border-[#C5A46D]/40 p-2.5 text-[#3B2926] hover:bg-[#FDF2F3]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-[#E8BFC3]/40 bg-[#FFF9F5] px-4 py-5 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 gap-1 text-base font-medium text-[#3B2926]">
            <Link href="/" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              Home
            </Link>
            <Link href="/about" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              About Us
            </Link>
            <Link href="/services" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              All Makeup Services
            </Link>
            <div className="pl-4 border-l-2 border-[#E8BFC3] ml-3 space-y-1 my-1">
              {SERVICES.map((service) => (
                <Link
                  key={service.slug}
                  href={`/${service.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-1.5 text-sm text-[#6E5652] hover:bg-[#FDF2F3] hover:text-[#3B2926]"
                >
                  {service.title}
                </Link>
              ))}
            </div>
            <Link href="/portfolio" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              Portfolio / Gallery
            </Link>
            <Link href="/packages" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              Packages
            </Link>
            <Link href="/service-areas" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              Service Areas
            </Link>
            <div className="pl-4 border-l-2 border-[#E8BFC3] ml-3 space-y-1 my-1">
              {CITY_LANDING_PAGES.map((city) => (
                <Link
                  key={city.slug}
                  href={`/${city.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-lg px-3 py-1.5 text-sm text-[#6E5652] hover:bg-[#FDF2F3] hover:text-[#3B2926]"
                >
                  {city.cityName}
                </Link>
              ))}
            </div>
            <Link href="/contact" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 hover:bg-[#FDF2F3]">
              Contact / Book Appointment
            </Link>
            <Link href="/privacy-policy" onClick={() => setMobileOpen(false)} className="rounded-xl px-3 py-2.5 text-sm text-[#6E5652] hover:bg-[#FDF2F3]">
              Privacy Policy
            </Link>
          </div>

          <div className="pt-2">
            <Link
              href="/contact#booking-form"
              onClick={() => setMobileOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#3B2926] px-5 py-3 text-sm font-medium text-[#FFF9F5]"
            >
              <CalendarHeart className="h-4 w-4 text-[#E8BFC3]" aria-hidden="true" />
              <span>Book Your Appointment</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
