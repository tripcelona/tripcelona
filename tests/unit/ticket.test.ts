import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import type { TicketBundle } from "@/lib/booking/passengers";
import type { BookingDetails } from "@/lib/booking/details";
import { confirmationEmail, ticketEmail } from "@/lib/email/templates";
import { buildTicketPdf, pdfSafe, ticketFileName, ticketPages } from "@/lib/tickets/pdf";

const booking: BookingDetails = {
  id: "00000000-0000-4000-8000-000000000001",
  reference: "TC-2026-0042",
  status: "paid",
  customerName: "Núria Puig",
  email: "nuria@example.com",
  phone: null,
  travellers: 2,
  totalCents: 9800,
  pickupNote: null,
  cart: null,
  departure: { id: "d1", startsAt: "2026-12-20T07:00:00Z", endsAt: null, status: "open" },
  tour: {
    slug: "garrotxa",
    title: "Fageda d’en Jordà y Castellfollit — día completo",
    meetingPoint: "Estació del Nord, C/ d'Alí Bei 80, Barcelona",
    mapUrl: null,
    packingList: [],
    durationMinutes: null,
  },
};

export const bundle = (passengers: number): TicketBundle => ({
  booking,
  completedAt: "2026-11-21T10:00:00Z",
  lines: [
    {
      bookingId: booking.id,
      reference: booking.reference,
      totalCents: 7000,
      slug: booking.tour.slug,
      title: booking.tour.title,
      startsAt: booking.departure.startsAt,
      endsAt: null,
      travellers: passengers,
      meetingPoint: booking.tour.meetingPoint,
      mapUrl: "https://maps.app.goo.gl/V7QCXqumeqdD4YBFA",
      coverUrl: null,
      passengers: Array.from({ length: passengers }, (_, i) => ({
        name: i ? `Viajero Ñandú ${i}` : "Núria Puig",
        documentId: i % 2 ? null : "12345678Z",
      })),
    },
  ],
});

describe("e-ticket PDF", () => {
  it("keeps Spanish/Catalan letters and drops what Helvetica cannot draw", () => {
    expect(pdfSafe("Núria · l·l — d’en ñ 🎉")).toBe("Núria · l·l - d'en ñ ");
  });

  it("draws one page per passenger (owner, 2026-12-22), also with 20 passengers", async () => {
    for (const n of [1, 3, 20]) {
      const bytes = await buildTicketPdf(bundle(n));
      const pdf = await PDFDocument.load(bytes);
      expect(pdf.getPageCount()).toBe(n);
      expect(pdf.getTitle()).toContain(booking.reference);
    }
  });

  it("builds one passenger's own PDF with a safe file name", async () => {
    const b = bundle(3);
    const pages = ticketPages(b);
    expect(pages).toHaveLength(3);
    const pdf = await PDFDocument.load(await buildTicketPdf(b, undefined, [pages[1]]));
    expect(pdf.getPageCount()).toBe(1);
    expect(ticketFileName(b, pages[1])).toMatch(
      new RegExp(`^tripcelona-ticket-${b.lines[0].reference}-2-[a-z0-9-]+\\.pdf$`),
    );
  });
});

describe("ticket emails", () => {
  it("lists every passenger and links the PDF", () => {
    const b = bundle(2);
    const email = ticketEmail(booking, b.lines, { ticket: "https://x/t", pdf: "https://x/p" });
    expect(email.subject).toContain(booking.reference);
    expect(email.html).toContain("Núria Puig");
    expect(email.html).toContain("Viajero Ñandú 1");
    expect(email.text).toContain("https://x/p");
  });

  it("confirmation asks for passengers when a link is given", () => {
    const urls = { booking: "https://x/b", calendar: "https://x/c" };
    expect(confirmationEmail(booking, urls).html).not.toContain("van adjuntos");
    expect(confirmationEmail(booking, { ...urls, ticketPdf: "https://x/p" }).html).toContain(
      "van adjuntos",
    );
  });
});
