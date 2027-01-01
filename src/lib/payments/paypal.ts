/**
 * PayPal over plain HTTPS (no SDK): Orders v2 with a redirect to PayPal,
 * capture on return, refunds on the capture. Webhooks are not trusted on
 * their own: every event is checked by reading the order back from PayPal.
 */
export const PAYPAL_URLS = {
  live: "https://api-m.paypal.com",
  sandbox: "https://api-m.sandbox.paypal.com",
} as const;

export type PaypalCredentials = { clientId: string; clientSecret: string };

export { newOrderId } from "./redsys";

/** Euros as PayPal writes them: "35.00". */
export const toPaypalAmount = (cents: number) => (cents / 100).toFixed(2);

/** "35.00" back to cents; null when it is not a money amount. */
export function fromPaypalAmount(value: unknown): number | null {
  if (typeof value !== "string" || !/^\d+(\.\d{1,2})?$/.test(value)) return null;
  return Math.round(Number(value) * 100);
}

const PAYPAL_LOCALES: Record<string, string> = {
  es: "es-ES",
  en: "en-GB",
  fr: "fr-FR",
  ca: "ca-ES",
  it: "it-IT",
};

/** Body for POST /v2/checkout/orders: one purchase unit in EUR, buyer sent to PayPal to approve. */
export function buildOrderRequest(payment: {
  order: string;
  amountCents: number;
  description: string;
  locale: string;
  returnUrl: string;
  cancelUrl: string;
}) {
  return {
    intent: "CAPTURE",
    purchase_units: [
      {
        reference_id: payment.order,
        custom_id: payment.order,
        invoice_id: payment.order,
        description: payment.description.slice(0, 127),
        amount: { currency_code: "EUR", value: toPaypalAmount(payment.amountCents) },
      },
    ],
    payment_source: {
      paypal: {
        experience_context: {
          brand_name: "Tripcelona",
          locale: PAYPAL_LOCALES[payment.locale] ?? "es-ES",
          // Card form first: no PayPal account needed (owner, 2027-01-01);
          // PayPal users can still log in from that page.
          landing_page: "GUEST_CHECKOUT",
          shipping_preference: "NO_SHIPPING",
          user_action: "PAY_NOW",
          payment_method_preference: "IMMEDIATE_PAYMENT_REQUIRED",
          return_url: payment.returnUrl,
          cancel_url: payment.cancelUrl,
        },
      },
    },
  };
}

export type PaypalLink = { rel?: string; href?: string };

export type PaypalCapture = {
  id?: string;
  status?: string;
  amount?: { currency_code?: string; value?: string };
};

export type PaypalOrder = {
  id?: string;
  status?: string;
  links?: PaypalLink[];
  purchase_units?: {
    reference_id?: string;
    custom_id?: string;
    payments?: { captures?: PaypalCapture[] };
  }[];
};

/** The PayPal page where the buyer approves the payment. */
export function approveUrl(order: PaypalOrder): string | null {
  const link = order.links?.find((l) => l.rel === "payer-action" || l.rel === "approve");
  return link?.href ?? null;
}

export type PaypalResult = {
  order: string;
  eventKey: string;
  authorized: boolean;
  amountCents: number | null;
  payload: Record<string, string>;
};

/**
 * What a PayPal order (read from PayPal itself) means for a booking. A
 * COMPLETED capture confirms; a DECLINED or FAILED one fails it. A PENDING
 * capture (PayPal holding the money for review) changes nothing yet: its
 * completion arrives later as a webhook.
 */
export function interpretOrder(order: PaypalOrder): PaypalResult | null {
  const unit = order.purchase_units?.[0];
  const ours = unit?.custom_id || unit?.reference_id || "";
  const capture = unit?.payments?.captures?.[0];
  if (!ours || !capture?.id || !capture.status) return null;
  const done = capture.status === "COMPLETED";
  const failed = capture.status === "DECLINED" || capture.status === "FAILED";
  if (!done && !failed) return null;
  const cents =
    capture.amount?.currency_code === "EUR" ? fromPaypalAmount(capture.amount.value) : null;
  return {
    order: ours,
    eventKey: `${capture.id}:${capture.status}`,
    authorized: done,
    amountCents: cents,
    payload: {
      paypal_order: order.id ?? "",
      capture_id: capture.id,
      capture_status: capture.status,
      amount: capture.amount?.value ?? "",
      currency: capture.amount?.currency_code ?? "",
    },
  };
}

/** The PayPal order a webhook event is about, whatever its type. */
export function orderIdFromEvent(event: {
  event_type?: string;
  resource_type?: string;
  resource?: Record<string, unknown>;
}): string | null {
  const r = event.resource ?? {};
  if (event.resource_type === "checkout-order" && typeof r.id === "string") return r.id;
  const related = (r.supplementary_data as { related_ids?: { order_id?: string } } | undefined)
    ?.related_ids?.order_id;
  return typeof related === "string" ? related : null;
}

/** Events the site listens to (registered automatically when the keys are saved). */
export const PAYPAL_WEBHOOK_EVENTS = [
  "CHECKOUT.ORDER.APPROVED",
  "PAYMENT.CAPTURE.COMPLETED",
  "PAYMENT.CAPTURE.DENIED",
] as const;
