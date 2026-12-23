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

/** Award badges, shown exactly as supplied by the owner. */
export const BADGES = [
  { name: "Tripadvisor", src: "/brand/badges/tripadvisor.png", width: 86, height: 86 },
  { name: "Insignia de diseño web", src: "/brand/badges/award-pencil.png", width: 86, height: 86 },
] as const;

/**
 * Extra payment marks for the "verified bank apps" trust block (owner,
 * 2026-12-18). Bizum, Stripe and Apple Pay logos from Wikimedia Commons.
 */
export const TRUST_PAYMENT_LOGOS = [
  {
    name: "Bizum",
    src: "/brand/payments/bizum.svg",
    width: 122,
    height: 36,
    className: "h-4 w-auto",
  },
  {
    name: "Stripe",
    src: "/brand/payments/stripe.svg",
    width: 360,
    height: 150,
    className: "h-5 w-auto",
  },
  {
    name: "Apple Pay",
    src: "/brand/payments/apple-pay.svg",
    width: 512,
    height: 210,
    className: "h-5 w-auto",
  },
] as const;
