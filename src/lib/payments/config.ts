import { localizePath, type Locale } from "@/lib/i18n/config";
import "server-only";
import { siteUrl } from "@/lib/seo/site-url";
import { PAYCOMET_BASE_URL, type PaycometCredentials } from "./paycomet";
import { STRIPE_BASE_URL, type StripeCredentials } from "./stripe";
import { PAYPAL_URLS, type PaypalCredentials } from "./paypal";
import { paymentEnv, type PaymentEnv } from "./secrets";
import { transferConfig } from "./bank-link";
import { TRANSFER_OFFERED } from "./transfer-switch";
import { REDSYS_URLS, type RedsysCredentials } from "./redsys";

export type RedsysConfig = RedsysCredentials & {
  redirectUrl: string;
  restUrl: string;
};

/**
 * Redsys settings (saved in the admin or Vercel env). Returns null when payment is not
 * configured, so the site falls back to WhatsApp instead of crashing.
 * REDSYS_BASE_URL only exists to point local end-to-end checks at a fake
 * gateway; it is ignored in production builds.
 */
export async function redsysConfig(env?: PaymentEnv): Promise<RedsysConfig | null> {
  const e = env ?? (await paymentEnv());
  const merchantCode = e.REDSYS_MERCHANT_CODE;
  const terminal = e.REDSYS_TERMINAL;
  const secretKey = e.REDSYS_SECRET_KEY;
  if (!merchantCode || !terminal || !secretKey) return null;

  const urls = e.REDSYS_ENV === "live" ? REDSYS_URLS.live : REDSYS_URLS.test;
  const override =
    process.env.VERCEL_ENV !== "production" ? process.env.REDSYS_BASE_URL?.replace(/\/$/, "") : "";
  return {
    merchantCode,
    terminal,
    secretKey,
    redirectUrl: override ? `${override}/sis/realizarPago` : urls.redirect,
    restUrl: override ? `${override}/sis/rest/trataPeticionREST` : urls.rest,
  };
}

export type PaycometConfig = PaycometCredentials & { baseUrl: string };

/**
 * PAYCOMET settings (saved in the admin or Vercel env). Null when not configured. The
 * terminal number picks sandbox or live. PAYCOMET_BASE_URL only exists to
 * point local end-to-end checks at a fake gateway; it is ignored in
 * production builds.
 */
export async function paycometConfig(env?: PaymentEnv): Promise<PaycometConfig | null> {
  const e = env ?? (await paymentEnv());
  const apiKey = e.PAYCOMET_API_KEY;
  const terminal = e.PAYCOMET_TERMINAL;
  const customerCode = e.PAYCOMET_CUSTOMER_CODE;
  const password = e.PAYCOMET_PASSWORD;
  if (!apiKey || !terminal || !customerCode || !password) return null;
  const override =
    process.env.VERCEL_ENV !== "production"
      ? process.env.PAYCOMET_BASE_URL?.replace(/\/$/, "")
      : "";
  return { apiKey, terminal, customerCode, password, baseUrl: override || PAYCOMET_BASE_URL };
}

export type StripeConfig = StripeCredentials & { baseUrl: string };

/** A readable reason when STRIPE_SECRET_KEY is the wrong kind of key, else null. */
export function stripeKeyProblem(key: string | undefined): string | null {
  if (!key) return null;
  if (key.startsWith("pk_"))
    return "La clave de Stripe contiene la clave pública (pk_…). Pon la clave secreta (sk_… o rk_…).";
  if (!/^(sk|rk)_(live|test)_/.test(key))
    return "La clave de Stripe no parece una clave secreta de Stripe (sk_live_… o rk_live_…).";
  return null;
}

/** Stripe settings (saved in the admin or Vercel env). Null when the secret key or webhook secret is missing. */
export async function stripeConfig(env?: PaymentEnv): Promise<StripeConfig | null> {
  const e = env ?? (await paymentEnv());
  const secretKey = e.STRIPE_SECRET_KEY;
  const webhookSecret = e.STRIPE_WEBHOOK_SECRET;
  if (!secretKey || !webhookSecret) return null;
  if (stripeKeyProblem(secretKey)) return null;
  const override =
    process.env.VERCEL_ENV !== "production" ? process.env.STRIPE_BASE_URL?.replace(/\/$/, "") : "";
  return { secretKey, webhookSecret, baseUrl: override || STRIPE_BASE_URL };
}

