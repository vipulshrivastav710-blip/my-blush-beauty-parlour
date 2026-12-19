import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("engagement-makeup");

export default function EngagementMakeupPage() {
  const service = getServiceBySlug("engagement-makeup");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
