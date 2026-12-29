import { checkStaff } from "@/lib/auth/staff";
import { getBookingDetails } from "@/lib/booking/details";
import { getTicketBundle } from "@/lib/booking/passengers";
import { buildTicketPdf, ticketFileName, ticketPages } from "@/lib/tickets/pdf";

/**
 * Staff: the e-ticket PDF of any booking, opened in the browser (not
 * downloaded). `?asiento=N` (0-based) gives only that passenger's ticket.
 */
export async function GET(request: Request, ctx: RouteContext<"/admin/exportar/ticket/[id]">) {
  const check = await checkStaff("any");
  if (check.status !== "ok")
    return new Response(check.status === "forbidden" ? "Forbidden" : "Unauthorized", {
      status: check.status === "forbidden" ? 403 : 401,
    });
  const booking = await getBookingDetails({ id: (await ctx.params).id });
  if (!booking) return new Response("Not found", { status: 404 });
  const bundle = await getTicketBundle(booking);
  const raw = new URL(request.url).searchParams.get("asiento");
  const seat = raw !== null && /^\d{1,3}$/.test(raw) ? Number(raw) : null;
  const page =
    seat === null
      ? undefined
      : ticketPages(bundle).find((p) => p.line.bookingId === booking.id && p.seat === seat);
  const pdf = await buildTicketPdf(bundle, undefined, page ? [page] : undefined);
  const name = page ? ticketFileName(bundle, page) : `tripcelona-ticket-${booking.reference}.pdf`;
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
