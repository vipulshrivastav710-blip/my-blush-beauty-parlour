import Link from "next/link";
import { BUSINESS_CONFIG } from "@/config/business";

interface BrandLogoProps {
  variant?: "default" | "light" | "compact";
  href?: string;
}

export function BrandLogo({ variant = "default", href = "/" }: BrandLogoProps) {
  const isLight = variant === "light";
  const isCompact = variant === "compact";

  const content = (
    <span className="inline-flex items-center gap-3 group">
      {/* Original Blush Petal & Crescent Emblem */}
      <svg
        viewBox="0 0 64 64"
        className={`${isCompact ? "h-10 w-10" : "h-12 w-12"} shrink-0 transition-transform duration-300 group-hover:scale-105`}
        aria-hidden="true"
      >
        <circle
          cx="32"
          cy="32"
          r="29"
          fill={isLight ? "rgba(255,249,245,0.12)" : "rgba(232,191,195,0.28)"}
          stroke="#C5A46D"
          strokeWidth="1.4"
        />
        <circle
          cx="32"
          cy="32"
          r="24"
          fill="none"
          stroke="#C58B91"
          strokeOpacity="0.45"
          strokeWidth="0.75"
          strokeDasharray="2 3"
        />
        <path
          d="M32 13 C37 21, 38 31, 32 42 C26 31, 27 21, 32 13 Z"
          fill="#C58B91"
        />
        <path
          d="M32 42 C23 37, 17 29, 18 21 C25 24, 29 32, 32 42 Z"
          fill="#E8BFC3"
          stroke="#C58B91"
          strokeWidth="0.8"
        />
        <path
          d="M32 42 C41 37, 47 29, 46 21 C39 24, 35 32, 32 42 Z"
          fill="#E8BFC3"
          stroke="#C58B91"
          strokeWidth="0.8"
        />
        <path
          d="M20 47 Q32 53 44 47"
          fill="none"
          stroke="#C5A46D"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <circle cx="32" cy="10" r="1.6" fill="#C5A46D" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-editorial tracking-[0.18em] font-semibold ${
            isCompact ? "text-lg sm:text-xl" : "text-xl sm:text-2xl"
          } ${isLight ? "text-[#FFF9F5]" : "text-[#3B2926]"}`}
        >
          {BUSINESS_CONFIG.shortBrandName}
        </span>
        <span
          className={`text-[9px] sm:text-[10px] font-medium tracking-[0.34em] uppercase mt-1 ${
            isLight ? "text-[#E8BFC3]" : "text-[#A56970]"
          }`}
        >
          {BUSINESS_CONFIG.subtitle}
        </span>
        {!isCompact && (
          <span
            className={`font-editorial italic text-xs mt-0.5 ${
              isLight ? "text-[#E8BFC3]/90" : "text-[#6E5652]"
            }`}
          >
            By {BUSINESS_CONFIG.artistName}
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} aria-label={`${BUSINESS_CONFIG.brandName} Home`} className="inline-flex">
      {content}
    </Link>
  );
}
