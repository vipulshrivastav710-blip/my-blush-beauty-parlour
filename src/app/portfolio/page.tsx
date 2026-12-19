import { Sparkles } from "lucide-react";
import { BUSINESS_CONFIG } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";
import { PortfolioGallery } from "@/components/PortfolioGallery";
import { TestimonialsAndReviewWorkflow } from "@/components/TestimonialsAndReviewWorkflow";
import { QuickWhatsAppSection } from "@/components/QuickWhatsAppSection";

export const metadata = buildPageMetadata({
  title: `Portfolio & Client Reviews | ${BUSINESS_CONFIG.brandName}`,
  description:
    "Browse Bridal, Engagement, Reception, Party, Traditional & HD/Airbrush makeup look categories and verified client review workflow at MY BLUSH BEAUTY PARLOUR.",
  path: "/portfolio",
});

export default function PortfolioPage() {
  return (
    <div className="bg-[#FFF9F5]">
      <section className="py-14 sm:py-20 bg-gradient-to-b from-[#FDF2F3] to-[#FFF9F5] border-b border-[#E8BFC3]/40">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A46D]" aria-hidden="true" />
            <span>Lookbook &amp; Categories</span>
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] mt-2">
            Portfolio &amp; Style Gallery
          </h1>
          <p className="mt-4 text-base sm:text-lg text-[#6E5652] leading-relaxed">
            Explore bridal, engagement, reception, party, traditional ceremony, and HD / Airbrush
            finishes. Filter by category and click any card to preview or enquire.
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <PortfolioGallery showFilters={true} />
        </div>
      </section>

      <TestimonialsAndReviewWorkflow showOwnerWorkflow={true} />
      <QuickWhatsAppSection />
    </div>
  );
}
