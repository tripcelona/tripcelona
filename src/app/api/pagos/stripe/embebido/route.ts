import { isLocale } from "@/lib/i18n/config";
import { startPayment } from "@/lib/payments/service";

/**
 * POST {bookingId, locale} from the card form shown inside the pay page after
 * a confirmed Redsys refusal (owner, 2027-01-01). Same booking, same amount,
 * seats held again for 15 minutes; answers the Embedded Checkout client secret.
 */
export async function POST(request: Request) {
  let body: { bookingId?: unknown; locale?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ error: "bad_request" }, { status: 400 });
  }
  const bookingId = typeof body.bookingId === "string" ? body.bookingId : "";
  if (!/^[0-9a-f-]{36}$/i.test(bookingId))
    return Response.json({ error: "bad_request" }, { status: 400 });
  const locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "es";
  const result = await startPayment(bookingId, locale, "stripe", true);
  if (!result.ok) return Response.json({ error: result.reason }, { status: 409 });
  if (result.kind !== "embedded")
    return Response.json({ error: "not_configured" }, { status: 409 });
  return Response.json(
    { clientSecret: result.clientSecret },
    { headers: { "Cache-Control": "no-store" } },
  );
}
