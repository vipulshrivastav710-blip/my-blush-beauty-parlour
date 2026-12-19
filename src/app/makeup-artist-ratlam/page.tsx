import { notFound } from "next/navigation";
import { getCityBySlug } from "@/config/business";
import { getCityMetadata } from "@/lib/route-helpers";
import { CityPageTemplate } from "@/components/CityPageTemplate";

export const metadata = getCityMetadata("makeup-artist-ratlam");

export default function MakeupArtistRatlamPage() {
  const city = getCityBySlug("makeup-artist-ratlam");
  if (!city) notFound();
  return <CityPageTemplate city={city} />;
}
