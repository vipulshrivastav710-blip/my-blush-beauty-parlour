import { notFound } from "next/navigation";
import { getCityBySlug } from "@/config/business";
import { getCityMetadata } from "@/lib/route-helpers";
import { CityPageTemplate } from "@/components/CityPageTemplate";

export const metadata = getCityMetadata("makeup-artist-khachrod");

export default function MakeupArtistKhachrodPage() {
  const city = getCityBySlug("makeup-artist-khachrod");
  if (!city) notFound();
  return <CityPageTemplate city={city} />;
}
