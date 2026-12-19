"use client";

import { useState, type FormEvent } from "react";
import { MessageCircle, CheckCircle2, AlertCircle, ExternalLink } from "lucide-react";
import { BUSINESS_CONFIG, SERVICES } from "@/config/business";
import { buildWhatsAppUrl, formatBookingWhatsAppMessage } from "@/lib/whatsapp";
import { trackWhatsAppCta } from "@/lib/analytics";
import { capturePublicLead } from "@/lib/admin/repository";

interface BookingFormProps {
  defaultService?: string;
  defaultCity?: string;
  heading?: string;
  subheading?: string;
}

interface FormErrors {
  customerName?: string;
  contactNumber?: string;
  serviceRequired?: string;
  eventDate?: string;
  city?: string;
  numberOfPeople?: string;
}

const SERVICE_OPTIONS = [
  ...SERVICES.map((s) => s.title),
  "Complete Bridal Package",
  "Multiple Wedding Events (Haldi / Mehendi / Bridal)",
  "General Makeup Enquiry",
];

const CITY_OPTIONS = [
  ...BUSINESS_CONFIG.targetCities,
  "Other Nearby Location (Madhya Pradesh)",
];

export function BookingForm({
  defaultService = "Bridal Makeup",
  defaultCity = "Nagda",
  heading = "Book Your Appointment",
  subheading = "Share your event details below to open a pre-filled WhatsApp enquiry directly with Vandana Raghuvanshi.",
}: BookingFormProps) {
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [email, setEmail] = useState("");
  const [serviceRequired, setServiceRequired] = useState(defaultService);
  const [eventDate, setEventDate] = useState("");
  const [city, setCity] = useState(defaultCity);
  const [venue, setVenue] = useState("");
  const [numberOfPeople, setNumberOfPeople] = useState("1");
  const [additionalRequirements, setAdditionalRequirements] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedState, setSubmittedState] = useState<{
    whatsappUrl: string;
    messagePreview: string;
  } | null>(null);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};

    if (!customerName.trim() || customerName.trim().length < 2) {
      nextErrors.customerName = "Please enter your full name.";
    }

    const digitsOnly = contactNumber.replace(/\D/g, "");
    if (!digitsOnly || digitsOnly.length < 10 || digitsOnly.length > 13) {
      nextErrors.contactNumber = "Please enter a valid 10-digit mobile / WhatsApp number.";
    }

    if (!serviceRequired.trim()) {
      nextErrors.serviceRequired = "Please select the makeup service you require.";
    }

    if (!eventDate.trim()) {
      nextErrors.eventDate = "Please select your event date.";
    }

    if (!city.trim()) {
      nextErrors.city = "Please select your event city.";
    }

    if (numberOfPeople.trim()) {
      const count = Number(numberOfPeople);
      if (!Number.isInteger(count) || count < 1 || count > 50) {
        nextErrors.numberOfPeople = "Please enter a valid number of people (1–50).";
      }
    }

    return nextErrors;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const messagePreview = formatBookingWhatsAppMessage({
      customerName,
      contactNumber,
      serviceRequired,
      eventDate,
      city,
      venue,
      numberOfPeople,
      additionalRequirements,
    });

    const whatsappUrl = buildWhatsAppUrl(messagePreview);
    trackWhatsAppCta("booking_form_submit", `form_${city.toLowerCase()}`);

    const composedMessage = [
      venue.trim() ? `Venue: ${venue.trim()}` : "",
      numberOfPeople.trim() ? `People: ${numberOfPeople.trim()}` : "",
      additionalRequirements.trim(),
    ]
      .filter(Boolean)
      .join(" | ");

    const sourcePath =
      typeof window !== "undefined" ? `website:${window.location.pathname}` : "website_booking_form";

    void capturePublicLead({
      customer_name: customerName,
      contact_number: contactNumber,
      email,
      city,
      requested_service: serviceRequired,
      event_date: eventDate || null,
      message: composedMessage,
      source: sourcePath,
    }).catch(() => {
      // Never block or break customer WhatsApp workflow if backend is offline
    });

    setSubmittedState({ whatsappUrl, messagePreview });
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div
      id="booking-form"
      className="rounded-3xl border border-[#C5A46D]/35 bg-white p-6 sm:p-9 shadow-[0_20px_50px_-24px_rgba(59,41,38,0.18)]"
    >
      <div className="mb-6">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A56970]">
          WhatsApp Appointment Enquiry
        </span>
        <h2 className="font-editorial text-2xl sm:text-3xl font-semibold text-[#3B2926] mt-1">
          {heading}
        </h2>
        <p className="mt-2 text-sm text-[#6E5652] leading-relaxed">{subheading}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Customer Name */}
          <div>
            <label
              htmlFor="customerName"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Customer Name <span className="text-[#A56970]">*</span>
            </label>
            <input
              id="customerName"
              name="customerName"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] placeholder:text-[#6E5652]/55 focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
            {errors.customerName && (
              <p className="mt-1 text-xs text-[#9E2A3B] flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{errors.customerName}</span>
              </p>
            )}
          </div>

          {/* Contact Number */}
          <div>
            <label
              htmlFor="contactNumber"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Contact Number <span className="text-[#A56970]">*</span>
            </label>
            <input
              id="contactNumber"
              name="contactNumber"
              type="tel"
              required
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="e.g. 98765 43210"
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] placeholder:text-[#6E5652]/55 focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
            {errors.contactNumber && (
              <p className="mt-1 text-xs text-[#9E2A3B] flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{errors.contactNumber}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Service Required */}
          <div>
            <label
              htmlFor="serviceRequired"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Service Required <span className="text-[#A56970]">*</span>
            </label>
            <select
              id="serviceRequired"
              name="serviceRequired"
              required
              value={serviceRequired}
              onChange={(e) => setServiceRequired(e.target.value)}
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            >
              {SERVICE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
            {errors.serviceRequired && (
              <p className="mt-1 text-xs text-[#9E2A3B] flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{errors.serviceRequired}</span>
              </p>
            )}
          </div>

          {/* Event Date */}
          <div>
            <label
              htmlFor="eventDate"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Event Date <span className="text-[#A56970]">*</span>
            </label>
            <input
              id="eventDate"
              name="eventDate"
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
            {errors.eventDate && (
              <p className="mt-1 text-xs text-[#9E2A3B] flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{errors.eventDate}</span>
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* City */}
          <div>
            <label
              htmlFor="city"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              City <span className="text-[#A56970]">*</span>
            </label>
            <select
              id="city"
              name="city"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            >
              {CITY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            {errors.city && (
              <p className="mt-1 text-xs text-[#9E2A3B] flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{errors.city}</span>
              </p>
            )}
          </div>

          {/* Venue */}
          <div>
            <label
              htmlFor="venue"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Venue / Area
            </label>
            <input
              id="venue"
              name="venue"
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Home / Marriage Garden"
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] placeholder:text-[#6E5652]/55 focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
          </div>

          {/* Number of People */}
          <div>
            <label
              htmlFor="numberOfPeople"
              className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
            >
              Number of People
            </label>
            <input
              id="numberOfPeople"
              name="numberOfPeople"
              type="number"
              min={1}
              max={50}
              value={numberOfPeople}
              onChange={(e) => setNumberOfPeople(e.target.value)}
              className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
            />
            {errors.numberOfPeople && (
              <p className="mt-1 text-xs text-[#9E2A3B] flex items-center gap-1" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{errors.numberOfPeople}</span>
              </p>
            )}
          </div>
        </div>

        {/* Optional Email */}
        <div>
          <label
            htmlFor="customerEmail"
            className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
          >
            Email <span className="text-[#6E5652]/70 font-normal normal-case">(Optional)</span>
          </label>
          <input
            id="customerEmail"
            name="customerEmail"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="e.g. priya@example.com"
            className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] placeholder:text-[#6E5652]/55 focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
          />
        </div>

        {/* Additional Requirements */}
        <div>
          <label
            htmlFor="additionalRequirements"
            className="block text-xs font-semibold uppercase tracking-wider text-[#3B2926] mb-1.5"
          >
            Additional Requirements
          </label>
          <textarea
            id="additionalRequirements"
            name="additionalRequirements"
            rows={3}
            value={additionalRequirements}
            onChange={(e) => setAdditionalRequirements(e.target.value)}
            placeholder="Share preferred look (HD / Airbrush / Soft Glam), morning or evening ready time, hairstyling notes, or outfit colors..."
            className="w-full rounded-xl border border-[#E8BFC3] bg-[#FFF9F5]/60 px-4 py-2.5 text-sm text-[#3B2926] placeholder:text-[#6E5652]/55 focus:border-[#C58B91] focus:outline-none focus:ring-2 focus:ring-[#E8BFC3]"
          />
        </div>

        <button
          type="submit"
          className="w-full inline-flex items-center justify-center gap-2.5 rounded-full bg-[#3B2926] px-6 py-3.5 text-sm font-semibold tracking-wide text-[#FFF9F5] shadow-md transition-all hover:bg-[#523A36] focus:outline-none focus:ring-2 focus:ring-[#C5A46D] focus:ring-offset-2"
        >
          <MessageCircle className="h-4 w-4 text-[#25D366]" aria-hidden="true" />
          <span>Continue to WhatsApp Enquiry</span>
        </button>

        <p className="text-xs text-[#6E5652] text-center leading-relaxed">
          Submitting opens WhatsApp ({BUSINESS_CONFIG.contact.phoneDisplay}) with your pre-filled
          enquiry. Your appointment is <strong>not confirmed automatically</strong> until{" "}
          {BUSINESS_CONFIG.artistName} verifies availability and replies.
        </p>
      </form>

      {/* Post-submission WhatsApp Instruction Panel */}
      {submittedState && (
        <div
          className="mt-6 rounded-2xl border border-[#C5A46D]/60 bg-[#FDF2F3] p-5 space-y-3"
          role="status"
        >
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="h-5 w-5 text-[#A56970] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-semibold text-[#3B2926]">
                One Final Step: Send Your Message in WhatsApp
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-[#6E5652] leading-relaxed">
                Your enquiry message is ready. Please tap <strong>Send</strong> inside WhatsApp to
                deliver your request to {BUSINESS_CONFIG.artistName}. Submitting this form alone
                does <strong>not</strong> automatically confirm a booking.
              </p>
            </div>
          </div>

          <pre className="whitespace-pre-wrap rounded-xl bg-white p-3.5 text-xs text-[#3B2926] border border-[#E8BFC3]/70 font-sans leading-relaxed">
            {submittedState.messagePreview}
          </pre>

          <a
            href={submittedState.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#0E2917] shadow-sm hover:brightness-95 transition-all"
          >
            <span>Open WhatsApp Again to Send</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      )}
    </div>
  );
}
