export type LeadStatus =
  | "NEW"
  | "CONTACTED"
  | "INTERESTED"
  | "QUOTATION_SENT"
  | "CONVERTED"
  | "LOST";

export type BookingStatus =
  | "PENDING"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED"
  | "RESCHEDULED";

export type QuotationDocType = "QUOTATION" | "INVOICE";
export type QuotationStatus = "DRAFT" | "SENT" | "ACCEPTED" | "PAID" | "CANCELLED";

export type PaymentMethod = "CASH" | "UPI" | "BANK_TRANSFER" | "OTHER";
export type PaymentType = "ADVANCE" | "PARTIAL" | "FINAL" | "INSTALLMENT";

export type ExpenseCategory =
  | "COSMETICS"
  | "TRAVEL"
  | "EQUIPMENT"
  | "MARKETING"
  | "STUDIO"
  | "OTHER";

export type CampaignStatus = "PLANNED" | "ACTIVE" | "PAUSED" | "COMPLETED";
export type ContentType = "REEL" | "POST" | "STORY" | "CAROUSEL";
export type ContentStatus = "IDEA" | "DRAFTED" | "SCHEDULED" | "PUBLISHED";
export type DiscountType = "PERCENTAGE" | "FLAT";

export type WhatsAppTemplateCategory =
  | "ENQUIRY_FOLLOWUP"
  | "BOOKING_CONFIRMATION"
  | "APPOINTMENT_REMINDER"
  | "PAYMENT_REMINDER"
  | "FEEDBACK_REQUEST"
  | "CUSTOM";

export type PortfolioCategory =
  | "Bridal"
  | "Engagement"
  | "Reception"
  | "Party"
  | "Traditional"
  | "HD / Airbrush";

export interface AdminUserRecord {
  email: string;
  full_name: string;
  role: "OWNER";
}

export interface CustomerRecord {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  birthday: string | null;
  notes: string;
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface LeadRecord {
  id: string;
  customer_name: string;
  contact_number: string;
  email: string;
  city: string;
  requested_service: string;
  event_date: string | null;
  budget: number | null;
  message: string;
  source: string;
  status: LeadStatus;
  follow_up_date: string | null;
  notes: string;
  converted_customer_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceCatalogRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  price: number | null;
  price_label: string;
  duration: string;
  image_url: string;
  is_available: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface BookingRecord {
  id: string;
  customer_id: string;
  lead_id: string | null;
  service_id: string | null;
  service_name: string;
  event_date: string;
  event_time: string;
  event_location: string;
  city: string;
  package_price: number;
  advance_amount: number;
  remaining_amount: number;
  status: BookingStatus;
  notes: string;
  created_at: string;
  updated_at: string;
  customer?: Pick<CustomerRecord, "id" | "name" | "phone" | "city"> | null;
}

export interface QuotationLineItem {
  name: string;
  description: string;
  price: number;
  qty: number;
}

export interface QuotationRecord {
  id: string;
  quote_number: string;
  doc_type: QuotationDocType;
  customer_id: string | null;
  booking_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string;
  customer_city: string;
  items: QuotationLineItem[];
  subtotal: number;
  discount: number;
  advance_paid: number;
  total_amount: number;
  remaining_balance: number;
  terms: string;
  status: QuotationStatus;
  issue_date: string;
  valid_until: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaymentRecord {
  id: string;
  customer_id: string;
  booking_id: string | null;
  quotation_id: string | null;
  amount: number;
  payment_method: PaymentMethod;
  payment_type: PaymentType;
  payment_date: string;
  reference_note: string;
  created_at: string;
  customer?: Pick<CustomerRecord, "id" | "name" | "phone"> | null;
}

export interface ExpenseRecord {
  id: string;
  title: string;
  category: ExpenseCategory;
  amount: number;
  payment_method: PaymentMethod;
  expense_date: string;
  vendor: string;
  notes: string;
  created_at: string;
}

export interface CampaignRecord {
  id: string;
  name: string;
  channel: string;
  target_city: string;
  budget: number;
  spent: number;
  leads_generated: number;
  bookings_generated: number;
  status: CampaignStatus;
  start_date: string | null;
  end_date: string | null;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface ContentCalendarRecord {
  id: string;
  title: string;
  platform: string;
  content_type: ContentType;
  scheduled_date: string;
  status: ContentStatus;
  target_city: string;
  caption_notes: string;
  hashtags: string;
  created_at: string;
  updated_at: string;
}

export interface OfferRecord {
  id: string;
  title: string;
  code: string;
  discount_type: DiscountType;
  discount_value: number;
  target_city: string;
  valid_from: string | null;
  valid_until: string | null;
  is_active: boolean;
  description: string;
  created_at: string;
}

export interface WhatsAppTemplateRecord {
  id: string;
  name: string;
  category: WhatsAppTemplateCategory;
  body: string;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface TestimonialRecord {
  id: string;
  client_name: string;
  city: string;
  service: string;
  quote: string;
  verified_source: string;
  is_approved: boolean;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
}

export interface PortfolioItemRecord {
  id: string;
  title: string;
  category: PortfolioCategory;
  image_url: string;
  before_image_url: string;
  after_image_url: string;
  caption: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface OverviewMetrics {
  totalCustomers: number;
  newEnquiries: number;
  confirmedBookings: number;
  pendingBookings: number;
  monthlyRevenue: number;
  pendingPayments: number;
  monthlyExpenses: number;
  netBusinessIncome: number;
  leadConversionRate: number;
  upcomingAppointments: BookingRecord[];
}

export interface PackageRecord {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number | null;
  price_label: string;
  description: string;
  includes: string[];
  ideal_for: string;
  is_featured: boolean;
  is_available: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface SeoPageRecord {
  id: string;
  slug: string;
  city_name: string;
  seo_title: string;
  seo_description: string;
  hero_headline: string;
  hero_subheading: string;
  local_keywords: string;
  travel_note: string;
  is_active: boolean;
  updated_at: string;
}

export interface BusinessSettingRecord {
  key: string;
  value: string;
  updated_at: string;
}

export interface CronRunRecord {
  id: string;
  job_name: string;
  ran_at: string;
  summary_json: string;
}

export type MediaVisibility = "PUBLIC" | "PRIVATE";

export interface MediaAssetRecord {
  id: string;
  r2_key: string;
  title: string;
  visibility: MediaVisibility;
  content_type: string;
  size_bytes: number;
  created_at: string;
}
