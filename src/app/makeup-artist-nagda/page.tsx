import { notFound } from "next/navigation";
import { getCityBySlug } from "@/config/business";
import { getCityMetadata } from "@/lib/route-helpers";
import { CityPageTemplate } from "@/components/CityPageTemplate";

export const metadata = getCityMetadata("makeup-artist-nagda");

export default function MakeupArtistNagdaPage() {
  const city = getCityBySlug("makeup-artist-nagda");
  if (!city) notFound();
  return <CityPageTemplate city={city} />;
}
