import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("bridal-makeup");

export default function BridalMakeupPage() {
  const service = getServiceBySlug("bridal-makeup");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
