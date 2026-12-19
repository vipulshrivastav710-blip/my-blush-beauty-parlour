/**
 * ============================================================================
 * MY BLUSH BEAUTY PARLOUR — CENTRAL OWNER CONFIGURATION
 * ============================================================================
 * Update this single file to customize your website's contact links,
 * Instagram handle, website URL, service prices, packages, gallery photos,
 * customer reviews, business hours, and third-party directory links.
 *
 * IMPORTANT:
 * - Never put private API keys or secrets in this file.
 * - Do not add unverified addresses, fake ratings, or fake customer reviews.
 * - Keep your Business Name, Artist Name, and Phone Number identical across
 *   all platforms (NAP Consistency).
 */

export type ServiceSlug =
  | "bridal-makeup"
  | "engagement-makeup"
  | "reception-makeup"
  | "party-makeup"
  | "haldi-makeup"
  | "mehendi-makeup"
  | "hd-makeup"
  | "airbrush-makeup"
  | "hair-styling";

export type GalleryCategory =
  | "Bridal"
  | "Engagement"
  | "Reception"
  | "Party"
  | "Traditional"
  | "HD / Airbrush";

export type CitySlug =
  | "makeup-artist-nagda"
  | "makeup-artist-khachrod"
  | "makeup-artist-ujjain"
  | "makeup-artist-indore"
  | "makeup-artist-ratlam";

export interface MakeupService {
  slug: ServiceSlug;
  title: string;
  shortTitle: string;
  category: string;
  tagline: string;
  shortDescription: string;
  fullDescription: string;
  priceLabel: string; // Update when official rates are ready; default "Contact for Pricing"
  image: string;
  imageAlt: string;
  isSamplePlaceholderImage: boolean;
  idealFor: string[];
  highlights: string[];
  whatsappPrefill: string;
  faqs: { question: string; answer: string }[];
}

export interface MakeupPackage {
  id: string;
  name: string;
  category: string;
  /** Keep as "Contact for Pricing" until official rates are finalized by the owner */
  price: string;
  description: string;
  includes: string[];
  idealFor: string;
  featured?: boolean;
  whatsappPrefill: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: GalleryCategory;
  image: string;
  alt: string;
  /**
   * Set to false ONLY when replacing with Vandana Raghuvanshi's genuine
   * client photograph (with client permission).
   */
  isSampleEditorial: boolean;
  caption: string;
}

export interface CustomerReview {
  id: string;
  clientName: string;
  city: string;
  service: string;
  quote: string;
  dateLabel?: string;
  verifiedSource?: "Google Review" | "Direct Client Feedback";
}

export interface CityLandingConfig {
  slug: CitySlug;
  cityName: string;
  stateName: string;
  regionLabel: string;
  isPrimaryBase: boolean;
  seoTitle: string;
  seoDescription: string;
  heroEyebrow: string;
  heroHeadline: string;
  heroSubheading: string;
  introParagraph: string;
  localOccasionsNote: string;
  travelAvailabilityNote: string;
  nearbyAreasLabel: string;
  recommendedServices: ServiceSlug[];
  faqs: { question: string; answer: string }[];
}

export interface ExternalPlatformProfile {
  key: string;
  name: string;
  category: string;
  url: string; // Leave empty "" until your official profile is live
  referenceUrl: string;
  description: string;
}

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://myblush.pages.dev"
).replace(/\/$/, "");

