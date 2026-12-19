-- ============================================================================
-- MY BLUSH BEAUTY PARLOUR — WORKERS PLATFORM EXTENSIONS (D1 MIGRATION 0003)
-- ============================================================================
-- Adds:
--   * packages (dedicated package management)
--   * seo_pages (local SEO management for Indore, Ujjain, Ratlam, Nagda, Khachrod)
--   * business_settings (owner & system settings)
--   * login_attempts (persistent IP/email login rate limiting)
--   * cron_runs (Cloudflare Cron Trigger audit log)
--   * media_assets (private & public R2 asset tracking)
-- ============================================================================

CREATE TABLE IF NOT EXISTS packages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL CHECK (length(trim(name)) >= 2),
  category TEXT NOT NULL,
  price REAL CHECK (price IS NULL OR price >= 0),
  price_label TEXT NOT NULL DEFAULT 'Contact for Pricing',
  description TEXT NOT NULL DEFAULT '',
  includes_json TEXT NOT NULL DEFAULT '[]',
  ideal_for TEXT NOT NULL DEFAULT '',
  is_featured INTEGER NOT NULL DEFAULT 0 CHECK (is_featured IN (0, 1)),
  is_available INTEGER NOT NULL DEFAULT 1 CHECK (is_available IN (0, 1)),
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_packages_sort ON packages(sort_order, name);

