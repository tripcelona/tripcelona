/** Card logos and award badges, shown exactly as supplied by the owner. */
export const PAYMENT_METHODS = [
  { name: "Visa", src: "/brand/payments/visa.png" },
  { name: "Mastercard", src: "/brand/payments/mastercard.png" },
  { name: "American Express", src: "/brand/payments/amex.png" },
  { name: "UnionPay", src: "/brand/payments/unionpay.png" },
  { name: "Diners Club", src: "/brand/payments/diners.png" },
  { name: "Discover", src: "/brand/payments/discover.png" },
] as const;

/** PayPal mark for the payment method choice (only shown when PayPal is configured). */
export const PAYPAL_LOGO = "/brand/payments/paypal.png";
export const BIZUM_LOGO = "/brand/payments/bizum.svg";

/** Award badges, shown exactly as supplied by the owner. Tripadvisor removed (owner, 2026-12-23: no award name/year/link). */
export const BADGES = [
  { name: "Insignia de diseño web", src: "/brand/badges/award-pencil.png", width: 86, height: 86 },
] as const;

/**
 * Extra payment marks for the "verified bank apps" trust block (owner,
 * 2026-12-18). Stripe logo from Wikimedia Commons. Bizum and Apple Pay hidden
 * (owner, 2026-12-23: only logos of methods that really work at checkout);
 * their SVGs stay in public/brand/payments for when they go live.
 */
export const TRUST_PAYMENT_LOGOS = [
  {
    name: "Stripe",
    src: "/brand/payments/stripe.svg",
    width: 360,
    height: 150,
    className: "h-5 w-auto",
  },
] as const;

/**
 * Our Google Business Profile (opens the place page with its reviews, not a
 * search). Same id as the review link in Ajustes, without "/review".
 */
export const GOOGLE_PROFILE_URL = "https://g.page/r/CVqDM0plqVneEBM";
