import { BUSINESS_CONFIG } from "@/config/business";
import { buildPageMetadata } from "@/lib/seo";

export const metadata = buildPageMetadata({
  title: `Privacy Policy | ${BUSINESS_CONFIG.brandName}`,
  description: `Privacy policy explaining how booking enquiry details and WhatsApp communication are handled by ${BUSINESS_CONFIG.brandName}.`,
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-[#FFF9F5] py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.22em] text-[#A56970]">
            Transparency &amp; Data Care
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-semibold text-[#3B2926] mt-2">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-[#6E5652]">
            Effective for {BUSINESS_CONFIG.brandName} ({BUSINESS_CONFIG.artistName})
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-[#E8BFC3]/70 p-7 sm:p-9 space-y-6 text-sm sm:text-base text-[#6E5652] leading-relaxed">
          <section className="space-y-2">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              1. Information You Share Via Booking Enquiries
            </h2>
            <p>
              When you fill out the appointment enquiry form on this website, your details (such as
              name, contact number, service preference, event date, city, venue, and notes) are
              formatted directly in your browser into a WhatsApp message addressed to{" "}
              {BUSINESS_CONFIG.contact.phoneDisplay}. This website does not store your form
              submissions in a third-party database or sell your contact details.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              2. Third-Party Messaging &amp; External Platforms
            </h2>
            <p>
              Clicking WhatsApp links or external social/directory links takes you to independent
              third-party platforms (such as WhatsApp, Google Business Profile, Instagram, or
              wedding vendor directories), which operate under their own privacy policies and terms
              of service.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              3. Client Photographs &amp; Reviews
            </h2>
            <p>
              We publish client photographs and testimonials only with clear permission or when
              voluntarily posted on public review platforms. If you wish to have a photograph
              removed or updated, please message us on WhatsApp at{" "}
              {BUSINESS_CONFIG.contact.phoneDisplay}.
            </p>
          </section>

          <section className="space-y-2">
            <h2 className="font-editorial text-2xl font-semibold text-[#3B2926]">
              4. Optional Analytics
            </h2>
            <p>
              By default, this website runs without advertising trackers or payment cookies. If the
              owner enables privacy-conscious aggregated analytics via configuration, no form field
              contents or personal phone numbers are transmitted in CTA click events.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
