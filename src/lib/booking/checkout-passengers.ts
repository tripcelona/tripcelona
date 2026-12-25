import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { MAX_TRAVELLERS } from "./schema";

export type CheckoutPassenger = { first: string; last: string; phone: string | null };

const clean = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * The passengers typed at checkout (pax_first_i / pax_last_i / pax_phone_i):
 * name + surname required for every seat, phone optional from passenger 2
 * (passenger 1's phone is the booking's own `phone` field).
 */
export function readCheckoutPassengers(form: FormData, count: number) {
  const n = Math.min(Math.max(count, 1), MAX_TRAVELLERS);
  const passengers: CheckoutPassenger[] = [];
  const errors: Record<string, string> = {};
  const values: Record<string, string> = {};
  for (let i = 0; i < n; i++) {
    const first = clean(form.get(`pax_first_${i}`)).slice(0, 60);
    const last = clean(form.get(`pax_last_${i}`)).slice(0, 80);
    const phone = i === 0 ? "" : clean(form.get(`pax_phone_${i}`)).slice(0, 30);
    values[`pax_first_${i}`] = first;
    values[`pax_last_${i}`] = last;
    if (i > 0) values[`pax_phone_${i}`] = phone;
    if (!first) errors[`pax_first_${i}`] = "Escribe el nombre.";
    if (!last) errors[`pax_last_${i}`] = "Escribe los apellidos.";
    if (phone && !/^\+?[0-9 ()-]{6,25}$/.test(phone))
      errors[`pax_phone_${i}`] = "Escribe un teléfono válido o déjalo vacío.";
    passengers.push({ first, last, phone: phone || null });
  }
  return { passengers, errors, values };
}

/**
 * Saves the checkout passengers on each booking (one row per seat, the first
 * N for a line with N seats) and marks the passengers as complete, so the
 * tickets carry every name from the start. Never throws: a failure only means
 * the names can still be added after payment.
 */
export async function saveCheckoutPassengers(
  bookings: { id: string; travellers: number }[],
  passengers: CheckoutPassenger[],
  buyerPhone: string,
): Promise<void> {
  try {
    const db = createAdminClient();
    const rows = bookings.flatMap((b) =>
      Array.from({ length: b.travellers }, (_, i) => {
        const p = passengers[i];
        const first = p?.first ?? "";
        const last = p?.last ?? "";
        return {
          booking_id: b.id,
          position: i,
          name: `${first} ${last}`.trim() || `Viajero ${i + 1}`,
          first_name: first || null,
          last_name: last || null,
          phone: i === 0 ? buyerPhone : (p?.phone ?? null),
        };
      }),
    );
    if (!rows.length) return;
    const ins = await db.from("booking_travellers").insert(rows);
    if (ins.error) throw new Error(ins.error.message);
    const complete = bookings.filter((b) => b.travellers <= passengers.length).map((b) => b.id);
    if (complete.length)
      await db
        .from("bookings")
        .update({ passengers_completed_at: new Date().toISOString() })
        .in("id", complete);
  } catch (error) {
    console.error("[checkout] saving passengers failed", error);
  }
}
