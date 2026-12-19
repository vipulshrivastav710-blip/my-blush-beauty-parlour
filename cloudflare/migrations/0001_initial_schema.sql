-- ============================================================================
-- MY BLUSH BEAUTY PARLOUR — CLOUDFLARE D1 (SQLite) SCHEMA & INDEXES
-- ============================================================================
-- Apply with:
--   npx wrangler d1 migrations apply myblush-db --local
--   npx wrangler d1 migrations apply myblush-db --remote
-- ============================================================================

PRAGMA foreign_keys = ON;

-- ----------------------------------------------------------------------------
-- 1. CUSTOMERS (CRM)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL CHECK (length(trim(name)) >= 2),
  phone TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Nagda',
  birthday TEXT,
  notes TEXT NOT NULL DEFAULT '',
  tags_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_customers_city ON customers(city);
CREATE INDEX IF NOT EXISTS idx_customers_name ON customers(name);
CREATE INDEX IF NOT EXISTS idx_customers_phone ON customers(phone);

-- ----------------------------------------------------------------------------
-- 2. LEADS (Website Enquiry Capture & Pipeline)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS leads (
  id TEXT PRIMARY KEY,
  customer_name TEXT NOT NULL CHECK (length(trim(customer_name)) >= 2),
  contact_number TEXT NOT NULL,
  email TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Nagda',
  requested_service TEXT NOT NULL,
  event_date TEXT,
  budget REAL CHECK (budget IS NULL OR budget >= 0),
  message TEXT NOT NULL DEFAULT '',
  source TEXT NOT NULL DEFAULT 'website_booking_form',
  status TEXT NOT NULL DEFAULT 'NEW' CHECK (
    status IN ('NEW', 'CONTACTED', 'INTERESTED', 'QUOTATION_SENT', 'CONVERTED', 'LOST')
  ),
  follow_up_date TEXT,
  notes TEXT NOT NULL DEFAULT '',
  converted_customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_leads_status ON leads(status);
CREATE INDEX IF NOT EXISTS idx_leads_city ON leads(city);
CREATE INDEX IF NOT EXISTS idx_leads_created_at ON leads(created_at DESC);

-- ----------------------------------------------------------------------------
-- 3. SERVICES & PACKAGES CATALOG
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS services_catalog (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (length(trim(name)) >= 2),
  category TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  price REAL CHECK (price IS NULL OR price >= 0),
  price_label TEXT NOT NULL DEFAULT 'Contact for Pricing',
  duration TEXT NOT NULL DEFAULT '2-3 Hours',
  image_url TEXT NOT NULL DEFAULT '/images/service-bridal.jpg',
  is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_services_sort ON services_catalog(sort_order, name);

-- ----------------------------------------------------------------------------
-- 4. BOOKINGS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  lead_id TEXT REFERENCES leads(id) ON DELETE SET NULL,
  service_id TEXT REFERENCES services_catalog(id) ON DELETE SET NULL,
  service_name TEXT NOT NULL,
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL,
  event_location TEXT NOT NULL DEFAULT '',
  city TEXT NOT NULL DEFAULT 'Nagda',
  package_price REAL NOT NULL DEFAULT 0 CHECK (package_price >= 0),
  advance_amount REAL NOT NULL DEFAULT 0 CHECK (advance_amount >= 0),
  remaining_amount REAL NOT NULL DEFAULT 0 CHECK (remaining_amount >= 0),
  status TEXT NOT NULL DEFAULT 'PENDING' CHECK (
    status IN ('PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED')
  ),
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_bookings_date ON bookings(event_date, event_time);
CREATE INDEX IF NOT EXISTS idx_bookings_customer ON bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);

-- ----------------------------------------------------------------------------
-- 5. QUOTATIONS & INVOICES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS quotations (
  id TEXT PRIMARY KEY,
  quote_number TEXT NOT NULL UNIQUE,
  doc_type TEXT NOT NULL DEFAULT 'QUOTATION' CHECK (doc_type IN ('QUOTATION', 'INVOICE')),
  customer_id TEXT REFERENCES customers(id) ON DELETE SET NULL,
  booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
  customer_name TEXT NOT NULL,
  customer_phone TEXT NOT NULL,
  customer_email TEXT NOT NULL DEFAULT '',
  customer_city TEXT NOT NULL DEFAULT '',
  items_json TEXT NOT NULL DEFAULT '[]',
  subtotal REAL NOT NULL DEFAULT 0 CHECK (subtotal >= 0),
  discount REAL NOT NULL DEFAULT 0 CHECK (discount >= 0),
  advance_paid REAL NOT NULL DEFAULT 0 CHECK (advance_paid >= 0),
  total_amount REAL NOT NULL DEFAULT 0 CHECK (total_amount >= 0),
  remaining_balance REAL NOT NULL DEFAULT 0 CHECK (remaining_balance >= 0),
  terms TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'DRAFT' CHECK (
    status IN ('DRAFT', 'SENT', 'ACCEPTED', 'PAID', 'CANCELLED')
  ),
  issue_date TEXT NOT NULL,
  valid_until TEXT,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_quotations_customer ON quotations(customer_id);
CREATE INDEX IF NOT EXISTS idx_quotations_issue_date ON quotations(issue_date DESC);

-- ----------------------------------------------------------------------------
-- 6. FINANCE — PAYMENTS & EXPENSES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
  id TEXT PRIMARY KEY,
  customer_id TEXT NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
  booking_id TEXT REFERENCES bookings(id) ON DELETE SET NULL,
  quotation_id TEXT REFERENCES quotations(id) ON DELETE SET NULL,
  amount REAL NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL CHECK (payment_method IN ('CASH', 'UPI', 'BANK_TRANSFER', 'OTHER')),
  payment_type TEXT NOT NULL CHECK (payment_type IN ('ADVANCE', 'PARTIAL', 'FINAL', 'INSTALLMENT')),
  payment_date TEXT NOT NULL,
  reference_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date DESC);
CREATE INDEX IF NOT EXISTS idx_payments_booking ON payments(booking_id);
CREATE INDEX IF NOT EXISTS idx_payments_customer ON payments(customer_id);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL CHECK (length(trim(title)) >= 2),
  category TEXT NOT NULL CHECK (
    category IN ('COSMETICS', 'TRAVEL', 'EQUIPMENT', 'MARKETING', 'STUDIO', 'OTHER')
  ),
  amount REAL NOT NULL CHECK (amount > 0),
  payment_method TEXT NOT NULL DEFAULT 'UPI' CHECK (payment_method IN ('CASH', 'UPI', 'BANK_TRANSFER', 'OTHER')),
  expense_date TEXT NOT NULL,
  vendor TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(expense_date DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_category ON expenses(category);

-- ----------------------------------------------------------------------------
-- 7. MARKETING MANAGEMENT (Campaigns, Instagram Content Planner, Offers)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  channel TEXT NOT NULL DEFAULT 'Instagram',
  target_city TEXT NOT NULL DEFAULT 'All Malwa',
  budget REAL NOT NULL DEFAULT 0 CHECK (budget >= 0),
  spent REAL NOT NULL DEFAULT 0 CHECK (spent >= 0),
  leads_generated INTEGER NOT NULL DEFAULT 0 CHECK (leads_generated >= 0),
  bookings_generated INTEGER NOT NULL DEFAULT 0 CHECK (bookings_generated >= 0),
  status TEXT NOT NULL DEFAULT 'PLANNED' CHECK (status IN ('PLANNED', 'ACTIVE', 'PAUSED', 'COMPLETED')),
  start_date TEXT,
  end_date TEXT,
  notes TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS content_calendar (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  platform TEXT NOT NULL DEFAULT 'Instagram',
  content_type TEXT NOT NULL DEFAULT 'REEL' CHECK (content_type IN ('REEL', 'POST', 'STORY', 'CAROUSEL')),
  scheduled_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'IDEA' CHECK (status IN ('IDEA', 'DRAFTED', 'SCHEDULED', 'PUBLISHED')),
  target_city TEXT NOT NULL DEFAULT 'Nagda',
  caption_notes TEXT NOT NULL DEFAULT '',
  hashtags TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_content_calendar_date ON content_calendar(scheduled_date);

CREATE TABLE IF NOT EXISTS offers (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  code TEXT NOT NULL DEFAULT '',
  discount_type TEXT NOT NULL DEFAULT 'PERCENTAGE' CHECK (discount_type IN ('PERCENTAGE', 'FLAT')),
  discount_value REAL NOT NULL DEFAULT 0 CHECK (discount_value >= 0),
  target_city TEXT NOT NULL DEFAULT 'All Malwa',
  valid_from TEXT,
  valid_until TEXT,
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- ----------------------------------------------------------------------------
-- 8. WHATSAPP TEMPLATES
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS whatsapp_templates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'ENQUIRY_FOLLOWUP',
      'BOOKING_CONFIRMATION',
      'APPOINTMENT_REMINDER',
      'PAYMENT_REMINDER',
      'FEEDBACK_REQUEST',
      'CUSTOM'
    )
  ),
  body TEXT NOT NULL,
  is_default INTEGER NOT NULL DEFAULT 0 CHECK (is_default IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

-- ----------------------------------------------------------------------------
-- 9. REVIEWS & PORTFOLIO
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS testimonials (
  id TEXT PRIMARY KEY,
  client_name TEXT NOT NULL,
  city TEXT NOT NULL DEFAULT 'Nagda',
  service TEXT NOT NULL DEFAULT 'Bridal Makeup',
  quote TEXT NOT NULL,
  verified_source TEXT NOT NULL DEFAULT 'Google Review',
  is_approved INTEGER NOT NULL DEFAULT 0 CHECK (is_approved IN (0, 1)),
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_testimonials_approved ON testimonials(is_approved, is_featured);

CREATE TABLE IF NOT EXISTS portfolio_items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('Bridal', 'Engagement', 'Reception', 'Party', 'Traditional', 'HD / Airbrush')
  ),
  image_url TEXT NOT NULL,
  before_image_url TEXT NOT NULL DEFAULT '',
  after_image_url TEXT NOT NULL DEFAULT '',
  caption TEXT NOT NULL DEFAULT '',
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  is_published INTEGER NOT NULL DEFAULT 1 CHECK (is_published IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_portfolio_published ON portfolio_items(is_published, sort_order);
