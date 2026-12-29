import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

/** One seat of a departure: a passenger, numbered in the order people paid. */
export type SeatRow = {
  /** 1-based place in the list (first to pay = 1). */
  n: number;
  name: string;
  /** Not named yet by the customer ("Pasajero 2 de …"). */
  placeholder: boolean;
  phone: string | null;
  /** Only on the buyer's own seat. */
  email: string | null;
  bookingId: string;
  reference: string;
  customer: string;
  /** 0-based seat inside the booking, the same index as its ticket page. */
  seat: number;
  paidAt: string;
  boarded: boolean;
  pickup: string | null;
};

/**
 * Every paid seat of a departure, one row per passenger, ordered by when the
 * booking was paid (first payment on top, newest at the bottom). The payment
 * time is the first succeeded payment; manual bookings fall back to creation.
 */
export async function loadSeatRows(
  db: SupabaseClient<Database>,
  departureId: string,
): Promise<SeatRow[]> {
  const { data, error } = await db
    .from("bookings")
    .select(
      "id, reference, customer_name, email, phone, travellers, pickup_note, created_at, booking_travellers(name, first_name, last_name, phone, position, checked_in_at), payments(status, updated_at)",
    )
    .eq("departure_id", departureId)
    .eq("status", "paid");
  if (error) throw new Error(`Failed to load passengers: ${error.message}`);

  const bookings = (data ?? [])
    .map((b) => {
      const paid = b.payments
        .filter((p) => p.status === "succeeded")
        .map((p) => p.updated_at)
        .sort();
      return { ...b, paidAt: paid[0] ?? b.created_at };
    })
    .sort((x, y) => x.paidAt.localeCompare(y.paidAt) || x.reference.localeCompare(y.reference));

  const rows: SeatRow[] = [];
  for (const b of bookings) {
    const named = [...b.booking_travellers].sort((x, y) => x.position - y.position);
    const seats = Math.max(b.travellers, named.length, 1);
    for (let seat = 0; seat < seats; seat++) {
      const t = named[seat];
      const full =
        [t?.first_name, t?.last_name].filter(Boolean).join(" ").trim() || t?.name?.trim() || "";
      // Seats the customer never named come in as "Viajero n" (or nothing).
      const unnamed = !full || /^Viajero \d+$/.test(full);
      rows.push({
        n: rows.length + 1,
        name: unnamed
          ? seat === 0
            ? b.customer_name
            : `Pasajero ${seat + 1} de ${b.customer_name}`
          : full,
        placeholder: unnamed && seat > 0,
        phone: prettyPhone(t?.phone || (seat === 0 ? b.phone : null)),
        email: seat === 0 ? b.email : null,
        bookingId: b.id,
        reference: b.reference,
        customer: b.customer_name,
        seat,
        paidAt: b.paidAt,
        boarded: !!t?.checked_in_at,
        pickup: b.pickup_note,
      });
    }
  }
  return rows;
}

/** "+34602682409" / "602682409" -> "+34 602 682 409"; other numbers as typed. */
export function prettyPhone(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const d = raw.replace(/[^\d+]/g, "");
  const es = d.match(/^(?:\+34|0034)?([6789]\d{8})$/);
  if (es) return `+34 ${es[1].slice(0, 3)} ${es[1].slice(3, 6)} ${es[1].slice(6)}`;
  return raw.trim();
}
