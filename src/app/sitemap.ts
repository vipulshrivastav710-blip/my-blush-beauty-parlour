import type { MetadataRoute } from "next";
import {
  SITE_URL,
  SERVICES,
  CITY_LANDING_PAGES,
} from "@/config/business";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "",
    "/about",
    "/services",
    "/portfolio",
    "/packages",
    "/service-areas",
    "/contact",
    "/privacy-policy",
  ];

  const serviceRoutes = SERVICES.map((s) => `/${s.slug}`);
  const cityRoutes = CITY_LANDING_PAGES.map((c) => `/${c.slug}`);

  const allRoutes = [...staticRoutes, ...serviceRoutes, ...cityRoutes];

  return allRoutes.map((route) => ({
    url: `${SITE_URL}${route}`,
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1.0 : cityRoutes.includes(route) ? 0.9 : 0.8,
  }));
}
