# Social Media & Third-Party Vendor Onboarding Guide

> **Important Notice:** All platforms below are independent third-party services. Building this website does **not** automatically publish, verify, or sync profiles on these platforms, nor does it scrape or use unofficial APIs. Setup must be completed manually by the owner.

---

## A. Instagram Business Setup

1. Create or switch your account to a **Professional / Business Account** (Category: Makeup Artist).
2. **Suggested Bio Structure:**
   - Line 1: `MY BLUSH BEAUTY PARLOUR | By Vandana Raghuvanshi`
   - Line 2: `Bridal • Engagement • Reception • Party • HD & Airbrush`
   - Line 3: `Nagda | Khachrod | Ujjain | Indore | Ratlam`
   - Line 4: `WhatsApp Bookings: +91 91793 31169`
3. **Bio Links:**
   - Add your live deployed website URL.
   - Add your WhatsApp direct booking link: `https://wa.me/919179331169`
   - Optionally add your verified Google Review link once active.
4. **Content Guidelines:**
   - Post **only genuine work photographs/reels** of Vandana Raghuvanshi's clients (with permission).
   - Once your handle is active, paste your profile URL and handle into `src/config/business.ts` (`contact.instagramUrl` and `contact.instagramHandle`).

---

## B. WhatsApp Business Setup

1. Install the free **WhatsApp Business** app using `+91 91793 31169`.
2. **Business Profile:**
   - Name: `MY BLUSH BEAUTY PARLOUR`
   - Category: `Beauty, Cosmetic & Personal Care` (or closest available)
   - Description: `"Beauty That Feels Like You. Bridal, Engagement, Reception & Party Makeup by Vandana Raghuvanshi. Serving Nagda, Khachrod, Ujjain, Indore & Ratlam."`
   - Website: Your deployed website URL
3. **Suggested Automated Greeting Message:**
   > "Thank you for contacting MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi! Please share your Event Date, City, Venue, and the Service you are looking for (Bridal / Engagement / Reception / Party), and we will get back to you regarding availability and pricing."
4. **Service Catalogue (Optional Free Feature):**
   - Add services (Bridal, Engagement, Reception, Party, Haldi, Mehendi, HD, Airbrush, Hair Styling) with `"Contact for Pricing"` or starting notes once confirmed.
5. **Quick Replies:** Save reusable replies for availability checks, travel enquiries, and post-appointment review requests.

---

## C. Justdial Listing Checklist
Reference: https://www.justdial.com/

- [ ] Register using `+91 91793 31169` under **Free Listing**.
- [ ] Business Name: `MY BLUSH BEAUTY PARLOUR`
- [ ] Category: `Makeup Artists` / `Bridal Makeup Artists`
- [ ] Service Area / City: `Nagda` (verify how Justdial handles service-area vs storefront addresses before submitting)
- [ ] Add genuine portfolio photos, business hours, and your deployed website link where supported.
- [ ] Verify free features first; evaluate carefully before considering any paid Justdial plan.

---

## D. WedMeGood Vendor Profile Checklist
Reference: https://www.wedmegood.com/

- [ ] Apply for a Makeup Artist vendor profile.
- [ ] Brand Name: `MY BLUSH BEAUTY PARLOUR — By Vandana Raghuvanshi`
- [ ] Upload high-resolution **real** bridal & engagement portfolio photos.
- [ ] Configure service locations (`Nagda` primary base; specify travel availability to Khachrod, Ujjain, Indore, and Ratlam).
- [ ] State travel/accommodation policy clearly once finalized by the owner.
- [ ] Add accurate phone (`+91 91793 31169`) and deployed website link where permitted.
- [ ] Review WedMeGood's current free vs. paid listing terms before subscribing to any paid package.

---

## E. WeddingBazaar & WeddingWire India Onboarding

### WeddingBazaar
- Create a Makeup Artist vendor profile with `MY BLUSH BEAUTY PARLOUR`.
- Use consistent contact phone (`+91 91793 31169`) and business description.
- Upload genuine bridal, haldi, mehendi, and reception work photos.
- Review free listing capabilities vs. paid lead plans before spending anything.

### WeddingWire India
- Register under Bridal Makeup Artists.
- Add your consistent bio, service list, travel policy across Malwa cities, and genuine portfolio images.
- Invite real married clients to leave honest reviews on your profile after weddings.

---

## F. Sulekha Checklist
Reference: https://www.sulekha.com/

- [ ] Search for existing business or create a new listing for `MY BLUSH BEAUTY PARLOUR`.
- [ ] Select Makeup Artist / Bridal Makeup categories.
- [ ] Enter `+91 91793 31169` and service cities accurately.
- [ ] **Important:** Verify what features are included in Sulekha's **free** listing tier right now before agreeing to any paid credit or lead package.

---

## G. Urban Company & YesMadam Partner Guidance

Before applying to **Urban Company** or **YesMadam**:
1. **Check City Availability First:** Do not assume either platform currently accepts new freelance makeup partners in Nagda, Khachrod, Ujjain, Indore, or Ratlam. Metro cities (like Indore) and smaller towns (like Nagda/Khachrod) often have very different onboarding rules.
2. **Check Category & Eligibility:** Review current qualification, kit, hygiene, and assessment requirements directly on their official partner portals.
3. **Check Commission, Kit Fees & Terms:** Carefully inspect commission percentages, onboarding/kit costs, cancellation rules, and payout timelines before committing—never assume zero fees.

---

## H. InstaVendor Optional Evaluation Checklist
Reference: https://instavendor.in/

Before signing up for InstaVendor or any aggregator tool:
- [ ] Read the platform's **current official pricing & terms** page directly.
- [ ] **Do not assume** automatic Google review syncing, Instagram syncing, zero commission, or guaranteed free leads unless explicitly verified in their current documentation.
- [ ] Confirm data ownership, cancellation terms, and whether free tiers cover your actual needs.

---

Once any third-party profile URL is live and verified, add its URL in `src/config/business.ts` under `EXTERNAL_PLATFORMS` so it automatically appears as an active link on your website.
