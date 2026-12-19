import type { Metadata } from "next";
import { BUSINESS_CONFIG, SITE_URL } from "@/config/business";

interface PageSeoInput {
  title: string;
  description: string;
  path: string;
  image?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  image = "/images/hero-bridal.jpg",
}: PageSeoInput): Metadata {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "" : normalizedPath}`;
  const imageUrl = image.startsWith("http") ? image : `${SITE_URL}${image}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      siteName: BUSINESS_CONFIG.brandName,
      locale: "en_IN",
      type: "website",
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: `${BUSINESS_CONFIG.brandName} — ${BUSINESS_CONFIG.artistName}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

/**
 * Generates verified JSON-LD structured data for a service-area BeautySalon / Makeup Artist.
 * Strictly avoids unverified street addresses, aggregate ratings, or invented prices.
 */
export function buildLocalBusinessJsonLd() {
  const sameAs: string[] = [];
  if (BUSINESS_CONFIG.contact.instagramUrl) {
    sameAs.push(BUSINESS_CONFIG.contact.instagramUrl);
  }
  if (BUSINESS_CONFIG.contact.googleBusinessProfileUrl) {
    sameAs.push(BUSINESS_CONFIG.contact.googleBusinessProfileUrl);
  }

  return {
    "@context": "https://schema.org",
    "@type": "BeautySalon",
    name: BUSINESS_CONFIG.brandName,
    description: BUSINESS_CONFIG.googleBusinessDescription,
    url: SITE_URL,
    telephone: BUSINESS_CONFIG.contact.phoneDisplay,
    founder: {
      "@type": "Person",
      name: BUSINESS_CONFIG.artistName,
    },
    areaServed: BUSINESS_CONFIG.targetCities.map((city) => ({
      "@type": "City",
      name: city,
      containedInPlace: {
        "@type": "AdministrativeArea",
        name: "Madhya Pradesh, India",
      },
    })),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}
