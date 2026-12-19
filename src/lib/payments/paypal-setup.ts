import "server-only";
import { siteUrl } from "@/lib/seo/site-url";
import { paypalConfig } from "./config";
import { PAYPAL_WEBHOOK_EVENTS } from "./paypal";
import { paypalFetch } from "./service";

export const PAYPAL_WEBHOOK_PATH = "/api/pagos/paypal/webhook";

/**
 * After the owner saves PayPal keys: prove they work (an OAuth token) and make
 * sure the PayPal app sends its events to our webhook, so nobody has to set it
 * up by hand in the PayPal developer dashboard. Safe to run again.
 */
export async function connectPaypal(): Promise<{ ok: true } | { ok: false; error: string }> {
  const config = await paypalConfig();
  if (!config) return { ok: true }; // incomplete keys: nothing to check yet
  const url = siteUrl() + PAYPAL_WEBHOOK_PATH;
  if (!url.startsWith("https://")) return { ok: true }; // local/preview without https

  const list = await paypalFetch<{ webhooks?: { id: string; url: string }[] }>(
    config,
    "/v1/notifications/webhooks",
  );
  if (list.status === 401) return { ok: false, error: "Client ID o Secret incorrectos." };
  if (list.status === 0) return { ok: false, error: "no se pudo conectar con PayPal." };
  if (list.body?.webhooks?.some((w) => w.url === url)) return { ok: true };

  const created = await paypalFetch<{ id?: string; message?: string }>(
    config,
    "/v1/notifications/webhooks",
    {
      method: "POST",
      body: { url, event_types: PAYPAL_WEBHOOK_EVENTS.map((name) => ({ name })) },
    },
  );
  if (created.body?.id) return { ok: true };
  return {
    ok: false,
    error: `no se pudo crear el webhook (${created.body?.message ?? created.status}).`,
  };
}

/** Whether our webhook is registered on the saved PayPal app (for the admin status table). */
export async function paypalWebhookRegistered(): Promise<boolean | null> {
  const config = await paypalConfig();
  if (!config) return null;
  const list = await paypalFetch<{ webhooks?: { url: string }[] }>(
    config,
    "/v1/notifications/webhooks",
  );
  if (!list.body) return null;
  return !!list.body.webhooks?.some((w) => w.url === siteUrl() + PAYPAL_WEBHOOK_PATH);
}
