import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("hair-styling");

export default function HairStylingPage() {
  const service = getServiceBySlug("hair-styling");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
