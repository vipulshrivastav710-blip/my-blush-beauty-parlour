import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("reception-makeup");

export default function ReceptionMakeupPage() {
  const service = getServiceBySlug("reception-makeup");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