export const BUSINESS_CONFIG = {
  brandName: "MY BLUSH BEAUTY PARLOUR",
  shortBrandName: "MY BLUSH",
  subtitle: "BEAUTY PARLOUR",
  artistName: "Vandana Raghuvanshi",
  businessType: "Freelance Makeup Artist / Beauty Parlour",
  tagline: "Beauty That Feels Like You.",
  signature: "MY BLUSH BEAUTY PARLOUR — By Vandana Raghuvanshi",

  homepage: {
    headline: "Feel Beautiful. Look Unforgettable.",
    subheading:
      "Discover beautiful bridal and occasion makeup with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.",
    primaryCta: "Book Your Appointment",
    secondaryCta: "Explore Our Portfolio",
  },

  primaryLocation: {
    city: "Nagda",
    state: "Madhya Pradesh",
    country: "India",
    displayLabel: "Nagda, Madhya Pradesh, India",
    /**
     * Service-area business note: Do not publish a residential address unless
     * customers are served at a staffed commercial storefront.
     */
    serviceAreaOnly: true,
  },

  targetCities: ["Nagda", "Khachrod", "Ujjain", "Indore", "Ratlam"] as const,

  contact: {
    phoneDisplay: "+91 91793 31169",
    whatsappNumberIntl: "919179331169",
    whatsappBaseUrl: "https://wa.me/919179331169",
    /**
     * Configure your official Business Gmail here once ready (e.g. "myblushbeautyparlour@gmail.com").
     * Leave "" if not yet configured.
     */
    email: "",
    /**
     * Configure your official Instagram URL & handle once supplied (e.g. "https://instagram.com/yourhandle").
     * Do NOT invent a placeholder handle.
     */
    instagramUrl: "",
    instagramHandle: "",
    /**
     * Configure your deployed custom domain or Cloudflare Pages URL via NEXT_PUBLIC_SITE_URL
     * or directly below when live.
     */
    websiteUrl: SITE_URL,
    websiteConfigured: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
    /**
     * Configure your verified Google Business Profile & Google Review URLs once verified.
     */
    googleBusinessProfileUrl: "",
    googleReviewUrl: "",
  },

  /**
   * Editable Business Hours — Update these before publishing your Google Business Profile.
   */
  businessHours: [
    { day: "Monday – Saturday", hours: "By Appointment (Enquire via WhatsApp)" },
    { day: "Sunday", hours: "Bridal & Event Bookings by Prior Appointment" },
  ],

  /**
   * Official Google Business Profile Description Draft (Editable).
   */
  googleBusinessDescription:
    "MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi offers bridal, engagement, reception and party makeup services. We focus on creating beautiful looks for special occasions, with makeup enquiries and appointments available through WhatsApp. Serving Nagda, Khachrod, Ujjain, Indore and Ratlam, subject to appointment and travel availability. Contact us to discuss your event date, preferred look and service requirements.",

  /**
   * Optional privacy-conscious analytics ID (e.g. GA4 Measurement ID via env).
   * Leave empty for zero third-party tracking cookies.
   */
  analytics: {
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || "",
  },

  /**
   * Quick-Action WhatsApp Presets (Bridal, Party, Engagement, General).
   */
  whatsappPresets: {
    bridal:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Bridal Makeup availability, travel, and pricing.",
    party:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Party Makeup availability and pricing.",
    engagement:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Engagement Makeup availability and pricing.",
    general:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about makeup services and appointment availability.",
    /**
     * Honest, non-incentivized post-appointment Google review request template.
     */
    reviewRequestTemplate: (clientName = "[Client Name]", reviewLink = "[Your Google Review Link]") =>
      `Hello ${clientName}, thank you for choosing MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi for your special occasion. If you have a moment, we would genuinely appreciate your honest review on Google to help future clients discover our services: ${reviewLink}`,
  },
} as const;

