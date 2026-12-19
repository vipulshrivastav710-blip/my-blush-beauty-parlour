import { notFound } from "next/navigation";
import { getCityBySlug } from "@/config/business";
import { getCityMetadata } from "@/lib/route-helpers";
import { CityPageTemplate } from "@/components/CityPageTemplate";

export const metadata = getCityMetadata("makeup-artist-ujjain");

export default function MakeupArtistUjjainPage() {
  const city = getCityBySlug("makeup-artist-ujjain");
  if (!city) notFound();
  return <CityPageTemplate city={city} />;
}
