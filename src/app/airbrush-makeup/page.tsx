import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("airbrush-makeup");

export default function AirbrushMakeupPage() {
  const service = getServiceBySlug("airbrush-makeup");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
