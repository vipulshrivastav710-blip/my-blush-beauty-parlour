import { jsPDF } from "jspdf";
import { BUSINESS_CONFIG } from "@/config/business";
import type { QuotationRecord } from "@/lib/admin/types";
import { formatDateShort } from "@/lib/admin/utils";

function formatPdfInr(amount: number): string {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return `Rs. ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(safe)}`;
}

/**
 * Generates a branded MY BLUSH BEAUTY PARLOUR Quotation or Invoice PDF and downloads it.
 */
export function downloadQuotationPdf(docRecord: QuotationRecord): void {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const margin = 44;
  let y = 48;

  // Header Banner
  pdf.setFillColor(59, 41, 38); // Chocolate brown #3B2926
  pdf.rect(0, 0, pageWidth, 108, "F");

  pdf.setTextColor(255, 249, 245); // Warm cream #FFF9F5
  pdf.setFont("times", "bold");
  pdf.setFontSize(22);
  pdf.text(BUSINESS_CONFIG.brandName, margin, 46);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(232, 191, 195); // Dusty blush #E8BFC3
  pdf.text(
    `By ${BUSINESS_CONFIG.artistName}  |  ${BUSINESS_CONFIG.primaryLocation.displayLabel}`,
    margin,
    66
  );
  pdf.text(
    `WhatsApp: ${BUSINESS_CONFIG.contact.phoneDisplay}  |  ${BUSINESS_CONFIG.contact.websiteUrl}`,
    margin,
    82
  );

  // Document Badge on Right
  pdf.setTextColor(197, 164, 109); // Muted gold #C5A46D
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(16);
  pdf.text(docRecord.doc_type, pageWidth - margin, 48, { align: "right" });
  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.setTextColor(255, 249, 245);
  pdf.text(`#${docRecord.quote_number}`, pageWidth - margin, 66, { align: "right" });
  pdf.text(`Status: ${docRecord.status}`, pageWidth - margin, 82, { align: "right" });

  y = 138;

  // Client & Dates Block
  pdf.setTextColor(59, 41, 38);
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(10);
  pdf.text("PREPARED FOR", margin, y);
  pdf.text("DOCUMENT DETAILS", pageWidth - 210, y);

  y += 16;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(12);
  pdf.text(docRecord.customer_name, margin, y);

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(10);
  pdf.text(`Issue Date: ${formatDateShort(docRecord.issue_date)}`, pageWidth - 210, y);

  y += 15;
  pdf.text(`Phone: ${docRecord.customer_phone}`, margin, y);
  if (docRecord.valid_until) {
    pdf.text(`Valid Until: ${formatDateShort(docRecord.valid_until)}`, pageWidth - 210, y);
  }

  if (docRecord.customer_city) {
    y += 14;
    pdf.text(`City: ${docRecord.customer_city}`, margin, y);
  }
  if (docRecord.customer_email) {
    y += 14;
    pdf.text(`Email: ${docRecord.customer_email}`, margin, y);
  }

  y += 28;

  // Items Table Header
  pdf.setFillColor(253, 242, 243); // Soft blush #FDF2F3
  pdf.rect(margin, y, pageWidth - margin * 2, 26, "F");
  pdf.setDrawColor(197, 164, 109);
  pdf.line(margin, y, pageWidth - margin, y);
  pdf.line(margin, y + 26, pageWidth - margin, y + 26);

  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(9.5);
  pdf.setTextColor(59, 41, 38);
  pdf.text("SERVICE / ITEM", margin + 10, y + 17);
  pdf.text("QTY", pageWidth - 190, y + 17, { align: "right" });
  pdf.text("RATE", pageWidth - 120, y + 17, { align: "right" });
  pdf.text("AMOUNT", pageWidth - margin - 10, y + 17, { align: "right" });

  y += 42;

  // Items Rows
  pdf.setFont("helvetica", "normal");
  for (const item of docRecord.items) {
    const qty = Number(item.qty || 1);
    const price = Number(item.price || 0);
    const lineTotal = qty * price;

    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10.5);
    pdf.setTextColor(59, 41, 38);
    pdf.text(item.name || "Makeup Service", margin + 10, y);

    pdf.setFont("helvetica", "normal");
    pdf.text(String(qty), pageWidth - 190, y, { align: "right" });
    pdf.text(formatPdfInr(price), pageWidth - 120, y, { align: "right" });
    pdf.text(formatPdfInr(lineTotal), pageWidth - margin - 10, y, { align: "right" });

    if (item.description) {
      y += 14;
      pdf.setFontSize(9);
      pdf.setTextColor(110, 86, 82);
      const wrapped = pdf.splitTextToSize(item.description, 270) as string[];
      pdf.text(wrapped, margin + 10, y);
      y += wrapped.length * 11;
    } else {
      y += 12;
    }

    pdf.setDrawColor(232, 191, 195);
    pdf.line(margin, y + 4, pageWidth - margin, y + 4);
    y += 18;
  }

  y += 10;

  // Totals Box
  const summaryX = pageWidth - margin - 210;
  const valX = pageWidth - margin - 10;

  const drawSummaryRow = (label: string, value: string, bold = false) => {
    pdf.setFont("helvetica", bold ? "bold" : "normal");
    pdf.setFontSize(bold ? 11 : 10);
    pdf.setTextColor(59, 41, 38);
    pdf.text(label, summaryX, y);
    pdf.text(value, valX, y, { align: "right" });
    y += 18;
  };

  drawSummaryRow("Subtotal", formatPdfInr(docRecord.subtotal));
  if (Number(docRecord.discount) > 0) {
    drawSummaryRow("Discount", `- ${formatPdfInr(docRecord.discount)}`);
  }
  drawSummaryRow("Net Total", formatPdfInr(docRecord.total_amount), true);
  drawSummaryRow("Advance / Paid Recorded", formatPdfInr(docRecord.advance_paid));
  drawSummaryRow("Remaining Balance", formatPdfInr(docRecord.remaining_balance), true);

  y += 18;

  // Terms & Conditions
  if (docRecord.terms) {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(165, 105, 112);
    pdf.text("TERMS & CONDITIONS", margin, y);
    y += 14;
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(9);
    pdf.setTextColor(110, 86, 82);
    const termsLines = pdf.splitTextToSize(docRecord.terms, pageWidth - margin * 2) as string[];
    pdf.text(termsLines, margin, y);
  }

  // Footer
  pdf.setFont("times", "italic");
  pdf.setFontSize(10);
  pdf.setTextColor(165, 105, 112);
  pdf.text(
    `Thank you for choosing ${BUSINESS_CONFIG.brandName} — "${BUSINESS_CONFIG.tagline}"`,
    pageWidth / 2,
    pdf.internal.pageSize.getHeight() - 32,
    { align: "center" }
  );

  pdf.save(`${docRecord.quote_number}.pdf`);
}
