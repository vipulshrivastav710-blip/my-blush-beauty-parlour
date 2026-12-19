# Free Deployment & Owner Maintenance Guide

---

## 1. Free Deployment on GitHub + Vercel

This project uses Next.js, TypeScript, and Tailwind CSS with **zero paid backends, zero databases, and zero paid subscriptions**.

> **Note:** Vercel's Hobby (free) tier is subject to Vercel's current usage limits and non-commercial/personal or applicable terms—review Vercel's current plan terms before launching.

### Step-by-Step Deployment

1. **Push Code to GitHub (Free)**
   - Create a free account at https://github.com and create a new repository (e.g., `my-blush-beauty-parlour`).
   - Push this project folder to GitHub:
     ```bash
     git init
     git add .
     git commit -m "Initial MY BLUSH BEAUTY PARLOUR website"
     git branch -M main
     git remote add origin https://github.com/<your-username>/my-blush-beauty-parlour.git
     git push -u origin main
     ```

2. **Deploy on Vercel (Free)**
   - Sign in at https://vercel.com using your GitHub account.
   - Click **Add New → Project** and import your `my-blush-beauty-parlour` repository.
   - Framework Preset will auto-detect **Next.js**.
   - Under **Environment Variables**, optionally add:
     - `NEXT_PUBLIC_SITE_URL` = your live URL (e.g., `https://myblush.pages.dev`)
   - Click **Deploy**.
   - After the first deploy finishes, copy your live URL into `NEXT_PUBLIC_SITE_URL` and redeploy once so canonical URLs, `sitemap.xml`, and `robots.txt` point to your exact domain.

---

## 2. Connecting a Custom Domain & Free SSL

Once you purchase a domain (e.g., `myblushbeautyparlour.in` or `.com`):

1. Open your project in the **Vercel Dashboard → Settings → Domains**.
2. Enter your custom domain and click **Add**.
3. Copy the DNS records shown by Vercel (`A` record for apex `@` and `CNAME` record for `www`) into your domain registrar's DNS settings.
4. Vercel automatically provisions and renews **free SSL (HTTPS)** once DNS propagates.
5. Update `NEXT_PUBLIC_SITE_URL` in Vercel Environment Variables to `https://your-custom-domain.com` and redeploy so `sitemap.xml`, `robots.txt`, and canonical tags match your custom domain.

---

## 3. Owner Guide: How to Update Photos, Prices & Links

Almost everything on the website is controlled from **one file**:
`src/config/business.ts`

### A. Updating Your Instagram, Gmail & Google Review Links
Open `src/config/business.ts` and find `BUSINESS_CONFIG.contact`:
- Set `instagramUrl: "https://www.instagram.com/yourhandle/"`
- Set `instagramHandle: "@yourhandle"`
- Set `email: "yourbusiness@gmail.com"`
- Set `googleBusinessProfileUrl: "https://g.page/..."`
- Set `googleReviewUrl: "https://g.page/r/.../review"`

### B. Updating Service Prices & Packages
1. In `src/config/business.ts`, find `SERVICES`. Change `priceLabel: "Contact for Pricing"` to your actual rate (e.g. `"Starting from ₹..."`) whenever ready.
2. In `PACKAGES`, update each package's `price` field and `includes` list.

### C. Replacing Sample Images With Genuine Client Photos
1. Save your real client makeup photos (JPEG or WebP, optimized under ~500 KB) inside `public/images/` (for example `public/images/client-bridal-1.jpg`).
2. In `src/config/business.ts`:
   - Update `SERVICES` (`image`, `imageAlt`, and set `isSamplePlaceholderImage: false`).
   - Update `GALLERY_ITEMS` (`image`, `alt`, `title`, `caption`, and set `isSampleEditorial: false`).
3. Commit and push to GitHub—Vercel automatically rebuilds and updates your live website!

### D. Adding Genuine Client Reviews
1. In `src/config/business.ts`, find `CUSTOMER_REVIEWS`.
2. Add real client reviews (with permission) as objects:
   ```ts
   {
     id: "rev-1",
     clientName: "Priya Verma",
     city: "Nagda",
     service: "Bridal Makeup",
     quote: "Your genuine client quote here...",
     verifiedSource: "Google Review",
   }
   ```
3. Never add fabricated reviews or unverified star ratings.
