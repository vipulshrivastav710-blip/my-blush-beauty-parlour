import { notFound } from "next/navigation";
import { getCityBySlug } from "@/config/business";
import { getCityMetadata } from "@/lib/route-helpers";
import { CityPageTemplate } from "@/components/CityPageTemplate";

export const metadata = getCityMetadata("makeup-artist-indore");

export default function MakeupArtistIndorePage() {
  const city = getCityBySlug("makeup-artist-indore");
  if (!city) notFound();
  return <CityPageTemplate city={city} />;
}
