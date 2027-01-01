import { isLocale, localizePath } from "@/lib/i18n/config";
import { paymentUrls } from "@/lib/payments/config";
import { settleStripeSession } from "@/lib/payments/service";
import { siteUrl } from "@/lib/seo/site-url";

/**
 * Stripe sends the buyer here after paying (?session_id=cs_…). We read the
 * session and confirm right away, so the confirmation page already shows the
 * booking as paid; the webhook covers buyers who close the tab before arriving.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const bookingId = url.searchParams.get("id") ?? "";
  const rawLocale = url.searchParams.get("locale") ?? "";
  const locale = isLocale(rawLocale) ? rawLocale : "es";
  const sessionId = url.searchParams.get("session_id") ?? "";

  const outcome = sessionId ? await settleStripeSession(sessionId) : "ignored";
  console.info(`[stripe] return ${outcome}`);
  if (!/^[0-9a-f-]{36}$/i.test(bookingId))
    return Response.redirect(new URL(localizePath("/", locale), siteUrl()), 303);
  // Stripe only sends buyers here after a successful checkout; a payment the
  // bank still has to clear ("ignored") is shown as it is on the confirmation page.
  const fine = outcome !== "failed" && outcome !== "amount_mismatch";
  return Response.redirect(
    fine ? paymentUrls(bookingId, locale).okUrl : paymentUrls(bookingId, locale, "stripe").koUrl,
    303,
  );
}