CREATE TABLE IF NOT EXISTS seo_pages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  city_name TEXT NOT NULL,
  seo_title TEXT NOT NULL,
  seo_description TEXT NOT NULL DEFAULT '',
  hero_headline TEXT NOT NULL DEFAULT '',
  hero_subheading TEXT NOT NULL DEFAULT '',
  local_keywords TEXT NOT NULL DEFAULT '',
  travel_note TEXT NOT NULL DEFAULT '',
  is_active INTEGER NOT NULL DEFAULT 1 CHECK (is_active IN (0, 1)),
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS business_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS login_attempts (
  attempt_key TEXT PRIMARY KEY,
  failed_count INTEGER NOT NULL DEFAULT 0,
  first_failed_at TEXT NOT NULL,
  locked_until TEXT,
  updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS cron_runs (
  id TEXT PRIMARY KEY,
  job_name TEXT NOT NULL,
  ran_at TEXT NOT NULL,
  summary_json TEXT NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS media_assets (
  id TEXT PRIMARY KEY,
  r2_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL DEFAULT '',
  visibility TEXT NOT NULL DEFAULT 'PUBLIC' CHECK (visibility IN ('PUBLIC', 'PRIVATE')),
  content_type TEXT NOT NULL DEFAULT 'image/jpeg',
  size_bytes INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_media_visibility ON media_assets(visibility, created_at DESC);

-- Seed real packages from business.ts
INSERT OR IGNORE INTO packages (
  id, slug, name, category, price, price_label, description, includes_json, ideal_for, is_featured, is_available, sort_order
)
VALUES
  (
    'pkg-bridal-signature',
    'bridal-signature',
    'Signature Bridal Makeup Package',
    'Bridal',
    NULL,
    'Contact for Pricing',
    'Complete wedding-day bridal artistry tailored to your ceremony lighting, outfit, and personal comfort.',
    '["Pre-makeup skin hydration & prep","Customized Bridal Makeup (HD or Airbrush consultation)","Bridal hair styling & floral/ornament placement","False eyelashes & finishing touch-up","Dupatta & veil setting coordination"]',
    'Wedding Day Pheras & Varmala',
    1,
    1,
    1
  ),
  (
    'pkg-pre-wedding-duo',
    'pre-wedding-duo',
    'Engagement & Reception Look',
    'Pre-Wedding / Reception',
    NULL,
    'Contact for Pricing',
    'Refined, photo-ready glamour tailored for ring ceremonies, sangeet nights, and evening wedding receptions.',
    '["Tailored skin prep & long-wear base","Soft glam or evening sculpted eye look","Coordinated occasion hairstyling","Lashes & jewelry setting assistance"]',
    'Engagement, Sangeet & Reception',
    0,
    1,
    2
  ),
  (
    'pkg-haldi-mehendi-glow',
    'haldi-mehendi-glow',
    'Haldi & Mehendi Fresh Glow',
    'Pre-Wedding Rituals',
    NULL,
    'Contact for Pricing',
    'Daylight-friendly, breathable makeup with floral or braided hairstyling for daytime wedding rituals.',
    '["Dewy, lightweight daytime base","Soft peach, rose, or golden eye accents","Braided or half-up floral hairstyling","Humidity-conscious setting"]',
    'Haldi & Mehendi Ceremonies',
    0,
    1,
    3
  ),
  (
    'pkg-party-family-group',
    'party-family-group',
    'Party & Family Group Makeup',
    'Party & Group',
    NULL,
    'Contact for Pricing',
    'Coordinated makeup and hairstyling for bridesmaids, sisters, mothers, and wedding guests.',
    '["Customized natural or glam party makeup","Occasion hairstyling (curls, waves, or bun)","Coordinated scheduling for multiple family members","Travel options across Nagda, Khachrod, Ujjain, Indore & Ratlam"]',
    'Bridesmaids, Family Members & Guests',
    0,
    1,
    4
  );

-- Seed 5 Malwa Local SEO Pages
INSERT OR IGNORE INTO seo_pages (
  id, slug, city_name, seo_title, seo_description, hero_headline, hero_subheading, local_keywords, travel_note, is_active
)
VALUES
  (
    'seo-nagda',
    'makeup-artist-nagda',
    'Nagda',
    'Bridal Makeup Artist in Nagda | MY BLUSH BEAUTY PARLOUR',
    'Best bridal, engagement, haldi and party makeup in Nagda, MP by Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.',
    'Bridal & Occasion Makeup Artist in Nagda',
    'Based in Nagda, Madhya Pradesh — dedicated bridal, pre-wedding, and party artistry by Vandana Raghuvanshi.',
    'bridal makeup artist in Nagda, party makeup Nagda, HD makeup Nagda, MY BLUSH BEAUTY PARLOUR',
    'Primary home base in Nagda with prior appointment bookings.',
    1
  ),
  (
    'seo-khachrod',
    'makeup-artist-khachrod',
    'Khachrod',
    'Makeup Artist in Khachrod | Bridal & Occasion Makeup — MY BLUSH BEAUTY PARLOUR',
    'Book bridal, engagement, haldi, and party makeup in Khachrod, MP with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.',
    'Bridal & Party Makeup Services in Khachrod',
    'Seamless travel from nearby Nagda to Khachrod for bridal, pre-wedding, and family occasion makeup.',
    'makeup artist in Khachrod, bridal makeup Khachrod, party makeup Khachrod',
    'Short travel from Nagda along the Nagda-Khachrod corridor.',
    1
  ),
  (
    'seo-ujjain',
    'makeup-artist-ujjain',
    'Ujjain',
    'Bridal Makeup Artist in Ujjain | Wedding & Reception — MY BLUSH BEAUTY PARLOUR',
    'Searching for a bridal makeup artist in Ujjain? Connect with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR for HD, Airbrush, engagement, and reception makeup.',
    'Bridal & Wedding Makeup Artist in Ujjain',
    'Elevated bridal, engagement, reception, and occasion artistry available for Ujjain weddings and celebrations.',
    'bridal makeup artist in Ujjain, reception makeup Ujjain, airbrush makeup Ujjain',
    'Outstation venue bookings from Nagda to Ujjain subject to date availability.',
    1
  ),
  (
    'seo-indore',
    'makeup-artist-indore',
    'Indore',
    'Freelance Makeup Artist in Indore | Bridal & Party — MY BLUSH BEAUTY PARLOUR',
    'Enquire with Vandana Raghuvanshi, freelance makeup artist serving Indore for bridal, engagement, reception, HD & airbrush makeup.',
    'Freelance Bridal & Occasion Makeup Artist in Indore',
    'Personalized bridal, cocktail reception, and family occasion makeup available in Indore by prior appointment.',
    'freelance makeup artist in Indore, bridal makeup Indore, airbrush makeup Indore',
    'Outstation venue appointments from Nagda to Indore hotels and resorts.',
    1
  ),
  (
    'seo-ratlam',
    'makeup-artist-ratlam',
    'Ratlam',
    'Makeup Artist in Ratlam | Bridal & Party Makeup — MY BLUSH BEAUTY PARLOUR',
    'Looking for bridal or party makeup in Ratlam, MP? Connect on WhatsApp with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.',
    'Bridal & Party Makeup Artist in Ratlam',
    'Refined bridal, haldi, engagement, and party makeup services extending to Ratlam by prior WhatsApp booking.',
    'makeup artist in Ratlam, bridal makeup Ratlam, haldi makeup Ratlam',
    'Regional outstation travel from Nagda along the Malwa route.',
    1
  );

-- Seed verified owner settings (no fabricated external links)
INSERT OR IGNORE INTO business_settings (key, value)
VALUES
  ('brand_name', 'MY BLUSH BEAUTY PARLOUR'),
  ('artist_name', 'Vandana Raghuvanshi'),
  ('whatsapp_number', '919179331169'),
  ('phone_display', '+91 91793 31169'),
  ('website_url', 'https://myblush.pages.dev'),
  ('business_email', ''),
  ('instagram_url', ''),
  ('instagram_handle', ''),
  ('google_business_url', ''),
  ('google_review_url', ''),
  ('default_booking_terms', '1. Booking dates are blocked only upon advance payment confirmation.\n2. Outstation travel charges (if applicable) are confirmed prior to booking.\n3. Remaining balance is payable on or before event readiness time.'),
  ('cron_cleanup_days', '30');
