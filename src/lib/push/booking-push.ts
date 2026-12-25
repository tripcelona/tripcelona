import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { pushToStaff, type PushMessage } from "./send";

const firstName = (full: string) => full.trim().split(/\s+/).slice(0, 2).join(" ");

const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("es-ES", {
    timeZone: "Europe/Madrid",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(iso));

type BookingRow = {
  id: string;
  customer_name: string;
  travellers: number;
  tour_departures: {
    id: string;
    starts_at: string;
    capacity: number;
    seats_taken: number;
    tours: { title: string };
  };
};

/** The phone notification for one paid booking (pure, unit-tested). */
export function bookingPushMessage(
  b: { id: string; customerName: string; travellers: number },
  d: { title: string; startsAt: string; capacity: number; sold: number; left: number },
): PushMessage {
  const seats = b.travellers === 1 ? "1 plaza" : `${b.travellers} plazas`;
  return {
    title: `Tripcelona · Nueva reserva (${seats})`,
    body:
      `${firstName(b.customerName) || "Un cliente"} ha reservado ${seats}\n` +
      `${d.title} · ${dayLabel(d.startsAt)}\n` +
      `Vendidas ${d.sold} de ${d.capacity} · quedan ${d.left}`,
    url: `/admin/reservas/${b.id}`,
    tag: `booking-${b.id}`,
  };
}

/** One notification per paid booking, to staff who can see bookings. Never throws. */
export async function pushPaidBookings(bookingIds: string[]): Promise<void> {
  if (!bookingIds.length) return;
  try {
    const db = createAdminClient();
    const { data } = await db
      .from("bookings")
      .select(
        "id, customer_name, travellers, tour_departures!inner(id, starts_at, capacity, seats_taken, tours!inner(title))",
      )
      .in("id", bookingIds);
    for (const b of (data ?? []) as unknown as BookingRow[]) {
      const dep = b.tour_departures;
      const { data: paid } = await db
        .from("bookings")
        .select("travellers")
        .eq("departure_id", dep.id)
        .eq("status", "paid");
      const sold = (paid ?? []).reduce((n, r) => n + (r.travellers ?? 0), 0);
      await pushToStaff(
        bookingPushMessage(
          { id: b.id, customerName: b.customer_name, travellers: b.travellers },
          {
            title: dep.tours.title,
            startsAt: dep.starts_at,
            capacity: dep.capacity,
            sold,
            left: Math.max(dep.capacity - dep.seats_taken, 0),
          },
        ),
        { area: "reservas" },
      );
    }
  } catch (error) {
    console.error("[push] paid booking notification failed", error);
  }
}
