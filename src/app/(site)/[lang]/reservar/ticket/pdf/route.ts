import { getBookingDetails } from "@/lib/booking/details";
import { getTicketBundle } from "@/lib/booking/passengers";
import { buildTicketPdf, ticketFileName, ticketPages } from "@/lib/tickets/pdf";
import { walletAvailability } from "@/lib/wallet/config";

/**
 * The e-ticket PDF of a paid booking; the unguessable booking id is the key.
 * With `ref` + `p` (1-based seat) it is one passenger's own ticket; without,
 * every passenger's ticket in one PDF (one page each).
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get("id") ?? "";
  const booking = await getBookingDetails({ id });
  if (!booking || booking.status !== "paid") return new Response("Not found", { status: 404 });
  const [bundle, wallet] = await Promise.all([getTicketBundle(booking), walletAvailability()]);
  const seat = Number(params.get("p") ?? "");
  const ref = params.get("ref") ?? bundle.lines[0]?.reference;
  const page =
    Number.isInteger(seat) && seat >= 1
      ? ticketPages(bundle).find((p) => p.line.reference === ref && p.seat === seat - 1)
      : undefined;
  if (params.has("p") && !page) return new Response("Not found", { status: 404 });
  const pdf = await buildTicketPdf(bundle, wallet, page ? [page] : undefined);
  const filename = page
    ? ticketFileName(bundle, page)
    : `tripcelona-tickets-${booking.reference}.pdf`;
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
