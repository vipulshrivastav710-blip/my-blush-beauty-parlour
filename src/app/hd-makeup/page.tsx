import { notFound } from "next/navigation";
import { getServiceBySlug } from "@/config/business";
import { getServiceMetadata } from "@/lib/route-helpers";
import { ServicePageTemplate } from "@/components/ServicePageTemplate";

export const metadata = getServiceMetadata("hd-makeup");

export default function HdMakeupPage() {
  const service = getServiceBySlug("hd-makeup");
  if (!service) notFound();
  return <ServicePageTemplate service={service} />;
}
