import type { Metadata } from "next";
import Script from "next/script";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { BUSINESS_CONFIG, SITE_URL } from "@/config/business";
import { buildLocalBusinessJsonLd } from "@/lib/seo";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { FloatingWhatsApp } from "@/components/FloatingWhatsApp";
import { PublicChromeSlot } from "@/components/PublicChromeSlot";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BUSINESS_CONFIG.brandName} — Bridal & Occasion Makeup by ${BUSINESS_CONFIG.artistName}`,
    template: `%s | ${BUSINESS_CONFIG.brandName}`,
  },
  description:
    "Bridal, engagement, reception, and party makeup by Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR. Serving Nagda, Khachrod, Ujjain, Indore, and Ratlam.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLd = buildLocalBusinessJsonLd();
  const gaId = BUSINESS_CONFIG.analytics.gaMeasurementId;

  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${plusJakarta.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#FFF9F5] text-[#3B2926]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-[#3B2926] focus:px-4 focus:py-2 focus:text-sm focus:text-[#FFF9F5]"
        >
          Skip to main content
        </a>

        <PublicChromeSlot>
          <Navbar />
        </PublicChromeSlot>
        <main id="main-content" className="flex-1">
          {children}
        </main>
        <PublicChromeSlot>
          <Footer />
          <FloatingWhatsApp />
        </PublicChromeSlot>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />

        {gaId ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || []; function gtag(){dataLayer.push(arguments);} gtag('js', new Date()); gtag('config', '${gaId}', { anonymize_ip: true });`}
            </Script>
          </>
        ) : null}
      </body>
    </html>
  );
}
