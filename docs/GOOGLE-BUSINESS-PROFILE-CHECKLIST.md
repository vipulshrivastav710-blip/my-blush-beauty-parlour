# Google Business Profile Readiness Checklist — MY BLUSH BEAUTY PARLOUR

Official Setup Portal: https://www.google.com/business/

> **Important Notice:** This website prepares your brand assets, structured information, and links, but it **cannot** automatically create, verify, or manage your Google Business Profile. Setup and verification must be completed directly by the business owner in Google Business Profile.

---

## 1. Core Profile Details

- **Business Name:** `MY BLUSH BEAUTY PARLOUR`
- **Founder / Artist:** `Vandana Raghuvanshi`
- **Primary Category:** `Makeup Artist` *(select this if available and accurate in Google's category selector; you may add secondary categories such as `Beauty Parlour` or `Bridal Shop` only if they accurately reflect your active services)*
- **Business Phone:** `+91 91793 31169`
- **Website URL:** Your live deployed website URL (e.g., `https://your-domain.com` or your Vercel URL)
- **WhatsApp Contact:** `https://wa.me/919179331169`

---

## 2. Service-Area Business Setup Guidance

Follow these rules carefully to stay compliant with Google Business Profile guidelines:

1. **If you travel to client venues/homes and do not serve walk-in customers at a staffed storefront:**
   - Choose the **Service-Area Business** configuration during setup.
   - **Clear/hide your residential street address** from public display so only your service areas are shown.
   - Enter **only** the cities genuinely served:
     - Nagda, Madhya Pradesh
     - Khachrod, Madhya Pradesh
     - Ujjain, Madhya Pradesh
     - Indore, Madhya Pradesh
     - Ratlam, Madhya Pradesh
2. **Never create fake storefront addresses** or use virtual offices/rented mailboxes.
3. **Never create multiple Google Business Profiles** for the same business across different cities (e.g., do not create separate listings for Nagda, Ujjain, and Indore).
4. **Verification:** Google determines which verification method is offered to your account (such as video, phone, SMS, email, or postcard). Do not rely on assuming a specific verification method in advance.

---

## 3. Editable Business Description

Copy, review for accuracy, and customize if needed before pasting into Google Business Profile (750-character limit):

> MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi offers bridal, engagement, reception and party makeup services. We focus on creating beautiful looks for special occasions, with makeup enquiries and appointments available through WhatsApp. Serving Nagda, Khachrod, Ujjain, Indore and Ratlam, subject to appointment and travel availability. Contact us to discuss your event date, preferred look and service requirements.

---

## 4. Services List to Enter in GBP

Add each service under your Google Business Profile **Services** tab (leave price blank or set to enquiry-based until official rates are finalized):

1. Bridal Makeup
2. Engagement Makeup
3. Reception Makeup
4. Party Makeup
5. Haldi Makeup
6. Mehendi Makeup
7. HD Makeup
8. Airbrush Makeup
9. Hair Styling

---

## 5. Business Hours Configuration

Confirm your actual working hours before publishing:
- **Monday – Saturday:** By Appointment (e.g., 10:00 AM – 8:00 PM, or set your real availability)
- **Sunday:** By Prior Appointment / Wedding Events

*(Tip: Only list hours when you genuinely answer calls/WhatsApp or accept appointments.)*

---

## 6. Brand Assets & Business Photo Checklist

Brand assets prepared in this repository:
- **Logo:** `public/brand/my-blush-logo.svg` & `public/brand/my-blush-monogram.svg` *(export/convert to PNG/JPG if Google requires raster upload)*
- **Cover Banner:** `public/brand/my-blush-cover.svg`

Genuine photos to upload (never upload stock photos or AI images to Google Business Profile):
- [ ] Clean portrait/work photo of Vandana Raghuvanshi (professional & approachable)
- [ ] Organized makeup kit, sanitized brushes, and products used
- [ ] Real Bridal makeup looks (with bride's permission)
- [ ] Real Engagement / Reception / Party makeup looks (with client permission)
- [ ] Hair styling & floral bun close-ups (real client work)

---

## 7. Review Link Configuration

Once your Google Business Profile is verified:
1. Open your Google Business Profile dashboard and click **Ask for reviews**.
2. Copy your official Google Review short link (e.g., `https://g.page/r/.../review`).
3. Paste that URL into `src/config/business.ts` under `contact.googleReviewUrl` and `contact.googleBusinessProfileUrl`.
