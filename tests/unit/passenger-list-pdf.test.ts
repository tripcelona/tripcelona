import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { passengerListPdf, type PassengerRow } from "@/lib/admin/passenger-list-pdf";

const row = (i: number): PassengerRow => ({
  name: `Viajera número ${i} con un nombre bastante largo para recortar`,
  phone: "+34 600 000 000",
  email: i % 2 ? "nuria.puig.ferrer.con.email.muy.largo@gmail.com" : null,
  reference: `TC-${1000 + i}`,
  paid: "21/12 19:01",
  boarded: i % 3 === 0,
});

describe("passenger list PDF", () => {
  it("draws a table that fits 70 per page and spills onto a second page", async () => {
    const bytes = await passengerListPdf({
      tourTitle: "La ruta del fuego: Fageda d’en Jordà",
      when: "sábado 6 de diciembre de 2026 · 08:00",
      meetingPoint: "Barcelona al lado de Plaça Universitat",
      capacity: 55,
      rows: Array.from({ length: 75 }, (_, i) => row(i + 1)),
      generatedAt: "21/11/26 17:00",
    });
    const doc = await PDFDocument.load(bytes);
    expect(doc.getPageCount()).toBeGreaterThan(1);
    expect(doc.getPageCount()).toBe(2);
    expect(doc.getPage(0).getHeight()).toBeGreaterThan(doc.getPage(0).getWidth());
  });

  it("renders an empty departure", async () => {
    const bytes = await passengerListPdf({
      tourTitle: "Rupit",
      when: "hoy",
      meetingPoint: null,
      capacity: 10,
      rows: [],
      generatedAt: "-",
    });
    expect((await PDFDocument.load(bytes)).getPageCount()).toBe(1);
  });
});
