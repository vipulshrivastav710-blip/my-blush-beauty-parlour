-- ============================================================================
-- MY BLUSH BEAUTY PARLOUR — IDEMPOTENT CATALOG & WHATSAPP DEFAULTS (D1)
-- ============================================================================
-- Seeds ONLY real service catalog entries and WhatsApp templates.
-- Zero fabricated customers, reviews, bookings, or financial transactions.
-- ============================================================================

INSERT OR IGNORE INTO services_catalog (
  id, slug, name, category, description, price, price_label, duration, image_url, is_available, is_featured, sort_order
)
VALUES
  (
    'svc-bridal-makeup',
    'bridal-makeup',
    'Bridal Makeup',
    'Bridal',
    'Custom bridal beauty designed around your skin tone, lehenga palette, jewellery, and ceremony lighting.',
    NULL,
    'Contact for Pricing',
    '3-4 Hours',
    '/images/service-bridal.jpg',
    1,
    1,
    1
  ),
  (
    'svc-engagement-makeup',
    'engagement-makeup',
    'Engagement Makeup',
    'Occasion',
    'Soft-glam elegance with luminous skin and balanced eye definition for rings and portraits.',
    NULL,
    'Contact for Pricing',
    '2-3 Hours',
    '/images/service-engagement.jpg',
    1,
    1,
    2
  ),
  (
    'svc-reception-makeup',
    'reception-makeup',
    'Reception Makeup',
    'Bridal',
    'Refined evening glamour designed for warm stage lighting and flash photography.',
    NULL,
    'Contact for Pricing',
    '2.5-3 Hours',
    '/images/service-reception.jpg',
    1,
    1,
    3
  ),
  (
    'svc-party-makeup',
    'party-makeup',
    'Party Makeup',
    'Occasion',
    'Graceful, comfortable occasion makeup for bridesmaids, family members, and festive events.',
    NULL,
    'Contact for Pricing',
    '1.5-2 Hours',
    '/images/service-party.jpg',
    1,
    1,
    4
  ),
  (
    'svc-haldi-makeup',
    'haldi-makeup',
    'Haldi Makeup',
    'Pre-Wedding',
    'Fresh, breathable, sunlit daytime look crafted for joyful morning rituals.',
    NULL,
    'Contact for Pricing',
    '1.5-2 Hours',
    '/images/service-haldi.jpg',
    1,
    1,
    5
  ),
  (
    'svc-mehendi-makeup',
    'mehendi-makeup',
    'Mehendi Makeup',
    'Pre-Wedding',
    'Vibrant yet comfortable festive makeup ideal for floral styling and daytime photos.',
    NULL,
    'Contact for Pricing',
    '1.5-2 Hours',
    '/images/service-mehendi.jpg',
    1,
    1,
    6
  ),
  (
    'svc-hd-makeup',
    'hd-makeup',
    'HD Makeup',
    'Technique',
    'Camera-ready high-definition skin finish that looks natural in person and crisp in photos.',
    NULL,
    'Contact for Pricing',
    '2.5-3 Hours',
    '/images/service-hd.jpg',
    1,
    0,
    7
  ),
  (
    'svc-airbrush-makeup',
    'airbrush-makeup',
    'Airbrush Makeup',
    'Technique',
    'Feather-light, misted application designed for long wedding hours and humid weather.',
    NULL,
    'Contact for Pricing',
    '2.5-3.5 Hours',
    '/images/service-airbrush.jpg',
    1,
    0,
    8
  ),
  (
    'svc-hair-styling',
    'hair-styling',
    'Hair Styling & Draping',
    'Styling',
    'Classic bridal buns, floral gajra styling, soft curls, and neat dupatta or saree draping.',
    NULL,
    'Contact for Pricing',
    '1-1.5 Hours',
    '/images/service-hair.jpg',
    1,
    0,
    9
  );

INSERT OR IGNORE INTO whatsapp_templates (id, name, category, body, is_default)
VALUES
  (
    'tpl-enquiry-followup',
    'Enquiry Follow-Up',
    'ENQUIRY_FOLLOWUP',
    'Hello {{name}} ji, thank you for reaching out to MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi regarding {{service}} on {{date}} in {{city}}. Let me know a good time to share package details and availability.',
    1
  ),
  (
    'tpl-booking-confirmation',
    'Booking Confirmation',
    'BOOKING_CONFIRMATION',
    'Hello {{name}} ji, your appointment with MY BLUSH BEAUTY PARLOUR for {{service}} on {{date}} at {{time}} ({{city}}) is confirmed. Advance recorded: {{advance}}, remaining balance: {{balance}}. Looking forward to getting you ready!',
    1
  ),
  (
    'tpl-appointment-reminder',
    'Appointment Reminder',
    'APPOINTMENT_REMINDER',
    'Warm reminder from MY BLUSH BEAUTY PARLOUR: Your {{service}} session with Vandana Raghuvanshi is scheduled for {{date}} at {{time}} ({{location}}). Please keep skin cleansed and moisturized beforehand.',
    1
  ),
  (
    'tpl-payment-reminder',
    'Payment Reminder',
    'PAYMENT_REMINDER',
    'Hello {{name}} ji, gentle reminder regarding the remaining balance of {{balance}} for your {{service}} booking ({{date}}) with MY BLUSH BEAUTY PARLOUR. Kindly share a confirmation once settled via UPI/Cash/Bank.',
    1
  ),
  (
    'tpl-feedback-request',
    'Client Feedback Request',
    'FEEDBACK_REQUEST',
    'Hello {{name}} ji, thank you for choosing MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi for your special occasion! If you have a moment, we would genuinely appreciate your honest review to help future clients discover our services.',
    1
  );
