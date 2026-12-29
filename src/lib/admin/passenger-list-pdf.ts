import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { logoBytes, pdfSafe } from "@/lib/tickets/pdf";

/*
 * "Lista de participantes" of one departure (A4 portrait, two columns of 35
 * passengers per page): numbered in the order people paid, name + phone,
 * IDA / VUELTA boxes to tick on the bus and a PAGO column (all paid online).
 * Tripcelona logo top left; one tap on the admin button downloads it.
 */

export type PassengerRow = {
  name: string;
  phone: string | null;
  email: string | null;
  reference: string;
  /** Already formatted for Madrid, e.g. "21/12 19:01". */
  paid: string;
  boarded: boolean;
};

export type PassengerListInput = {
  tourTitle: string;
  /** Already formatted for Madrid, e.g. "sábado 6 de diciembre de 2026 · 08:00". */
  when: string;
  meetingPoint: string | null;
  capacity: number;
  rows: PassengerRow[];
  generatedAt: string;
};

const W = 595.28;
const H = 841.89;
const M = 30;
const INK = rgb(0x0f / 255, 0x17 / 255, 0x20 / 255);
const MUTED = rgb(0x6b / 255, 0x72 / 255, 0x80 / 255);
const LINE = rgb(0xd5 / 255, 0xdb / 255, 0xe1 / 255);
const BRAND = rgb(0x25 / 255, 0x63 / 255, 0xeb / 255);
const PAID = rgb(0x16 / 255, 0xa3 / 255, 0x4a / 255);
const PAID_BG = rgb(0xdc / 255, 0xfc / 255, 0xe7 / 255);
const ZEBRA = rgb(0xf6 / 255, 0xf8 / 255, 0xfa / 255);
const WHITE = rgb(1, 1, 1);

const PER_COL = 35;
const GAP = 14;
const COL_W = (W - 2 * M - GAP) / 2;
const NUM_W = 22;
const IDA_W = 30;
const VUELTA_W = 40;
const PAGO_W = 36;
const NAME_W = COL_W - NUM_W - IDA_W - VUELTA_W - PAGO_W;
const HEAD_H = 16;
const ROW_H = 18.6;

function fit(text: string, font: PDFFont, size: number, max: number): string {
  let t = pdfSafe(text);
  if (font.widthOfTextAtSize(t, size) <= max) return t;
  while (t.length > 1 && font.widthOfTextAtSize(`${t}...`, size) > max) t = t.slice(0, -1);
  return `${t}...`;
}

/** A drawn tick (Helvetica has no ✓ glyph). */
function tick(page: PDFPage, x: number, y: number, s: number, color = INK, thickness = 1.3) {
  page.drawLine({ start: { x, y: y + s * 0.5 }, end: { x: x + s * 0.35, y }, thickness, color });
  page.drawLine({
    start: { x: x + s * 0.35, y },
    end: { x: x + s, y: y + s * 0.9 },
    thickness,
    color,
  });
}