/**
 * Stripe's public key (pk_live_…/pk_test_…) for the card form inside our
 * page. Public by design (it ships to the browser). Null when not saved.
 */
export async function stripePublishableKey(env?: PaymentEnv): Promise<string | null> {
  const e = env ?? (await paymentEnv());
  const key = e.STRIPE_PUBLISHABLE_KEY?.trim();
  return key && /^pk_(live|test)_/.test(key) ? key : null;
}

export type PaypalConfig = PaypalCredentials & { baseUrl: string; live: boolean };

/**
 * PayPal settings (saved in the admin or Vercel env). Null when the client ID
 * or secret is missing. PAYPAL_ENV picks live (default) or sandbox.
 * PAYPAL_BASE_URL only exists to point local end-to-end checks at a fake
 * gateway; it is ignored in production builds.
 */
export async function paypalConfig(env?: PaymentEnv): Promise<PaypalConfig | null> {
  const e = env ?? (await paymentEnv());
  const clientId = e.PAYPAL_CLIENT_ID;
  const clientSecret = e.PAYPAL_CLIENT_SECRET;
  if (!clientId || !clientSecret) return null;
  const live = e.PAYPAL_ENV !== "sandbox";
  const override =
    process.env.VERCEL_ENV !== "production" ? process.env.PAYPAL_BASE_URL?.replace(/\/$/, "") : "";
  return {
    clientId,
    clientSecret,
    live,
    baseUrl: override || (live ? PAYPAL_URLS.live : PAYPAL_URLS.sandbox),
  };
}

/** Card gateways take card payments; PayPal is offered next to them when its keys are saved. */
export type CardProvider = "redsys" | "paycomet" | "stripe";
export type PaymentProvider = CardProvider | "bizum" | "paypal" | "transfer";

/**
 * Bizum goes through the same Redsys merchant, terminal and signature, with
 * Ds_Merchant_PayMethods "z" (owner, 2026-12-23). It is shown to customers
 * when REDSYS_BIZUM is "on"; `forced` (?metodo=bizum) offers it anyway so it
 * can be tried on the live site before it is switched on for everyone.
 */
export async function bizumAvailable(e: PaymentEnv, forced = false): Promise<boolean> {
  if (!(await redsysConfig(e))) return false;
  return forced || e.REDSYS_BIZUM === "on";
}

/**
 * The first card gateway offered to the customer (see cardProviders); null when
 * none is configured. Refunds always go to the gateway that took the payment.
 */
export async function activeProvider(env?: PaymentEnv): Promise<CardProvider | null> {
  const e = env ?? (await paymentEnv());
  return (await cardProviders(e))[0] ?? null;
}

/**
 * Card gateways the customer may pick from. Redsys and Stripe are both offered
 * whenever their keys are saved (owner, 2026-12-22: "Stripe next to Redsys"),
 * Redsys first. PAYCOMET is only offered when PAYMENT_PROVIDER picks it
 * ("paycomet" or "both"). With PAYMENT_PROVIDER=stripe, Stripe comes first.
 */
export async function cardProviders(e: PaymentEnv): Promise<CardProvider[]> {
  const setting = e.PAYMENT_PROVIDER ?? "";
  const list: CardProvider[] = [];
  const redsys = !!(await redsysConfig(e));
  const stripe = !!(await stripeConfig(e));
  if (setting === "stripe" && stripe) list.push("stripe");
  if (redsys) list.push("redsys");
  if (stripe && !list.includes("stripe")) list.push("stripe");
  if ((setting === "paycomet" || setting === "both") && (await paycometConfig(e)))
    list.push("paycomet");
  return list;
}

/** Every way the customer may pay: Redsys card, Bizum, Stripe, PayPal (and bank transfer when offered). */
export async function availableProviders(
  env?: PaymentEnv,
  forceBizum = false,
): Promise<PaymentProvider[]> {
  const e = env ?? (await paymentEnv());
  // Order (owner, 2026-12-27): Redsys card, Bizum, Stripe (card or Apple Pay), PayPal.
  const cards = await cardProviders(e);
  const list: PaymentProvider[] = cards.filter((c) => c !== "stripe");
  if (await bizumAvailable(e, forceBizum)) list.push("bizum");
  if (cards.includes("stripe")) list.push("stripe");
  if (await paypalConfig(e)) list.push("paypal");
  if (TRANSFER_OFFERED && (await transferConfig(e))) list.push("transfer");
  return list;
}

