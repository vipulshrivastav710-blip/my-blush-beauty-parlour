"use client";

import { MessageCircle } from "lucide-react";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { trackWhatsAppCta } from "@/lib/analytics";

interface WhatsAppButtonProps {
  message: string;
  label: string;
  trackingLabel?: string;
  trackingLocation?: string;
  variant?: "primary" | "secondary" | "outline" | "subtle";
  className?: string;
  showIcon?: boolean;
}

export function WhatsAppButton({
  message,
  label,
  trackingLabel,
  trackingLocation = "page",
  variant = "primary",
  className = "",
  showIcon = true,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl(message);

  const variantClasses: Record<NonNullable<WhatsAppButtonProps["variant"]>, string> = {
    primary:
      "bg-[#3B2926] text-[#FFF9F5] hover:bg-[#523A36] border border-[#3B2926] shadow-sm",
    secondary:
      "bg-[#C58B91] text-[#FFF9F5] hover:bg-[#A56970] border border-[#C58B91] shadow-sm",
    outline:
      "bg-transparent text-[#3B2926] border border-[#C5A46D] hover:bg-[#E8BFC3]/25",
    subtle:
      "bg-[#FFF9F5] text-[#3B2926] border border-[#E8BFC3] hover:border-[#C58B91] hover:bg-[#FDF2F3]",
  };

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => trackWhatsAppCta(trackingLabel || label, trackingLocation)}
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium tracking-wide transition-all duration-300 hover:-translate-y-0.5 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-[#C5A46D] focus:ring-offset-2 ${variantClasses[variant]} ${className}`}
    >
      {showIcon && <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />}
      <span>{label}</span>
    </a>
  );
}