export async function passengerListPdf(input: PassengerListInput): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(pdfSafe(`Lista de participantes - ${input.tourTitle}`));
  doc.setAuthor("Tripcelona");
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const bytes = await logoBytes();
  const logo = bytes ? await doc.embedPng(bytes) : null;
  const total = input.rows.length;
  const pages = Math.max(1, Math.ceil(total / (PER_COL * 2)));

  for (let p = 0; p < pages; p++) {
    const page = doc.addPage([W, H]);
    let y = H - M;

    // Header: logo left, title + destination + date right.
    const logoH = 58;
    const logoW = logo ? (logo.width / logo.height) * logoH : 0;
    if (logo) page.drawImage(logo, { x: M, y: y - logoH, width: logoW, height: logoH });
    const right = (text: string, f: PDFFont, size: number, yy: number, color = INK) => {
      const t = fit(text, f, size, W - 2 * M - logoW - 20);
      page.drawText(t, { x: W - M - f.widthOfTextAtSize(t, size), y: yy, size, font: f, color });
    };
    right("LISTA DE PARTICIPANTES", bold, 17, y - 16, BRAND);
    right(`Destino: ${input.tourTitle}`, font, 9.5, y - 32);
    right(`Fecha: ${input.when}`, font, 9.5, y - 45);
    if (input.meetingPoint) right(`Salida: ${input.meetingPoint}`, font, 8.5, y - 57, MUTED);
    y -= logoH + 12;

    // Totals box.
    const boxH = 22;
    page.drawRectangle({
      x: M,
      y: y - boxH,
      width: W - 2 * M,
      height: boxH,
      borderColor: BRAND,
      borderWidth: 1,
    });
    const cells = [
      `Total: ${total} ${total === 1 ? "persona" : "personas"}`,
      `Ida: ___ / ${total}`,
      `Vuelta: ___ / ${total}`,
      `Pago: ${total} / ${total}`,
    ];
    const cw = (W - 2 * M) / cells.length;
    cells.forEach((c, i) =>
      page.drawText(pdfSafe(c), {
        x: M + 12 + i * cw,
        y: y - 15,
        size: 9.5,
        font: bold,
        color: INK,
      }),
    );
    y -= boxH + 12;

    for (let col = 0; col < 2; col++) {
      const x0 = M + col * (COL_W + GAP);
      const slice = input.rows.slice((p * 2 + col) * PER_COL, (p * 2 + col + 1) * PER_COL);
      if (slice.length === 0 && !(p === 0 && col === 0)) continue;
      let yy = y;

      // Column header.
      page.drawRectangle({ x: x0, y: yy - HEAD_H, width: COL_W, height: HEAD_H, color: BRAND });
      const pagoX = x0 + COL_W - PAGO_W;
      page.drawRectangle({ x: pagoX, y: yy - HEAD_H, width: PAGO_W, height: HEAD_H, color: PAID });
      const hx = [x0 + 4, x0 + NUM_W + 4, x0 + NUM_W + NAME_W + 4, x0 + NUM_W + NAME_W + IDA_W + 4];
      page.drawText("Nº", { x: hx[0], y: yy - 11, size: 7, font: bold, color: WHITE });
      page.drawText("Nombre y teléfono", {
        x: hx[1],
        y: yy - 11,
        size: 7,
        font: bold,
        color: WHITE,
      });
      page.drawText("IDA", { x: hx[2], y: yy - 11, size: 7, font: bold, color: WHITE });
      tick(page, hx[2] + 17, yy - 11, 5, WHITE, 0.9);
      page.drawText("VUELTA", { x: hx[3], y: yy - 11, size: 7, font: bold, color: WHITE });
      tick(page, hx[3] + 31, yy - 11, 5, WHITE, 0.9);
      page.drawText("PAGO", { x: pagoX + 5, y: yy - 11, size: 7, font: bold, color: WHITE });
      tick(page, pagoX + 27, yy - 11, 5, WHITE, 0.9);
      yy -= HEAD_H;

      if (slice.length === 0) {
        page.drawText("Todavía no hay reservas pagadas en esta salida.", {
          x: x0 + 4,
          y: yy - 13,
          size: 8,
          font,
          color: MUTED,
        });
        continue;
      }

      slice.forEach((r, i) => {
        const n = (p * 2 + col) * PER_COL + i + 1;
        const top = yy;
        const bottom = yy - ROW_H;
        if (i % 2 === 1)
          page.drawRectangle({ x: x0, y: bottom, width: COL_W, height: ROW_H, color: ZEBRA });
        page.drawRectangle({ x: pagoX, y: bottom, width: PAGO_W, height: ROW_H, color: PAID_BG });
        const ns = String(n);
        page.drawText(ns, {
          x: x0 + NUM_W - 5 - font.widthOfTextAtSize(ns, 7.5),
          y: bottom + 6,
          size: 7.5,
          font,
          color: MUTED,
        });
        const nameX = x0 + NUM_W + 4;
        if (r.phone) {
          page.drawText(fit(r.name, bold, 8, NAME_W - 8), {
            x: nameX,
            y: top - 8.5,
            size: 8,
            font: bold,
            color: INK,
          });
          page.drawText(fit(r.phone, font, 6.2, NAME_W - 8), {
            x: nameX,
            y: bottom + 2.6,
            size: 6.2,
            font,
            color: MUTED,
          });
        } else {
          page.drawText(fit(r.name, bold, 8, NAME_W - 8), {
            x: nameX,
            y: bottom + 6.2,
            size: 8,
            font: bold,
            color: INK,
          });
        }
        if (r.boarded) tick(page, x0 + NUM_W + NAME_W + IDA_W / 2 - 4, bottom + 5, 8);
        tick(page, pagoX + PAGO_W / 2 - 4, bottom + 5, 8, PAID);
        page.drawLine({
          start: { x: x0, y: bottom },
          end: { x: x0 + COL_W, y: bottom },
          thickness: 0.5,
          color: LINE,
        });
        yy = bottom;
      });

      // Column borders and dividers.
      const h = y - yy;
      page.drawRectangle({
        x: x0,
        y: yy,
        width: COL_W,
        height: h,
        borderColor: LINE,
        borderWidth: 0.6,
      });
      for (const [dx, color, t] of [
        [NUM_W + NAME_W, BRAND, 1],
        [NUM_W + NAME_W + IDA_W, LINE, 0.6],
        [NUM_W + NAME_W + IDA_W + VUELTA_W, BRAND, 1],
      ] as const)
        page.drawLine({
          start: { x: x0 + dx, y: yy },
          end: { x: x0 + dx, y: y - HEAD_H },
          thickness: t,
          color,
        });
    }

    // Footer.
    const f1 = pdfSafe(
      `Tripcelona · Lista de participantes · Ida / Vuelta${pages > 1 ? ` · página ${p + 1} de ${pages}` : ""}`,
    );
    const f2 = pdfSafe(`Tripcelona S.L. · tripcelona.com · generado ${input.generatedAt}`);
    page.drawText(f1, {
      x: (W - font.widthOfTextAtSize(f1, 8)) / 2,
      y: M - 6,
      size: 8,
      font,
      color: MUTED,
    });
    page.drawText(f2, {
      x: (W - font.widthOfTextAtSize(f2, 6.5)) / 2,
      y: M - 16,
      size: 6.5,
      font,
      color: MUTED,
    });
  }
  return doc.save();
}