/**
 * Stripe as the second chance after a refused card (owner, 2026-12-18): true
 * when Stripe keys are saved. The failed-payment email and page then offer
 * "Pagar con Stripe".
 */
export async function stripeBackupAvailable(env?: PaymentEnv): Promise<boolean> {
  const e = env ?? (await paymentEnv());
  return !!(await stripeConfig(e));
}

/** The ways to pay on the pay step; Stripe is added as the backup when asked for. */
export async function payStepProviders(
  withStripeBackup: boolean,
  env?: PaymentEnv,
  forceBizum = false,
): Promise<PaymentProvider[]> {
  const e = env ?? (await paymentEnv());
  const list = await availableProviders(e, forceBizum);
  if (withStripeBackup && !list.includes("stripe") && (await stripeBackupAvailable(e)))
    list.push("stripe");
  return list;
}

export type CheckoutGateway = {
  /** The card gateways, in the order shown (Redsys first, then Stripe). */
  cards: CardProvider[];
  bizum: boolean;
  paypal: boolean;
  /** Bank transfer to the company account (only offered for trips 3+ days away). */
  transfer: boolean;
};

/** What the checkout's payment method card shows. */
export async function checkoutGateway(env?: PaymentEnv): Promise<CheckoutGateway> {
  const e = env ?? (await paymentEnv());
  const cards = await cardProviders(e);
  return {
    cards,
    bizum: await bizumAvailable(e),
    paypal: !!(await paypalConfig(e)),
    transfer: TRANSFER_OFFERED && !!(await transferConfig(e)),
  };
}

/** Methods the checkout can hand to the pay step as ?metodo=. */
export const PICKABLE_METHODS = [
  "redsys",
  "stripe",
  "paycomet",
  "bizum",
  "paypal",
  "transfer",
] as const satisfies readonly PaymentProvider[];

export const isPickableMethod = (v: unknown): v is PaymentProvider =>
  typeof v === "string" && (PICKABLE_METHODS as readonly string[]).includes(v);

/**
 * Return pages keep the customer in the language they paid in. `via` is the
 * gateway being tried: a failed payment comes back with ?fallo=<via>, so the
 * pay step can switch to the next gateway on its own (owner, 2027-01-01).
 */
export const paymentUrls = (bookingId: string, locale: Locale = "es", via?: PaymentProvider) => ({
  notificationUrl: `${siteUrl()}/api/pagos/redsys/notificacion`,
  okUrl: `${siteUrl()}${localizePath("/reservar/confirmada", locale)}?id=${bookingId}`,
  koUrl: `${siteUrl()}${localizePath("/reservar/pendiente", locale)}?id=${bookingId}&pago=error${via ? `&fallo=${via}` : ""}`,
});

/**
 * Automatic switch after a failed payment (owner, 2027-01-01: "if Redsys
 * fails, send them to another gateway"): Redsys card or Bizum -> Stripe.
 * Only after the bank confirmed the refusal (see the pay page). Nothing
 * follows Stripe, so it can never loop.
 */
const FALLBACK_CHAIN: PaymentProvider[] = ["redsys", "stripe"];

export function nextGateway(
  failed: string,
  offered: PaymentProvider[],
): PaymentProvider | undefined {
  const from = FALLBACK_CHAIN.indexOf((failed === "bizum" ? "redsys" : failed) as PaymentProvider);
  if (from < 0) return undefined;
  return FALLBACK_CHAIN.slice(from + 1).find((p) => offered.includes(p));
}

/**
 * Where Stripe sends the buyer back after paying: we read the Checkout Session
 * there and confirm at once, so the booking never waits on the webhook alone.
 * Stripe fills in {CHECKOUT_SESSION_ID} itself, so the braces stay literal.
 */
export const stripeReturnUrl = (bookingId: string, locale: Locale = "es") =>
  `${siteUrl()}/api/pagos/stripe/retorno?id=${bookingId}&locale=${locale}&session_id={CHECKOUT_SESSION_ID}`;

/** Where PayPal sends the buyer back after approving: we capture there. */
export const paypalReturnUrl = (bookingId: string, locale: Locale = "es") =>
  `${siteUrl()}/api/pagos/paypal/retorno?id=${bookingId}&locale=${locale}`;