export const SERVICES: MakeupService[] = [
  {
    slug: "bridal-makeup",
    title: "Bridal Makeup",
    shortTitle: "Bridal",
    category: "Bridal",
    tagline: "Timeless bridal radiance tailored to your features, attire, and wedding lighting.",
    shortDescription:
      "Bespoke bridal makeup crafted for long-lasting comfort, luminous skin, and timeless wedding photography.",
    fullDescription:
      "Your wedding look should feel authentically yours while looking luminous from the varmala to the vidai. At MY BLUSH BEAUTY PARLOUR, Vandana Raghuvanshi designs each bridal look around your undertone, outfit palette, jewelry, and ceremony lighting—balancing soft elegance with long-wear skin prep and precision finishing.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-bridal.jpg",
    imageAlt: "Sample editorial bridal makeup look in warm rose-gold and ivory tones",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Wedding day pheras & varmala ceremonies",
      "Daytime and evening bridal celebrations",
      "Brides seeking skin-like finish without heavy caking",
    ],
    highlights: [
      "Customized skin preparation & undertone-matched base",
      "Eye look tailored to bridal lehenga/saree & jewelry",
      "Lashes, draping assistance coordination & hair styling options",
      "Available in Nagda, Khachrod, Ujjain, Indore & Ratlam (subject to date availability)",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I want to enquire about Bridal Makeup. Please share availability and pricing details.",
    faqs: [
      {
        question: "How early should I enquire for bridal makeup?",
        answer:
          "Wedding season dates fill quickly across Nagda and nearby cities. Reaching out on WhatsApp as soon as your wedding date and venue are confirmed helps check availability early.",
      },
      {
        question: "Do you travel to wedding venues outside Nagda?",
        answer:
          "Yes, bridal bookings are accepted for Nagda, Khachrod, Ujjain, Indore, and Ratlam, subject to date and travel availability.",
      },
    ],
  },
  {
    slug: "engagement-makeup",
    title: "Engagement Makeup",
    shortTitle: "Engagement",
    category: "Engagement",
    tagline: "Soft, romantic shimmer and fresh-faced glow for your ring ceremony.",
    shortDescription:
      "Soft glam and luminous complexion work designed for engagement portraits, pastel gowns, and lehengas.",
    fullDescription:
      "Engagement celebrations call for a romantic, glowing aesthetic that feels lighter than a traditional phera look while staying camera-ready for close-up ring portraits. Vandana Raghuvanshi pairs luminous skin work with rosy-champagne eyes and softly sculpted features.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-engagement.jpg",
    imageAlt: "Sample editorial engagement makeup look with rosy champagne glow",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Sagai & ring ceremony celebrations",
      "Pastel lehengas, Indo-western outfits, and evening gowns",
      "Couple portrait sessions",
    ],
    highlights: [
      "Dewy, radiant base with soft rose-champagne dimension",
      "Coordinated hairstyling—soft waves, half-up styles, or sleek buns",
      "Flash-friendly setting for indoor & outdoor venues",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Engagement Makeup availability and pricing.",
    faqs: [
      {
        question: "Can the engagement look be customized for a pastel gown or saree?",
        answer:
          "Yes, eye tones, blush placement, and lip shades are matched to your outfit color, jewelry, and venue lighting.",
      },
    ],
  },
  {
    slug: "reception-makeup",
    title: "Reception Makeup",
    shortTitle: "Reception",
    category: "Reception",
    tagline: "Elevated evening glamour with refined definition and effortless polish.",
    shortDescription:
      "Sophisticated evening reception glam with sculpted radiance, rich eye definition, and all-night wear.",
    fullDescription:
      "Reception evenings are full of stage lights, family portraits, and celebration. Our reception makeup blends modern evening sophistication—soft smoky bronze or rose-gold eyes, sculpted glow, and comfortable long-wear lip color—so you look poised from the first greeting to the final photo.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-reception.jpg",
    imageAlt: "Sample editorial reception evening makeup look with satin rose lips",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Evening wedding receptions & cocktail nights",
      "Sarees, reception gowns, and statement jewelry",
      "Stage and flash photography lighting",
    ],
    highlights: [
      "Defined evening eyes with crease-resistant prep",
      "Balanced glow formulated for flash photography",
      "Statement or muted satin lip choices tailored to your mood",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Reception Makeup availability and pricing.",
    faqs: [
      {
        question: "Is reception makeup different from wedding day bridal makeup?",
        answer:
          "Yes, reception looks typically feature slightly sleeker modern hairstyling and elevated evening glamour suited to cocktail or stage lighting.",
      },
    ],
  },
  {
    slug: "party-makeup",
    title: "Party Makeup",
    shortTitle: "Party",
    category: "Party",
    tagline: "Effortless elegance for bridesmaids, wedding guests, and festive evenings.",
    shortDescription:
      "Natural-to-glam occasion makeup for family weddings, festive nights, anniversaries, and special gatherings.",
    fullDescription:
      "Whether you are the sister of the bride, a close family member, or attending a festive celebration, party makeup at MY BLUSH BEAUTY PARLOUR gives you a polished, breathable look tailored to your comfort level—never overdone, always camera-ready.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-party.jpg",
    imageAlt: "Sample editorial party soft glam makeup look",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Bridesmaids, sisters, mothers, and wedding guests",
      "Festive pujas, anniversaries, and family celebrations",
      "Group bookings for multiple family members",
    ],
    highlights: [
      "Choice of soft natural glam or defined festive look",
      "Lightweight, breathable complexion work",
      "Group enquiry support for family & bridesmaid bookings",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Party Makeup availability and pricing.",
    faqs: [
      {
        question: "Can I enquire for multiple family members together?",
        answer:
          "Yes! Use the booking form to mention the number of people, city, and event date so availability can be checked for your group.",
      },
    ],
  },
  {
    slug: "haldi-makeup",
    title: "Haldi Makeup",
    shortTitle: "Haldi",
    category: "Traditional",
    tagline: "Sunlit, fresh-skin radiance built for joyful morning celebrations.",
    shortDescription:
      "Fresh, dewy, sweat-resistant daytime makeup crafted for outdoor Haldi rituals and floral styling.",
    fullDescription:
      "Haldi ceremonies take place in bright morning daylight and warm outdoor settings. Our Haldi makeup focuses on fresh, breathable hydration, peach-rose warmth, and humidity-friendly setting paired with floral hair accents so you glow naturally in every candid moment.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-haldi.jpg",
    imageAlt: "Sample editorial Haldi ceremony fresh sunlit makeup look",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Morning & daytime Haldi ceremonies",
      "Floral jewelry & yellow/ivory outfits",
      "Outdoor garden & courtyard venues",
    ],
    highlights: [
      "Daylight-tested base with zero chalky cast",
      "Fresh peach and soft blush tones",
      "Floral hair styling options for mogra or baby's breath",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Haldi Makeup availability and pricing.",
    faqs: [
      {
        question: "Will the Haldi makeup hold up in warm daytime weather?",
        answer:
          "We prioritize light layering and breathable setting techniques designed for daytime comfort.",
      },
    ],
  },
  {
    slug: "mehendi-makeup",
    title: "Mehendi Makeup",
    shortTitle: "Mehendi",
    category: "Traditional",
    tagline: "Playful colour harmony and effortless comfort for hours of celebration.",
    shortDescription:
      "Vibrant, comfortable occasion makeup and braided floral hairstyling tailored for Mehendi functions.",
    fullDescription:
      "During Mehendi, you spend hours seated with henna while celebrating with music and family. We keep your makeup light, radiant, and smudge-resistant, paired with secure braided or half-tied hairstyles that stay comfortable and frame your outfit beautifully.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-mehendi.jpg",
    imageAlt: "Sample editorial Mehendi makeup and braided floral hair look",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Mehendi & sangeet daytime-to-evening functions",
      "Green, mustard, fuchsia, and pastel festive wear",
      "Braided & floral hair accents",
    ],
    highlights: [
      "Smudge-resistant eye & lip finish for long wear",
      "Soft golden-rose or subtle jewel-toned eye accents",
      "Comfortable hair styling that stays tidy while applying henna",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Mehendi Makeup availability and pricing.",
    faqs: [
      {
        question: "Can I combine Haldi and Mehendi makeup enquiries together?",
        answer:
          "Yes, mention all your pre-wedding ceremony dates in the WhatsApp booking form for a combined availability check.",
      },
    ],
  },
  {
    slug: "hd-makeup",
    title: "HD Makeup",
    shortTitle: "HD / Airbrush",
    category: "HD / Airbrush",
    tagline: "Seamless, camera-ready skin finish that looks refined in person and on lens.",
    shortDescription:
      "High-definition artistry using fine-milled, light-diffusing formulas for close-up photography and video.",
    fullDescription:
      "HD Makeup is designed to blur uneven texture softly without masking your natural skin. Using light-diffusing products and precise blending, Vandana Raghuvanshi ensures your complexion looks smooth under 4K wedding cameras as well as in natural eye-to-eye conversation.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-hd.jpg",
    imageAlt: "Sample editorial HD makeup seamless skin finish portrait",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Brides & occasion clients wanting refined camera-ready skin",
      "Close-up portraits and 4K wedding videography",
      "All skin types with tailored skincare prep",
    ],
    highlights: [
      "Natural skin-like texture with soft light diffusion",
      "Targeted color correction without heavy thickness",
      "Suitable for bridal, engagement, reception & party looks",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about HD Makeup availability and pricing.",
    faqs: [
      {
        question: "Who should choose HD Makeup?",
        answer:
          "HD Makeup works wonderfully for brides and occasion guests who want a natural, breathable, photo-ready complexion.",
      },
    ],
  },
  {
    slug: "airbrush-makeup",
    title: "Airbrush Makeup",
    shortTitle: "Airbrush",
    category: "HD / Airbrush",
    tagline: "Featherlight, evenly diffused coverage built for long celebrations.",
    shortDescription:
      "Fine-mist airbrush base application for smooth, velvety, long-lasting wear in warm conditions.",
    fullDescription:
      "Airbrush Makeup delivers an ultra-fine mist of foundation for an even, velvety, transfer-resistant finish that feels practically weightless on the skin. Ideal for long Indian wedding schedules, warm venues, and brides seeking seamless, lasting coverage.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-airbrush.jpg",
    imageAlt: "Sample editorial airbrush makeup velvety finish portrait",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Full-day bridal ceremonies & humid or warm weather venues",
      "Clients preferring a lightweight, transfer-resistant base",
      "Smooth, even-toned satin finish",
    ],
    highlights: [
      "Fine-mist application for smooth, streak-free coverage",
      "Lightweight feel even across multi-hour rituals",
      "Hygienic application with tailored skin preparation",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Airbrush Makeup availability and pricing.",
    faqs: [
      {
        question: "Should I pick HD or Airbrush makeup?",
        answer:
          "Both offer beautiful camera-ready finishes. During your WhatsApp consultation, share your skin type, venue conditions, and preferences so Vandana can recommend the best option.",
      },
    ],
  },
  {
    slug: "hair-styling",
    title: "Hair Styling",
    shortTitle: "Hair Styling",
    category: "Hair Styling",
    tagline: "Romantic buns, floral braids, and soft waves crafted to frame your face.",
    shortDescription:
      "Custom bridal and occasion hairstyling—classic floral buns, textured braids, sleek styles, and soft curls.",
    fullDescription:
      "A thoughtful hairstyle completes every look. From classic bridal buns adorned with fresh mogra or baby's breath to romantic Hollywood waves, messy floral braids for Mehendi, and neat dupatta-setting support, our hair styling complements your outfit neckline and jewelry.",
    priceLabel: "Contact for Pricing",
    image: "/images/service-hair.jpg",
    imageAlt: "Sample editorial bridal low bun hairstyling with white baby's breath flowers",
    isSamplePlaceholderImage: true,
    idealFor: [
      "Bridal buns & floral hair arrangements",
      "Mehendi braids & engagement waves",
      "Reception sleek updos & party blowouts",
    ],
    highlights: [
      "Secure pinning built for dupatta weight & dancing",
      "Fresh flower, maang tikka, and passaa placement support",
      "Available alongside makeup or as a standalone enquiry",
    ],
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Hair Styling availability and pricing.",
    faqs: [
      {
        question: "Do I need to bring my own hair extensions or fresh flowers?",
        answer:
          "Please discuss floral preferences and hair accessory needs when booking on WhatsApp so requirements can be planned clearly in advance.",
      },
    ],
  },
];

