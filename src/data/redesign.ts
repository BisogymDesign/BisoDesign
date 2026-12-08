import type { PricingPackage } from "@/types/content";

/** Redesign packages. Prices match the rest of the site (redesign guide £395, Ignite £1,095, Nova £2,095). */
export const redesignPackages: PricingPackage[] = [
  {
    id: "rd-refresh",
    name: "Refresh",
    price: "£395",
    priceNote: "from",
    tagline: "For small sites that need a modern look, real speed and a clear path to contact you.",
    features: [
      "Up to 5 pages redesigned & rebuilt in clean code",
      "Your existing content moved across and tidied up",
      "Mobile-first design with click-to-call & WhatsApp",
      "301 redirects + SEO basics so rankings are kept",
      "Before/after speed comparison",
      "Around 2 weeks",
    ],
    highlighted: false,
  },
  {
    id: "rd-grow",
    name: "Grow",
    price: "£1,095",
    priceNote: "from",
    tagline: "For businesses ready to turn their website into a steady source of enquiries.",
    features: [
      "Up to 10 pages, fully redesigned",
      "Copy rewritten to win enquiries",
      "Enquiries sent straight to your WhatsApp or email",
      "Online booking or quote request form",
      "Reviews section + local SEO pages",
      "3–4 weeks",
    ],
    highlighted: true,
  },
  {
    id: "rd-transform",
    name: "Transform",
    price: "£2,095",
    priceNote: "from",
    tagline: "For moving up to an online shop, a platform or custom features.",
    features: [
      "Fully custom design + interactive elements",
      "E-commerce, payments or a custom admin panel",
      "Custom automations (CRM, invoices, follow-ups)",
      "Full SEO migration for larger sites",
      "Priority support during the build",
      "5–8 weeks",
    ],
    highlighted: false,
  },
];
