import type { Metadata } from "next";
import {
  BUSINESS_CONFIG,
  getServiceBySlug,
  getCityBySlug,
  type ServiceSlug,
  type CitySlug,
} from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";

export function getServiceMetadata(slug: ServiceSlug): Metadata {
  const service = getServiceBySlug(slug);
  if (!service) {
    return buildPageMetadata({
      title: BUSINESS_CONFIG.brandName,
      description: BUSINESS_CONFIG.googleBusinessDescription,
      path: `/${slug}`,
    });
  }

  return buildPageMetadata({
    title: `${service.title} in Nagda, Ujjain, Indore & Ratlam | ${BUSINESS_CONFIG.brandName}`,
    description: `${service.shortDescription} Enquire on WhatsApp with ${BUSINESS_CONFIG.artistName} (${BUSINESS_CONFIG.contact.phoneDisplay}).`,
    path: `/${service.slug}`,
    image: service.image,
  });
}

export function getCityMetadata(slug: CitySlug): Metadata {
  const city = getCityBySlug(slug);
  if (!city) {
    return buildPageMetadata({
      title: BUSINESS_CONFIG.brandName,
      description: BUSINESS_CONFIG.googleBusinessDescription,
      path: `/${slug}`,
    });
  }

  return buildPageMetadata({
    title: city.seoTitle,
    description: city.seoDescription,
    path: `/${city.slug}`,
  });
}
