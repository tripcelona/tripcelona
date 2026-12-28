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
export const STRIPE_LOGO = "/brand/payments/stripe.svg";
/** Apple Pay runs inside Stripe Checkout (on in Stripe since 2026-12-27, domains registered). */
export const APPLE_PAY_LOGO = "/brand/payments/apple-pay.svg";

/** Award badges, shown exactly as supplied by the owner. Tripadvisor removed (owner, 2026-12-23: no award name/year/link). */
export const BADGES = [
  { name: "Insignia de diseño web", src: "/brand/badges/award-pencil.png", width: 86, height: 86 },
] as const;

/**
 * Extra payment marks for the "verified bank apps" trust block (owner,
 * 2026-12-18). Bizum and Stripe logos from Wikimedia Commons. Only methods
 * that really work at checkout (owner, 2026-12-23): Bizum is live since
 * 2026-12-23 through Redsys; Apple Pay is live inside Stripe Checkout
 * since 2026-12-27.
 */
export const TRUST_PAYMENT_LOGOS = [
  {
    name: "Bizum",
    src: BIZUM_LOGO,
    width: 122,
    height: 36,
    className: "h-4 w-auto",
  },
  {
    name: "Stripe",
    src: STRIPE_LOGO,
    width: 360,
    height: 150,
    className: "h-5 w-auto",
  },
  {
    name: "Apple Pay",
    src: APPLE_PAY_LOGO,
    width: 512,
    height: 210,
    className: "h-5 w-auto",
  },
] as const;

/**
 * Our Google Business Profile (opens the place page with its reviews, not a
 * search). Same id as the review link in Ajustes, without "/review".
 */
export const GOOGLE_PROFILE_URL = "https://g.page/r/CVqDM0plqVneEBM";
