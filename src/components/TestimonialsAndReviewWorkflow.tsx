"use client";

import { useEffect, useState } from "react";
import { Quote, MessageSquareHeart, Copy, Check, ExternalLink } from "lucide-react";
import {
  BUSINESS_CONFIG,
  CUSTOMER_REVIEWS,
  type CustomerReview,
} from "@/config/business";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { fetchPublicApprovedTestimonials } from "@/lib/admin/repository";

interface TestimonialsAndReviewWorkflowProps {
  showOwnerWorkflow?: boolean;
}

export function TestimonialsAndReviewWorkflow({
  showOwnerWorkflow = true,
}: TestimonialsAndReviewWorkflowProps) {
  const [clientName, setClientName] = useState("");
  const [reviewUrlInput, setReviewUrlInput] = useState<string>(
    BUSINESS_CONFIG.contact.googleReviewUrl || ""
  );
  const [copied, setCopied] = useState(false);
  const [liveReviews, setLiveReviews] = useState<CustomerReview[]>([]);

  useEffect(() => {
    let active = true;
    fetchPublicApprovedTestimonials()
      .then((rows) => {
        if (!active || rows.length === 0) return;
        setLiveReviews(
          rows.map((r) => ({
            id: r.id,
            clientName: r.client_name,
            city: r.city,
            service: r.service,
            quote: r.quote,
            verifiedSource:
              r.verified_source === "Direct Client Feedback"
                ? "Direct Client Feedback"
                : "Google Review",
          }))
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const displayedReviews = liveReviews.length > 0 ? liveReviews : CUSTOMER_REVIEWS;

  const generatedMessage = BUSINESS_CONFIG.whatsappPresets.reviewRequestTemplate(
    clientName.trim() || "[Client Name]",
    reviewUrlInput.trim() || "[Paste Your Google Review Link]"
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedMessage);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section className="py-16 sm:py-20 bg-[#FFF9F5]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            Genuine Client Feedback
          </span>
          <h2 className="font-editorial text-3xl sm:text-4xl font-semibold text-[#3B2926] mt-2">
            Client Stories &amp; Honest Reviews
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#6E5652] leading-relaxed">
            We value real experiences over fabricated ratings. Only authentic reviews shared
            willingly by clients appear here.
          </p>
        </div>

        {displayedReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {displayedReviews.map((review) => (
              <blockquote
                key={review.id}
                className="luxury-card rounded-3xl p-6 flex flex-col justify-between"
              >
                <div>
                  <Quote className="h-6 w-6 text-[#C5A46D] mb-3" aria-hidden="true" />
                  <p className="text-sm text-[#3B2926] leading-relaxed">
                    &ldquo;{review.quote}&rdquo;
                  </p>
                </div>
                <footer className="mt-5 pt-4 border-t border-[#E8BFC3]/40 text-xs text-[#6E5652]">
                  <p className="font-semibold text-[#3B2926]">{review.clientName}</p>
                  <p>
                    {review.service} • {review.city}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#C5A46D]/35 bg-white p-8 sm:p-10 text-center max-w-3xl mx-auto shadow-sm">
            <MessageSquareHeart
              className="h-10 w-10 text-[#C58B91] mx-auto mb-4"
              aria-hidden="true"
            />
            <h3 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              Verified Reviews Published With Client Consent
            </h3>
            <p className="mt-3 text-sm text-[#6E5652] leading-relaxed">
              MY BLUSH BEAUTY PARLOUR never uses AI-generated reviews, fake client names, or
              invented star ratings. As clients complete their appointments and share honest
              Google reviews, verified feedback will be featured right here.
            </p>

            {BUSINESS_CONFIG.contact.googleReviewUrl ? (
              <div className="mt-6">
                <a
                  href={BUSINESS_CONFIG.contact.googleReviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-6 py-3 text-sm font-medium text-[#FFF9F5] hover:bg-[#523A36] transition-colors"
                >
                  <span>Share Your Honest Google Review</span>
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            ) : (
              <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#A56970]">
                Google Review link will be activated once Google Business Profile is verified
              </p>
            )}
          </div>
        )}

        {/* Post-Appointment Review Request Workflow */}
        {showOwnerWorkflow && (
          <div className="mt-12 rounded-3xl border border-[#E8BFC3] bg-[#FDF2F3] p-6 sm:p-8 max-w-4xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-5">
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A56970]">
                  Post-Appointment Review Workflow
                </span>
                <h3 className="font-editorial text-2xl font-semibold text-[#3B2926] mt-1">
                  Honest Google Review Request Template
                </h3>
                <p className="mt-1.5 text-xs sm:text-sm text-[#6E5652]">
                  After a completed appointment, send this neutral WhatsApp invitation asking for
                  honest feedback—with no incentives and no selective filtering.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
              <div>
                <label
                  htmlFor="reviewClientName"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1"
                >
                  Client Name
                </label>
                <input
                  id="reviewClientName"
                  type="text"
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g. Ananya"
                  className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="googleReviewLinkInput"
                  className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1"
                >
                  Verified Google Review Link
                </label>
                <input
                  id="googleReviewLinkInput"
                  type="url"
                  value={reviewUrlInput}
                  onChange={(e) => setReviewUrlInput(e.target.value)}
                  placeholder="https://g.page/r/..."
                  className="w-full rounded-xl border border-[#E8BFC3] bg-white px-3.5 py-2 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-2xl bg-white border border-[#E8BFC3]/80 p-4 text-xs sm:text-sm text-[#3B2926] leading-relaxed">
              {generatedMessage}
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-2 rounded-full border border-[#C5A46D] bg-white px-4 py-2 text-xs font-semibold text-[#3B2926] hover:bg-[#FFF9F5]"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                    <span>Template Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Copy Review Message</span>
                  </>
                )}
              </button>

              <a
                href={buildWhatsAppUrl(generatedMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#3B2926] px-4 py-2 text-xs font-semibold text-[#FFF9F5] hover:bg-[#523A36]"
              >
                <span>Preview in WhatsApp</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
