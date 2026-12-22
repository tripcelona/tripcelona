import type { Passenger, TicketBundle, TicketLine } from "@/lib/booking/passengers";

/**
 * The names printed on a ticket: the saved passengers, or until the customer
 * names them, the buyer plus "Viajero 2…n", so a ticket exists from payment on.
 */
export function shownPassengers(line: TicketLine, customerName: string): Passenger[] {
  // One entry per seat: saved names first, defaults for any seat not named yet.
  const n = Math.max(line.travellers, line.passengers.length);
  return Array.from(
    { length: n },
    (_, i) =>
      line.passengers[i] ?? {
        name: i === 0 ? customerName : `Viajero ${i + 1}`,
        documentId: null,
      },
  );
}

/** One ticket: a trip line and a passenger seat (0-based). */
export type TicketPage = { line: TicketLine; seat: number };

/** Every ticket of a bundle: one per passenger of each trip, in order. */
export function ticketPages(bundle: TicketBundle): TicketPage[] {
  return bundle.lines.flatMap((line) => {
    const n = Math.max(shownPassengers(line, bundle.booking.customerName).length, 1);
    return Array.from({ length: n }, (_, seat) => ({ line, seat }));
  });
}

/**
 * wa.me link that opens WhatsApp on the customer's number with the ticket
 * link already typed. Spanish numbers without a country code get +34.
 */
export function whatsappTicketHref(phone: string | null, message: string): string | null {
  if (!phone) return null;
  let digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) digits = digits.slice(1);
  else if (digits.startsWith("00")) digits = digits.slice(2);
  else if (/^[6789]\d{8}$/.test(digits)) digits = `34${digits}`;
  digits = digits.replace(/\D/g, "");
  if (digits.length < 8) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function ticketWhatsappMessage(b: {
  customerName: string;
  reference: string;
  title: string;
  when: string;
  url: string;
}): string {
  const first = b.customerName.split(" ")[0];
  return [
    `Hola ${first}, aquí tienes tu ticket de Tripcelona para "${b.title}" (${b.when}).`,
    `Referencia: ${b.reference}`,
    `Descárgalo aquí: ${b.url}`,
    `¡Nos vemos en la excursión!`,
  ].join("\n");
}
