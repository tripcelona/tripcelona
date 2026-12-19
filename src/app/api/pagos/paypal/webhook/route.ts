import { handlePaypalWebhook } from "@/lib/payments/service";

/**
 * PayPal webhook (registered automatically when the keys are saved in
 * Admin > Pagos). It catches buyers who approved but never came back to the
 * site, and captures PayPal released after review. The event is never trusted
 * as is: the order is read back from PayPal before anything changes.
 */
export async function POST(request: Request) {
  const outcome = await handlePaypalWebhook(await request.text());
  if (outcome === "not_configured") {
    console.warn("[paypal] webhook rejected: not_configured");
    return new Response("Not configured", { status: 400 });
  }
  console.info(`[paypal] webhook ${outcome}`);
  return new Response("OK", { status: 200, headers: { "Content-Type": "text/plain" } });
}