/**
 * Editable Package Configuration — Update prices and inclusions here at any time.
 */
export const PACKAGES: MakeupPackage[] = [
  {
    id: "bridal-signature",
    name: "Signature Bridal Makeup Package",
    category: "Bridal",
    price: "Contact for Pricing",
    description:
      "Complete wedding-day bridal artistry tailored to your ceremony lighting, outfit, and personal comfort.",
    includes: [
      "Pre-makeup skin hydration & prep",
      "Customized Bridal Makeup (HD or Airbrush consultation)",
      "Bridal hair styling & floral/ornament placement",
      "False eyelashes & finishing touch-up",
      "Dupatta & veil setting coordination",
    ],
    idealFor: "Wedding Day Pheras & Varmala",
    featured: true,
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like pricing and availability details for the Signature Bridal Makeup Package.",
  },
  {
    id: "pre-wedding-duo",
    name: "Engagement & Reception Look",
    category: "Pre-Wedding / Reception",
    price: "Contact for Pricing",
    description:
      "Refined, photo-ready glamour tailored for ring ceremonies, sangeet nights, and evening wedding receptions.",
    includes: [
      "Tailored skin prep & long-wear base",
      "Soft glam or evening sculpted eye look",
      "Coordinated occasion hairstyling",
      "Lashes & jewelry setting assistance",
    ],
    idealFor: "Engagement, Sangeet & Reception",
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), please share availability and pricing for Engagement / Reception Makeup.",
  },
  {
    id: "haldi-mehendi-glow",
    name: "Haldi & Mehendi Fresh Glow",
    category: "Pre-Wedding Rituals",
    price: "Contact for Pricing",
    description:
      "Daylight-friendly, breathable makeup with floral or braided hairstyling for daytime wedding rituals.",
    includes: [
      "Dewy, lightweight daytime base",
      "Soft peach, rose, or golden eye accents",
      "Braided or half-up floral hairstyling",
      "Humidity-conscious setting",
    ],
    idealFor: "Haldi & Mehendi Ceremonies",
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I would like to enquire about Haldi / Mehendi Makeup packages.",
  },
  {
    id: "party-family-group",
    name: "Party & Family Group Makeup",
    category: "Party & Group",
    price: "Contact for Pricing",
    description:
      "Coordinated makeup and hairstyling for bridesmaids, sisters, mothers, and wedding guests.",
    includes: [
      "Customized natural or glam party makeup",
      "Occasion hairstyling (curls, waves, or bun)",
      "Coordinated scheduling for multiple family members",
      "Travel options across Nagda, Khachrod, Ujjain, Indore & Ratlam",
    ],
    idealFor: "Bridesmaids, Family Members & Guests",
    whatsappPrefill:
      "Hello Vandana ji (MY BLUSH BEAUTY PARLOUR), I want to enquire about Party / Family Group Makeup.",
  },
];

