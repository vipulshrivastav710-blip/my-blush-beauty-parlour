import { BUSINESS_CONFIG } from "@/config/business";

export interface BookingEnquiryPayload {
  customerName: string;
  contactNumber: string;
  serviceRequired: string;
  eventDate: string;
  city: string;
  venue?: string;
  numberOfPeople?: string;
  additionalRequirements?: string;
}

/**
 * Builds a clean click-to-chat WhatsApp URL using the official international number.
 */
export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message.trim());
  return `${BUSINESS_CONFIG.contact.whatsappBaseUrl}?text=${encoded}`;
}

/**
 * Formats a structured, easy-to-read WhatsApp enquiry message from form fields.
 */
export function formatBookingWhatsAppMessage(data: BookingEnquiryPayload): string {
  const lines = [
    `Hello ${BUSINESS_CONFIG.artistName} ji,`,
    `I would like to enquire about a makeup appointment with *${BUSINESS_CONFIG.brandName}*.`,
    ``,
    `*Enquiry Details:*`,
    `• Name: ${data.customerName.trim()}`,
    `• Contact Number: ${data.contactNumber.trim()}`,
    `• Service Required: ${data.serviceRequired.trim()}`,
    `• Event Date: ${data.eventDate.trim()}`,
    `• City: ${data.city.trim()}`,
  ];

  if (data.venue && data.venue.trim()) {
    lines.push(`• Venue: ${data.venue.trim()}`);
  }

  if (data.numberOfPeople && data.numberOfPeople.trim()) {
    lines.push(`• Number of People: ${data.numberOfPeople.trim()}`);
  }

  if (data.additionalRequirements && data.additionalRequirements.trim()) {
    lines.push(`• Additional Notes: ${data.additionalRequirements.trim()}`);
  }

  lines.push(``);
  lines.push(`Please let me know your availability and pricing details. Thank you!`);

  return lines.join("\n");
}
