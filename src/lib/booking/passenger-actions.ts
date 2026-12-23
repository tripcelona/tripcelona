"use server";

import { ownerEmail } from "@/lib/email/config";
import { redirect } from "next/navigation";
import { isLocale, localizePath } from "@/lib/i18n/config";
import { sendBookingEmail, ticketAttachment, ticketMessage } from "@/lib/email/booking-emails";
import { sendEmail } from "@/lib/email/send";
import { allowSubmission } from "@/lib/forms/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import { getBookingDetails } from "./details";
import { getTicketBundle } from "./passengers";

export type PassengerFormState = {
  status: "idle" | "error";
  message?: string;
  /** Field name → error message (Spanish source text, translated by the form). */
  errors?: Record<string, string>;
  values?: Record<string, string>;
};

const clean = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Saves the passengers of a paid booking (every line of a cart), marks the
 * booking complete and emails the ticket. Editing later resends the ticket.
 */
export async function savePassengers(
  _prev: PassengerFormState,
  form: FormData,
): Promise<PassengerFormState> {
  const rawLocale = String(form.get("locale") ?? "");
  const locale = isLocale(rawLocale) ? rawLocale : "es";
  const booking = await getBookingDetails({ id: String(form.get("bookingId") ?? "") });
  if (!booking || booking.status !== "paid") {
    return { status: "error", message: "No encontramos esta reserva." };
  }
  const bundle = await getTicketBundle(booking);

  const errors: Record<string, string> = {};
  const values: Record<string, string> = {};
  const rows: {
    booking_id: string;
    name: string;
    first_name: string;
    last_name: string;
    phone: string | null;
    document_id: string | null;
    position: number;
  }[] = [];
  // Owner 2026-12-23: first name + surname per passenger (required, each gets
  // their own ticket); phone (required for the booker) and ID document are optional.
  for (const [lineIndex, line] of bundle.lines.entries()) {
    for (let i = 0; i < line.travellers; i++) {
      // The person who booked (first passenger) must give a phone number.
      const booker = lineIndex === 0 && i === 0;
      const firstKey = `first:${line.bookingId}:${i}`;
      const lastKey = `last:${line.bookingId}:${i}`;
      const phoneKey = `phone:${line.bookingId}:${i}`;
      const docKey = `doc:${line.bookingId}:${i}`;
      const first = clean(form.get(firstKey)).slice(0, 60);
      const last = clean(form.get(lastKey)).slice(0, 80);
      const phone = clean(form.get(phoneKey)).slice(0, 30);
      const doc = clean(form.get(docKey)).slice(0, 40);
      values[firstKey] = first;
      values[lastKey] = last;
      values[phoneKey] = phone;
      values[docKey] = doc;
      if (!first) errors[firstKey] = "Escribe el nombre.";
      if (!last) errors[lastKey] = "Escribe los apellidos.";
      if (booker && !phone) errors[phoneKey] = "Escribe tu número de teléfono.";
      else if (phone && !/^\+?[\d\s().-]{6,25}$/.test(phone))
        errors[phoneKey] = booker
          ? "Escribe un número de teléfono válido."
          : "Escribe un teléfono válido o déjalo vacío.";
      rows.push({
        booking_id: line.bookingId,
        name: `${first} ${last}`.trim(),
        first_name: first,
        last_name: last,
        phone: phone || null,
        document_id: doc || null,
        position: i,
      });
    }
  }
  if (Object.keys(errors).length) {
    return { status: "error", message: "Revisa los campos marcados.", errors, values };
  }

  const db = createAdminClient();
  const ids = bundle.lines.map((l) => l.bookingId);
  const del = await db.from("booking_travellers").delete().in("booking_id", ids);
  if (del.error) return { status: "error", message: "No hemos podido guardar los datos.", values };
  const ins = await db.from("booking_travellers").insert(rows);
  if (ins.error) return { status: "error", message: "No hemos podido guardar los datos.", values };
  await db
    .from("bookings")
    .update({ passengers_completed_at: new Date().toISOString() })
    .in("id", ids);

  // Every save sends the current ticket; a failed send still shows the ticket.
  await sendBookingEmail(booking.id, "ticket", { force: true }).catch((error) =>
    console.error(`[email] ticket for ${booking.reference} failed`, error),
  );
  redirect(localizePath(`/reservar/ticket?id=${booking.id}&enviado=1`, locale));
}

export type SendTicketState = { status: "idle" | "sent" | "error"; message?: string };

/** "Send my ticket to another email": the same ticket email, with the PDF attached. */
export async function sendTicketTo(
  _prev: SendTicketState,
  form: FormData,
): Promise<SendTicketState> {
  const email = clean(form.get("email")).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200) {
    return { status: "error", message: "Escribe un email válido." };
  }
  const booking = await getBookingDetails({ id: String(form.get("bookingId") ?? "") });
  if (!booking || booking.status !== "paid") {
    return { status: "error", message: "No encontramos esta reserva." };
  }
  if (!(await allowSubmission("ticket"))) {
    return { status: "error", message: "Demasiados envíos. Inténtalo más tarde." };
  }
  try {
    await sendEmail({
      to: email,
      ...(await ticketMessage(booking)),
      attachments: await ticketAttachment(booking),
      idempotencyKey: `${booking.id}:ticket-to:${email}:${Date.now()}`,
      replyTo: await ownerEmail(),
    });
  } catch (error) {
    console.error(`[email] ticket copy for ${booking.reference} failed`, error);
    return { status: "error", message: "No hemos podido enviar el email." };
  }
  return { status: "sent" };
}
