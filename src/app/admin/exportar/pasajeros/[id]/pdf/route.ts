import { ownerOnly, stamp } from "@/lib/admin/csv";
import { loadSeatRows } from "@/lib/admin/departure-passengers";
import { passengerListPdf } from "@/lib/admin/passenger-list-pdf";
import { createClient } from "@/lib/supabase/server";
import { formatDateLong, formatTime } from "@/lib/tours/format";

const paidFmt = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Europe/Madrid",
});

/**
 * "Lista completa del viaje" of one departure as a PDF: one row per paid
 * passenger, numbered in the order they paid (same order as the admin page).
 */
export async function GET(
  _request: Request,
  ctx: RouteContext<"/admin/exportar/pasajeros/[id]/pdf">,
) {
  const denied = await ownerOnly("reservas");
  if (denied) return denied;
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });

  const db = await createClient();
  const { data: departure } = await db
    .from("tour_departures")
    .select("starts_at, capacity, meeting_point, tours(title, slug, meeting_point)")
    .eq("id", id)
    .maybeSingle();
  if (!departure) return new Response("Not found", { status: 404 });
  const seats = await loadSeatRows(db, id).catch(() => null);
  if (!seats) return new Response("Error", { status: 500 });

  const pdf = await passengerListPdf({
    tourTitle: departure.tours.title,
    when: `${formatDateLong(departure.starts_at)} · ${formatTime(departure.starts_at)}`,
    meetingPoint: departure.meeting_point || departure.tours.meeting_point,
    capacity: departure.capacity,
    rows: seats.map((s) => ({
      name: s.name,
      phone: s.phone,
      email: s.email,
      reference: s.reference,
      paid: paidFmt.format(new Date(s.paidAt)).replace(",", ""),
      boarded: s.boarded,
    })),
    generatedAt: new Intl.DateTimeFormat("es-ES", {
      dateStyle: "short",
      timeStyle: "short",
      timeZone: "Europe/Madrid",
    }).format(new Date()),
  });
  const day = departure.starts_at.slice(0, 10);
  return new Response(Buffer.from(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="pasajeros-${departure.tours.slug}-${day}-${stamp()}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}
