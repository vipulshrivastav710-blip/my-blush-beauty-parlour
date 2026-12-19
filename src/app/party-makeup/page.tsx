import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("party-makeup");

export default function PartyMakeupPage() {
  const service = getServiceBySlug("party-makeup");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
