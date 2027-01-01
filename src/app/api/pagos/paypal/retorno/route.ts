import { isLocale, localizePath } from "@/lib/i18n/config";
import { paymentUrls } from "@/lib/payments/config";
import { settlePaypalOrder } from "@/lib/payments/service";
import { siteUrl } from "@/lib/seo/site-url";

/**
 * PayPal sends the buyer here after they approve (?token=<PayPal order id>).
 * We capture right away, so the confirmation page already shows the booking
 * as paid; the webhook covers buyers who close the tab before arriving.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const bookingId = url.searchParams.get("id") ?? "";
  const rawLocale = url.searchParams.get("locale") ?? "";
  const locale = isLocale(rawLocale) ? rawLocale : "es";
  const token = url.searchParams.get("token") ?? "";
  const urls = paymentUrls(bookingId, locale, "paypal");

  const outcome = token ? await settlePaypalOrder(token) : "ignored";
  console.info(`[paypal] return ${outcome}`);
  if (!/^[0-9a-f-]{36}$/i.test(bookingId))
    return Response.redirect(new URL(localizePath("/", locale), siteUrl()), 303);
  // Paid, already confirmed by the webhook, or held by PayPal for review
  // ("ignored" with a token): the confirmation page shows the real state.
  const fine =
    ["paid", "already_paid", "duplicate"].includes(outcome) || (token && outcome === "ignored");
  return Response.redirect(fine ? urls.okUrl : urls.koUrl, 303);
}