/**
 * Portfolio Gallery Items
 * NOTE: Currently populated with clearly labeled sample editorial imagery.
 * Replace `image` paths and set `isSampleEditorial: false` as genuine client
 * photos (with client permission) are added.
 */
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-bridal-1",
    title: "Classic Rose-Gold Bridal Elegance",
    category: "Bridal",
    image: "/images/service-bridal.jpg",
    alt: "Sample editorial bridal look featuring rose-gold eyes and luminous skin",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-bridal-2",
    title: "Luminous Ivory & Blush Bridal Look",
    category: "Bridal",
    image: "/images/hero-bridal.jpg",
    alt: "Sample editorial bridal look in warm ivory and blush tones",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-engagement-1",
    title: "Soft Champagne Engagement Glow",
    category: "Engagement",
    image: "/images/service-engagement.jpg",
    alt: "Sample editorial engagement makeup look with pastel blush styling",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-reception-1",
    title: "Candlelit Evening Reception Glam",
    category: "Reception",
    image: "/images/service-reception.jpg",
    alt: "Sample editorial reception evening makeup with sculpted glow",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-party-1",
    title: "Effortless Soft Glam Party Finish",
    category: "Party",
    image: "/images/service-party.jpg",
    alt: "Sample editorial party makeup look with soft liner and rosy cheeks",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-traditional-1",
    title: "Sunlit Haldi Fresh Radiance",
    category: "Traditional",
    image: "/images/service-haldi.jpg",
    alt: "Sample editorial Haldi ceremony makeup look with floral jewelry",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-traditional-2",
    title: "Mehendi Floral Braid & Golden Glow",
    category: "Traditional",
    image: "/images/service-mehendi.jpg",
    alt: "Sample editorial Mehendi look with braided hairstyle",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-hd-1",
    title: "Seamless Macro HD Skin Finish",
    category: "HD / Airbrush",
    image: "/images/service-hd.jpg",
    alt: "Sample editorial HD makeup close-up finish",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-airbrush-1",
    title: "Velvety Long-Wear Airbrush Finish",
    category: "HD / Airbrush",
    image: "/images/service-airbrush.jpg",
    alt: "Sample editorial airbrush makeup finish",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
  {
    id: "gal-hair-1",
    title: "Textured Bridal Bun & Baby's Breath",
    category: "Bridal",
    image: "/images/service-hair.jpg",
    alt: "Sample editorial bridal low bun hairstyling with white flowers",
    isSampleEditorial: true,
    caption: "Sample Editorial Showcase — Replace with Vandana's real client portfolio",
  },
];

