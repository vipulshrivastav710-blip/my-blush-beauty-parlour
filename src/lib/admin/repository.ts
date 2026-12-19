import type {
  BookingRecord,
  BookingStatus,
  BusinessSettingRecord,
  CampaignRecord,
  ContentCalendarRecord,
  CronRunRecord,
  CustomerRecord,
  ExpenseRecord,
  LeadRecord,
  LeadStatus,
  MediaAssetRecord,
  MediaVisibility,
  OfferRecord,
  OverviewMetrics,
  PackageRecord,
  PaymentRecord,
  PortfolioItemRecord,
  QuotationRecord,
  SeoPageRecord,
  ServiceCatalogRecord,
  TestimonialRecord,
  WhatsAppTemplateRecord,
} from "@/lib/admin/types";

export function readCsrfCookieToken(): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("mb_csrf="));
  return match ? decodeURIComponent(match.slice("mb_csrf=".length)) : "";
}

async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || "GET").toUpperCase();
  const isMutation = method !== "GET" && method !== "HEAD" && method !== "OPTIONS";
  const csrfToken = isMutation ? readCsrfCookieToken() : "";

  const res = await fetch(path, {
    credentials: "include",
    headers: {
      ...(init?.body && !(init.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...(csrfToken ? { "X-CSRF-Token": csrfToken } : {}),
      ...(init?.headers || {}),
    },
    ...init,
  });

  const text = await res.text();
  let parsed: Record<string, unknown> = {};
  if (text) {
    try {
      parsed = JSON.parse(text) as Record<string, unknown>;
    } catch {
      parsed = {};
    }
  }

  if (!res.ok) {
    const errMsg =
      typeof parsed.error === "string" && parsed.error
        ? parsed.error
        : `Request failed with status ${res.status}`;
    throw new Error(errMsg);
  }

  return parsed as T;
}

// ---------------------------------------------------------------------------
// PUBLIC ENQUIRY CAPTURE & PUBLIC READS (Cloudflare Pages Functions + D1)
// ---------------------------------------------------------------------------
export interface CaptureLeadInput {
  customer_name: string;
  contact_number: string;
  email?: string;
  city: string;
  requested_service: string;
  event_date?: string | null;
  budget?: number | null;
  message?: string;
  source?: string;
}

export async function capturePublicLead(input: CaptureLeadInput): Promise<LeadRecord> {
  const res = await apiRequest<{ lead: LeadRecord }>("/api/public/leads", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.lead;
}

export async function fetchPublicApprovedTestimonials(): Promise<TestimonialRecord[]> {
  try {
    const res = await apiRequest<{ items: TestimonialRecord[] }>("/api/public/testimonials");
    return res.items || [];
  } catch {
    return [];
  }
}

export async function fetchPublicPortfolioItems(): Promise<PortfolioItemRecord[]> {
  try {
    const res = await apiRequest<{ items: PortfolioItemRecord[] }>("/api/public/portfolio");
    return res.items || [];
  } catch {
    return [];
  }
}

export async function fetchPublicServicesCatalog(): Promise<ServiceCatalogRecord[]> {
  try {
    const res = await apiRequest<{ items: ServiceCatalogRecord[] }>("/api/public/services");
    return res.items || [];
  } catch {
    return [];
  }
}

export async function fetchPublicPackages(): Promise<PackageRecord[]> {
  try {
    const res = await apiRequest<{ items: PackageRecord[] }>("/api/public/packages");
    return res.items || [];
  } catch {
    return [];
  }
}

// ---------------------------------------------------------------------------
// MODULE 1: OVERVIEW METRICS
// ---------------------------------------------------------------------------
export async function fetchOverviewMetrics(
  todayIso = new Date().toISOString().slice(0, 10)
): Promise<OverviewMetrics> {
  const res = await apiRequest<{ metrics: OverviewMetrics }>(
    `/api/admin/overview?today=${encodeURIComponent(todayIso)}`
  );
  return res.metrics;
}

// ---------------------------------------------------------------------------
// MODULE 2: CUSTOMER CRM
// ---------------------------------------------------------------------------
export async function listCustomers(): Promise<CustomerRecord[]> {
  const res = await apiRequest<{ items: CustomerRecord[] }>("/api/admin/customers");
  return res.items;
}

export type CustomerInput = Omit<CustomerRecord, "id" | "created_at" | "updated_at">;

export async function createCustomer(input: CustomerInput): Promise<CustomerRecord> {
  const res = await apiRequest<{ item: CustomerRecord }>("/api/admin/customers", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateCustomer(
  id: string,
  patch: Partial<CustomerInput>
): Promise<CustomerRecord> {
  const res = await apiRequest<{ item: CustomerRecord }>(`/api/admin/customers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteCustomer(id: string): Promise<void> {
  await apiRequest(`/api/admin/customers/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 3: LEAD MANAGEMENT
// ---------------------------------------------------------------------------
export async function listLeads(): Promise<LeadRecord[]> {
  const res = await apiRequest<{ items: LeadRecord[] }>("/api/admin/leads");
  return res.items;
}

export type AdminLeadInput = Omit<
  LeadRecord,
  "id" | "created_at" | "updated_at" | "converted_customer_id"
>;

export async function createLead(input: AdminLeadInput): Promise<LeadRecord> {
  const res = await apiRequest<{ item: LeadRecord }>("/api/admin/leads", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateLead(id: string, patch: Partial<LeadRecord>): Promise<LeadRecord> {
  const res = await apiRequest<{ item: LeadRecord }>(`/api/admin/leads/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function updateLeadStatus(id: string, status: LeadStatus): Promise<LeadRecord> {
  return updateLead(id, { status });
}

export async function deleteLead(id: string): Promise<void> {
  await apiRequest(`/api/admin/leads/${id}`, { method: "DELETE" });
}

export async function convertLeadToCustomer(lead: LeadRecord): Promise<CustomerRecord> {
  const res = await apiRequest<{ item: CustomerRecord }>(`/api/admin/leads/${lead.id}/convert`, {
    method: "POST",
  });
  return res.item;
}

// ---------------------------------------------------------------------------
// MODULE 4: BOOKING MANAGEMENT
// ---------------------------------------------------------------------------
export async function listBookings(): Promise<BookingRecord[]> {
  const res = await apiRequest<{ items: BookingRecord[] }>("/api/admin/bookings");
  return res.items;
}

export interface CreateBookingInput {
  customer_id: string;
  lead_id?: string | null;
  service_id?: string | null;
  service_name: string;
  event_date: string;
  event_time: string;
  event_location: string;
  city: string;
  package_price: number;
  status: BookingStatus;
  notes?: string;
}

export async function createBooking(input: CreateBookingInput): Promise<BookingRecord> {
  const res = await apiRequest<{ item: BookingRecord }>("/api/admin/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateBooking(
  id: string,
  patch: Partial<CreateBookingInput>
): Promise<BookingRecord> {
  const res = await apiRequest<{ item: BookingRecord }>(`/api/admin/bookings/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteBooking(id: string): Promise<void> {
  await apiRequest(`/api/admin/bookings/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 5: SERVICES & PACKAGES
// ---------------------------------------------------------------------------
export async function listServicesCatalog(): Promise<ServiceCatalogRecord[]> {
  const res = await apiRequest<{ items: ServiceCatalogRecord[] }>("/api/admin/services");
  return res.items;
}

export type ServiceCatalogInput = Omit<ServiceCatalogRecord, "id" | "created_at" | "updated_at">;

export async function createServiceItem(
  input: ServiceCatalogInput
): Promise<ServiceCatalogRecord> {
  const res = await apiRequest<{ item: ServiceCatalogRecord }>("/api/admin/services", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateServiceItem(
  id: string,
  patch: Partial<ServiceCatalogInput>
): Promise<ServiceCatalogRecord> {
  const res = await apiRequest<{ item: ServiceCatalogRecord }>(`/api/admin/services/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteServiceItem(id: string): Promise<void> {
  await apiRequest(`/api/admin/services/${id}`, { method: "DELETE" });
}

export async function listPackages(): Promise<PackageRecord[]> {
  const res = await apiRequest<{ items: PackageRecord[] }>("/api/admin/packages");
  return res.items;
}

export type PackageInput = Omit<PackageRecord, "id" | "created_at" | "updated_at">;

export async function createPackage(input: PackageInput): Promise<PackageRecord> {
  const res = await apiRequest<{ item: PackageRecord }>("/api/admin/packages", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updatePackage(
  id: string,
  patch: Partial<PackageInput>
): Promise<PackageRecord> {
  const res = await apiRequest<{ item: PackageRecord }>(`/api/admin/packages/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deletePackage(id: string): Promise<void> {
  await apiRequest(`/api/admin/packages/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 6: QUOTATIONS & INVOICES
// ---------------------------------------------------------------------------
export async function listQuotations(): Promise<QuotationRecord[]> {
  const res = await apiRequest<{ items: QuotationRecord[] }>("/api/admin/quotations");
  return res.items;
}

export type QuotationInput = Omit<
  QuotationRecord,
  "id" | "total_amount" | "remaining_balance" | "created_at" | "updated_at"
>;

export async function createQuotation(input: QuotationInput): Promise<QuotationRecord> {
  const res = await apiRequest<{ item: QuotationRecord }>("/api/admin/quotations", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateQuotation(
  id: string,
  patch: Partial<QuotationInput>
): Promise<QuotationRecord> {
  const res = await apiRequest<{ item: QuotationRecord }>(`/api/admin/quotations/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteQuotation(id: string): Promise<void> {
  await apiRequest(`/api/admin/quotations/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 7: FINANCE (PAYMENTS & EXPENSES)
// ---------------------------------------------------------------------------
export async function listPayments(): Promise<PaymentRecord[]> {
  const res = await apiRequest<{ items: PaymentRecord[] }>("/api/admin/payments");
  return res.items;
}

export type PaymentInput = Omit<PaymentRecord, "id" | "created_at" | "customer">;

export async function createPayment(input: PaymentInput): Promise<PaymentRecord> {
  const res = await apiRequest<{ item: PaymentRecord }>("/api/admin/payments", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function deletePayment(id: string): Promise<void> {
  await apiRequest(`/api/admin/payments/${id}`, { method: "DELETE" });
}

export async function listExpenses(): Promise<ExpenseRecord[]> {
  const res = await apiRequest<{ items: ExpenseRecord[] }>("/api/admin/expenses");
  return res.items;
}

export type ExpenseInput = Omit<ExpenseRecord, "id" | "created_at">;

export async function createExpense(input: ExpenseInput): Promise<ExpenseRecord> {
  const res = await apiRequest<{ item: ExpenseRecord }>("/api/admin/expenses", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function deleteExpense(id: string): Promise<void> {
  await apiRequest(`/api/admin/expenses/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 8: MARKETING (CAMPAIGNS, CONTENT PLANNER, OFFERS)
// ---------------------------------------------------------------------------
export async function listCampaigns(): Promise<CampaignRecord[]> {
  const res = await apiRequest<{ items: CampaignRecord[] }>("/api/admin/campaigns");
  return res.items;
}

export type CampaignInput = Omit<CampaignRecord, "id" | "created_at" | "updated_at">;

export async function createCampaign(input: CampaignInput): Promise<CampaignRecord> {
  const res = await apiRequest<{ item: CampaignRecord }>("/api/admin/campaigns", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateCampaign(
  id: string,
  patch: Partial<CampaignInput>
): Promise<CampaignRecord> {
  const res = await apiRequest<{ item: CampaignRecord }>(`/api/admin/campaigns/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteCampaign(id: string): Promise<void> {
  await apiRequest(`/api/admin/campaigns/${id}`, { method: "DELETE" });
}

export async function listContentCalendar(): Promise<ContentCalendarRecord[]> {
  const res = await apiRequest<{ items: ContentCalendarRecord[] }>("/api/admin/content");
  return res.items;
}

export type ContentCalendarInput = Omit<ContentCalendarRecord, "id" | "created_at" | "updated_at">;

export async function createContentItem(
  input: ContentCalendarInput
): Promise<ContentCalendarRecord> {
  const res = await apiRequest<{ item: ContentCalendarRecord }>("/api/admin/content", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateContentItem(
  id: string,
  patch: Partial<ContentCalendarInput>
): Promise<ContentCalendarRecord> {
  const res = await apiRequest<{ item: ContentCalendarRecord }>(`/api/admin/content/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteContentItem(id: string): Promise<void> {
  await apiRequest(`/api/admin/content/${id}`, { method: "DELETE" });
}

export async function listOffers(): Promise<OfferRecord[]> {
  const res = await apiRequest<{ items: OfferRecord[] }>("/api/admin/offers");
  return res.items;
}

export type OfferInput = Omit<OfferRecord, "id" | "created_at">;

export async function createOffer(input: OfferInput): Promise<OfferRecord> {
  const res = await apiRequest<{ item: OfferRecord }>("/api/admin/offers", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateOffer(id: string, patch: Partial<OfferInput>): Promise<OfferRecord> {
  const res = await apiRequest<{ item: OfferRecord }>(`/api/admin/offers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteOffer(id: string): Promise<void> {
  await apiRequest(`/api/admin/offers/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 9: WHATSAPP TEMPLATES
// ---------------------------------------------------------------------------
export async function listWhatsAppTemplates(): Promise<WhatsAppTemplateRecord[]> {
  const res = await apiRequest<{ items: WhatsAppTemplateRecord[] }>("/api/admin/templates");
  return res.items;
}

export type WhatsAppTemplateInput = Omit<
  WhatsAppTemplateRecord,
  "id" | "created_at" | "updated_at"
>;

export async function createWhatsAppTemplate(
  input: WhatsAppTemplateInput
): Promise<WhatsAppTemplateRecord> {
  const res = await apiRequest<{ item: WhatsAppTemplateRecord }>("/api/admin/templates", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function deleteWhatsAppTemplate(id: string): Promise<void> {
  await apiRequest(`/api/admin/templates/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 10: REVIEWS & PORTFOLIO
// ---------------------------------------------------------------------------
export async function listTestimonials(): Promise<TestimonialRecord[]> {
  const res = await apiRequest<{ items: TestimonialRecord[] }>("/api/admin/testimonials");
  return res.items;
}

export type TestimonialInput = Omit<TestimonialRecord, "id" | "created_at" | "updated_at">;

export async function createTestimonial(input: TestimonialInput): Promise<TestimonialRecord> {
  const res = await apiRequest<{ item: TestimonialRecord }>("/api/admin/testimonials", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updateTestimonial(
  id: string,
  patch: Partial<TestimonialInput>
): Promise<TestimonialRecord> {
  const res = await apiRequest<{ item: TestimonialRecord }>(`/api/admin/testimonials/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deleteTestimonial(id: string): Promise<void> {
  await apiRequest(`/api/admin/testimonials/${id}`, { method: "DELETE" });
}

export async function listPortfolioItems(): Promise<PortfolioItemRecord[]> {
  const res = await apiRequest<{ items: PortfolioItemRecord[] }>("/api/admin/portfolio");
  return res.items;
}

export type PortfolioItemInput = Omit<PortfolioItemRecord, "id" | "created_at" | "updated_at">;

export async function createPortfolioItem(
  input: PortfolioItemInput
): Promise<PortfolioItemRecord> {
  const res = await apiRequest<{ item: PortfolioItemRecord }>("/api/admin/portfolio", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.item;
}

export async function updatePortfolioItem(
  id: string,
  patch: Partial<PortfolioItemInput>
): Promise<PortfolioItemRecord> {
  const res = await apiRequest<{ item: PortfolioItemRecord }>(`/api/admin/portfolio/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

export async function deletePortfolioItem(id: string): Promise<void> {
  await apiRequest(`/api/admin/portfolio/${id}`, { method: "DELETE" });
}

export async function uploadPortfolioImage(
  file: File,
  visibility: MediaVisibility = "PUBLIC",
  title = ""
): Promise<string> {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("visibility", visibility);
  if (title) formData.append("title", title);
  const res = await apiRequest<{ url: string }>("/api/admin/media", {
    method: "POST",
    body: formData,
  });
  return res.url;
}

export async function listMediaAssets(): Promise<MediaAssetRecord[]> {
  const res = await apiRequest<{ items: MediaAssetRecord[] }>("/api/admin/media");
  return res.items;
}

export async function deleteMediaAsset(id: string): Promise<void> {
  await apiRequest(`/api/admin/media/${id}`, { method: "DELETE" });
}

// ---------------------------------------------------------------------------
// MODULE 11: LOCAL SEO MANAGEMENT (INDORE, UJJAIN, RATLAM, NAGDA, KHACHROD)
// ---------------------------------------------------------------------------
export async function listSeoPages(): Promise<SeoPageRecord[]> {
  const res = await apiRequest<{ items: SeoPageRecord[] }>("/api/admin/seo");
  return res.items;
}

export async function updateSeoPage(
  id: string,
  patch: Partial<Omit<SeoPageRecord, "id" | "slug" | "city_name" | "updated_at">>
): Promise<SeoPageRecord> {
  const res = await apiRequest<{ item: SeoPageRecord }>(`/api/admin/seo/${id}`, {
    method: "PATCH",
    body: JSON.stringify(patch),
  });
  return res.item;
}

// ---------------------------------------------------------------------------
// MODULE 12: BUSINESS SETTINGS & CRON LOGS
// ---------------------------------------------------------------------------
export async function getAdminSettings(): Promise<{
  settings: BusinessSettingRecord[];
  cronRuns: CronRunRecord[];
}> {
  return apiRequest<{ settings: BusinessSettingRecord[]; cronRuns: CronRunRecord[] }>(
    "/api/admin/settings"
  );
}

export async function updateAdminSettings(
  updates: Record<string, string>
): Promise<BusinessSettingRecord[]> {
  const res = await apiRequest<{ settings: BusinessSettingRecord[] }>("/api/admin/settings", {
    method: "PATCH",
    body: JSON.stringify({ updates }),
  });
  return res.settings;
}