/**
 * Genuine Customer Reviews
 * IMPORTANT: Leave empty [] until real client reviews (with permission or from
 * your verified Google Business Profile) are added. Never invent reviews or ratings.
 */
export const CUSTOMER_REVIEWS: CustomerReview[] = [];

/**
 * Five Target City Local SEO Landing Pages
 */
export const CITY_LANDING_PAGES: CityLandingConfig[] = [
  {
    slug: "makeup-artist-nagda",
    cityName: "Nagda",
    stateName: "Madhya Pradesh",
    regionLabel: "Primary Service Base",
    isPrimaryBase: true,
    seoTitle: "Makeup Artist in Nagda | Bridal & Party Makeup — MY BLUSH BEAUTY PARLOUR",
    seoDescription:
      "Looking for a bridal or party makeup artist in Nagda, MP? Enquire on WhatsApp with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR for bridal, engagement, HD & airbrush makeup.",
    heroEyebrow: "Nagda, Madhya Pradesh",
    heroHeadline: "Bridal & Occasion Makeup Artist in Nagda",
    heroSubheading:
      "Thoughtfully tailored bridal, engagement, reception, and party makeup in Nagda by Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR.",
    introParagraph:
      "Based in Nagda, Madhya Pradesh, MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi brings refined, skin-friendly bridal and occasion artistry close to home. Whether you are preparing for your wedding pheras, sagai, haldi, mehendi, or a family celebration in Nagda, every look is crafted to feel comfortable, authentic, and timeless in photographs.",
    localOccasionsNote:
      "From intimate home ceremonies and temple weddings to evening garden receptions across Nagda Junction and surrounding neighborhoods, bookings are scheduled with dedicated time for skin prep, hair styling, and dupatta setting.",
    travelAvailabilityNote:
      "Appointments in Nagda are available subject to date availability. Venue visits within Nagda and nearby locations can be coordinated directly via WhatsApp.",
    nearbyAreasLabel: "Nagda & surrounding Malwa region",
    recommendedServices: [
      "bridal-makeup",
      "engagement-makeup",
      "haldi-makeup",
      "party-makeup",
      "hd-makeup",
      "hair-styling",
    ],
    faqs: [
      {
        question: "How do I check bridal makeup availability in Nagda?",
        answer:
          "Send your wedding date, ceremony timing, and venue details via our WhatsApp enquiry form (+91 91793 31169) to check availability and receive customized pricing.",
      },
      {
        question: "Do you offer party and bridesmaid makeup in Nagda?",
        answer:
          "Yes, both individual party looks and group enquiries for bridesmaids and family members in Nagda are welcome, subject to schedule availability.",
      },
    ],
  },
  {
    slug: "makeup-artist-khachrod",
    cityName: "Khachrod",
    stateName: "Madhya Pradesh",
    regionLabel: "Neighboring Service City",
    isPrimaryBase: false,
    seoTitle: "Makeup Artist in Khachrod | Bridal & Occasion Makeup — MY BLUSH BEAUTY PARLOUR",
    seoDescription:
      "Book bridal, engagement, haldi, and party makeup in Khachrod, MP with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR. Direct WhatsApp enquiries available.",
    heroEyebrow: "Khachrod, Madhya Pradesh",
    heroHeadline: "Bridal & Party Makeup Services in Khachrod",
    heroSubheading:
      "Seamless travel from nearby Nagda to Khachrod for bridal, pre-wedding, and family occasion makeup by Vandana Raghuvanshi.",
    introParagraph:
      "Located just a short distance from our Nagda base, Khachrod is one of our most closely connected service areas. Brides and families in Khachrod can connect with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR for calm, well-paced wedding day and ceremony makeup without having to travel far for quality artistry.",
    localOccasionsNote:
      "We cater to weddings, sagai celebrations, haldi-mehendi functions, and festive family events in Khachrod with custom skin-matched HD, Airbrush, and soft glam finishes.",
    travelAvailabilityNote:
      "Travel from Nagda to Khachrod is available for bridal, engagement, reception, and group party appointments, subject to date availability and travel coordination.",
    nearbyAreasLabel: "Khachrod & Nagda–Khachrod corridor",
    recommendedServices: [
      "bridal-makeup",
      "engagement-makeup",
      "mehendi-makeup",
      "party-makeup",
      "airbrush-makeup",
      "hair-styling",
    ],
    faqs: [
      {
        question: "Does Vandana travel to Khachrod for bridal makeup?",
        answer:
          "Yes, Khachrod is conveniently close to Nagda, and on-location bridal and occasion bookings are available subject to date availability and travel confirmation.",
      },
      {
        question: "Are group bookings for family members available in Khachrod?",
        answer:
          "Yes, please mention the number of people and ceremony timings in your WhatsApp enquiry so schedule feasibility can be confirmed.",
      },
    ],
  },
  {
    slug: "makeup-artist-ujjain",
    cityName: "Ujjain",
    stateName: "Madhya Pradesh",
    regionLabel: "Malwa Wedding Destination",
    isPrimaryBase: false,
    seoTitle: "Bridal Makeup Artist in Ujjain | Wedding & Reception — MY BLUSH BEAUTY PARLOUR",
    seoDescription:
      "Searching for a bridal makeup artist in Ujjain? Connect with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR for HD, Airbrush, engagement, and reception makeup in Ujjain.",
    heroEyebrow: "Ujjain, Madhya Pradesh",
    heroHeadline: "Bridal & Wedding Makeup Artist in Ujjain",
    heroSubheading:
      "Elevated bridal, engagement, reception, and occasion artistry available for Ujjain weddings and celebrations.",
    introParagraph:
      "Ujjain hosts timeless traditional weddings, hotel ceremonies, and grand family receptions throughout the year. MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi offers Ujjain brides and occasion clients customized HD and Airbrush makeup designed to look serene in morning rituals and luminous under evening reception lights.",
    localOccasionsNote:
      "Whether your ceremony is at a traditional dharamshala, heritage venue, or modern banquet hall in Ujjain, every look is crafted for long-lasting wear, neat dupatta setting, and natural skin radiance.",
    travelAvailabilityNote:
      "Outstation travel from Nagda to Ujjain is available for bridal, reception, engagement, and group bookings, subject to appointment availability and travel terms discussed on WhatsApp.",
    nearbyAreasLabel: "Ujjain city & wedding venues",
    recommendedServices: [
      "bridal-makeup",
      "reception-makeup",
      "engagement-makeup",
      "hd-makeup",
      "airbrush-makeup",
      "hair-styling",
    ],
    faqs: [
      {
        question: "Can I book MY BLUSH BEAUTY PARLOUR for a wedding venue in Ujjain?",
        answer:
          "Yes, Ujjain is part of our active service area. Share your venue name, date, and look preference on WhatsApp to discuss travel and availability.",
      },
      {
        question: "Which makeup finish works best for Ujjain summer or evening weddings?",
        answer:
          "Both HD and Airbrush options can be tailored for warm daytime rituals or evening receptions depending on your skin type and ceremony schedule.",
      },
    ],
  },
  {
    slug: "makeup-artist-indore",
    cityName: "Indore",
    stateName: "Madhya Pradesh",
    regionLabel: "Destination & Venue Bookings",
    isPrimaryBase: false,
    seoTitle: "Freelance Makeup Artist in Indore | Bridal & Party — MY BLUSH BEAUTY PARLOUR",
    seoDescription:
      "Enquire with Vandana Raghuvanshi, freelance makeup artist serving Indore for bridal, engagement, reception, HD & airbrush makeup. Direct WhatsApp booking.",
    heroEyebrow: "Indore, Madhya Pradesh",
    heroHeadline: "Freelance Bridal & Occasion Makeup Artist in Indore",
    heroSubheading:
      "Personalized bridal, cocktail reception, and family occasion makeup available in Indore by prior appointment.",
    introParagraph:
      "For brides and wedding guests celebrating in Indore, MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi provides thoughtful, luxury-editorial makeup artistry tailored to modern banquet, hotel, and resort weddings. We focus on clean skin prep, balanced sculpting, and refined eye work that photographs effortlessly.",
    localOccasionsNote:
      "Ideal for Indore bridal ceremonies, engagement evenings, sangeet nights, and outstation family weddings where you want a calm, dedicated makeup artist focused on your personal style.",
    travelAvailabilityNote:
      "Indore bookings are accepted as outstation venue appointments from Nagda, subject to schedule availability, advance booking, and travel arrangements.",
    nearbyAreasLabel: "Indore hotels, resorts & banquet venues",
    recommendedServices: [
      "bridal-makeup",
      "reception-makeup",
      "engagement-makeup",
      "airbrush-makeup",
      "party-makeup",
      "hair-styling",
    ],
    faqs: [
      {
        question: "How do outstation bookings in Indore work?",
        answer:
          "Simply share your Indore event date, venue, required time of readiness, and number of looks on WhatsApp. Vandana will confirm availability, pricing, and travel details.",
      },
      {
        question: "Do you handle multi-event bridal bookings in Indore?",
        answer:
          "Yes, enquiries covering Haldi, Mehendi, Engagement, Wedding, and Reception looks in Indore can be discussed together.",
      },
    ],
  },
  {
    slug: "makeup-artist-ratlam",
    cityName: "Ratlam",
    stateName: "Madhya Pradesh",
    regionLabel: "Regional Service City",
    isPrimaryBase: false,
    seoTitle: "Makeup Artist in Ratlam | Bridal & Party Makeup — MY BLUSH BEAUTY PARLOUR",
    seoDescription:
      "Looking for bridal or party makeup in Ratlam, MP? Connect on WhatsApp with Vandana Raghuvanshi at MY BLUSH BEAUTY PARLOUR for tailored wedding and festive looks.",
    heroEyebrow: "Ratlam, Madhya Pradesh",
    heroHeadline: "Bridal & Party Makeup Artist in Ratlam",
    heroSubheading:
      "Refined bridal, haldi, engagement, and party makeup services extending to Ratlam by prior WhatsApp booking.",
    introParagraph:
      "Connected closely with Nagda along the Malwa rail and road route, Ratlam is a key city we proudly serve. MY BLUSH BEAUTY PARLOUR by Vandana Raghuvanshi brings polished, comfortable bridal and party artistry to weddings, engagements, and festive occasions across Ratlam.",
    localOccasionsNote:
      "Whether you prefer a classic traditional Indian bride aesthetic or modern soft-glam party makeup, every look is thoughtfully balanced for Ratlam's daytime and evening celebrations.",
    travelAvailabilityNote:
      "Bookings in Ratlam are available subject to date availability and travel coordination from Nagda. Reach out early during peak wedding dates.",
    nearbyAreasLabel: "Ratlam city & nearby wedding venues",
    recommendedServices: [
      "bridal-makeup",
      "party-makeup",
      "haldi-makeup",
      "mehendi-makeup",
      "hd-makeup",
      "hair-styling",
    ],
    faqs: [
      {
        question: "Can I book party or bridal makeup at my venue in Ratlam?",
        answer:
          "Yes, on-venue appointments in Ratlam are available subject to date availability and travel confirmation via WhatsApp.",
      },
      {
        question: "How can I check pricing for Ratlam bookings?",
        answer:
          "Because pricing depends on the selected service, number of looks, and travel requirements, please send a quick WhatsApp message with your date and event details.",
      },
    ],
  },
];

/**
 * Central Social & Third-Party Business Profiles (Configurable).
 * Leave `url` empty "" until the owner creates & verifies each profile.
 * Never claim automatic syncing or unverified API connections.
 */
export const EXTERNAL_PLATFORMS: ExternalPlatformProfile[] = [
  {
    key: "google-business",
    name: "Google Business Profile",
    category: "Local Search & Maps",
    url: BUSINESS_CONFIG.contact.googleBusinessProfileUrl,
    referenceUrl: "https://www.google.com/business/",
    description:
      "Primary local search profile for service-area visibility and genuine Google reviews.",
  },
  {
    key: "instagram",
    name: "Instagram Business",
    category: "Visual Portfolio",
    url: BUSINESS_CONFIG.contact.instagramUrl,
    referenceUrl: "https://business.instagram.com/",
    description: "Official lookbook reels, bridal highlights, and bio WhatsApp link.",
  },
  {
    key: "justdial",
    name: "Justdial",
    category: "Local Directory",
    url: "",
    referenceUrl: "https://www.justdial.com/",
    description: "Indian local business directory listing under Makeup Artist.",
  },
  {
    key: "wedmegood",
    name: "WedMeGood",
    category: "Wedding Portal",
    url: "",
    referenceUrl: "https://www.wedmegood.com/",
    description: "Bridal makeup artist vendor showcase and portfolio.",
  },
  {
    key: "weddingbazaar",
    name: "WeddingBazaar",
    category: "Wedding Portal",
    url: "",
    referenceUrl: "https://www.weddingbazaar.com/",
    description: "Wedding vendor directory profile with service cities and portfolio.",
  },
  {
    key: "weddingwire",
    name: "WeddingWire India",
    category: "Wedding Portal",
    url: "",
    referenceUrl: "https://www.weddingwire.in/",
    description: "Bridal vendor profile and verified couple reviews.",
  },
  {
    key: "sulekha",
    name: "Sulekha",
    category: "Local Services",
    url: "",
    referenceUrl: "https://www.sulekha.com/",
    description: "Local service listing (verify current free features before any upgrade).",
  },
];

export function getServiceBySlug(slug: string): MakeupService | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function getCityBySlug(slug: string): CityLandingConfig | undefined {
  return CITY_LANDING_PAGES.find((c) => c.slug === slug);
}
