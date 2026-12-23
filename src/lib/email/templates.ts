import { site } from "@/lib/site";
import { meetingMapHref, ticketMeetingLabel } from "@/lib/tickets/maps";
import {
  TICKET_MEETING_AFTER,
  TICKET_MEETING_BEFORE,
  TICKET_MEETING_ES,
  TICKET_MEETING_LINK,
} from "@/lib/tours/meeting-place";
import { formatDateLong, formatPrice, formatTime } from "@/lib/tours/format";

/**
 * Transactional email content (US-21). Pure functions so they can be tested.
 * Only facts from the booking, tour and site config: no invented policies.
 * TODO(PO): sender address/branding (decision on branded email is pending).
 */
export type EmailBooking = {
  id: string;
  reference: string;
  customerName: string;
  email: string;
  phone: string | null;
  travellers: number;
  totalCents: number;
  pickupNote: string | null;
  departure: { startsAt: string; endsAt: string | null };
  tour: {
    slug: string;
    title: string;
    meetingPoint: string | null;
    mapUrl?: string | null;
    packingList: string[];
  };
  cart?: { totalCents: number } | null;
};

export type EmailContent = { subject: string; html: string; text: string };
export type EmailKind =
  | "confirmation"
  | "owner_alert"
  | "payment_failed"
  | "payment_request"
  | "cancellation"
  | "ticket"
  | "review_request"
  | "transfer_instructions";

export function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function layout(title: string, body: string): string {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(title)}</title></head>
<body style="margin:0;background:#f2f3f5;font-family:Arial,Helvetica,sans-serif;color:#0f1720">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px">
<tr><td style="background:#003882;color:#ffffff;padding:18px 24px;font-size:20px;font-weight:bold;border-radius:12px 12px 0 0">${site.name}</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.5">${body}</td></tr>
<tr><td style="padding:16px 24px;font-size:13px;color:#545e67;border-top:1px solid #e5eaee">
¿Dudas? Escríbenos por WhatsApp: <a href="${site.whatsappHref}">${esc(site.phoneDisplay)}</a><br>Atención solo por WhatsApp (mensajes). No atendemos llamadas.
</td></tr></table></td></tr></table></body></html>`;
}

export function rows(items: [string, string][]): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;margin:16px 0">${items
    .map(
      ([k, v]) =>
        `<tr><td style="padding:6px 0;color:#545e67;width:40%;vertical-align:top">${esc(k)}</td><td style="padding:6px 0;font-weight:bold">${esc(v)}</td></tr>`,
    )
    .join("")}</table>`;
}

export function textRows(items: [string, string][]): string {
  return items.map(([k, v]) => `${k}: ${v}`).join("\n");
}

function tripFacts(b: EmailBooking): [string, string][] {
  const date = formatDateLong(b.departure.startsAt);
  const facts: [string, string][] = [
    ["Referencia", b.reference],
    ["Excursión", b.tour.title],
    ["Fecha", date.charAt(0).toUpperCase() + date.slice(1)],
    [
      "Salida",
      formatTime(b.departure.startsAt) +
        (b.departure.endsAt ? ` · regreso aprox. ${formatTime(b.departure.endsAt)}` : ""),
    ],
    ["Viajeros", String(b.travellers)],
    ["Total pagado", `${formatPrice(b.totalCents)} (IVA incluido)`],
  ];
  return facts;
}

/** Same sentence as the product page and the FAQ (owner's rule). */
const CANCELLATION =
  "Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.";

export function confirmationEmail(
  b: EmailBooking,
  urls: { booking: string; calendar: string; passengers?: string; ticketPdf?: string },
  ticket?: { lines: TicketEmailLine[]; wallet?: EmailWallet },
) {
  const facts = tripFacts(b);
  const meeting = ticketMeetingLabel(b.tour);
  const mapsHref = meetingMapHref(b.tour);
  const packing = b.tour.packingList;
  // With the ticket lines, the email shows the e-ticket card itself (times,
  // reference, passengers, meeting point + Maps, wallet); else the old facts table.
  const details = ticket?.lines.length
    ? `${ticket.lines.map((l) => ticketBlock(l, ticket.wallet)).join("")}
${rows([["Total pagado", `${formatPrice(b.cart?.totalCents ?? b.totalCents)} (IVA incluido)`]])}`
    : `${rows(facts)}
<h2 style="font-size:17px;margin:20px 0 6px">Punto de encuentro</h2>
<p style="margin:0 0 12px">${meetingHtml(meeting, mapsHref)}</p>
${emailButton(mapsHref, "Abrir en Google Maps &rarr;", "#003882")}`;
  const html = layout(
    `Reserva confirmada ${b.reference}`,
    `<h1 style="font-size:24px;margin:0 0 6px;letter-spacing:-.3px">¡Reserva confirmada!</h1>
<p style="margin:0">Hola ${esc(b.customerName)}, hemos recibido tu pago. ${ticket?.lines.length ? "Este es tu ticket:" : "Estos son los datos de tu excursión:"}</p>
${details}
${
  packing.length
    ? `<h2 style="font-size:17px;margin:20px 0 6px">Qué llevar</h2><ul style="margin:0;padding-left:20px">${packing
        .map((p) => `<li>${esc(p)}</li>`)
        .join("")}</ul>`
    : ""
}
${
  urls.ticketPdf
    ? `<div style="margin:24px 0 0;padding:16px;border:2px dashed #fcb92c;border-radius:12px;background:#fffaf0">
<p style="margin:0 0 6px;font-weight:bold">Tus tickets van adjuntos en PDF (uno por pasajero)</p>
<p style="margin:0 0 12px">Cada pasajero muestra su ticket, con su nombre y su QR, en el móvil o impreso el día de la excursión.${
        urls.passengers
          ? ` Si quieres, <a href="${urls.passengers}">añade el nombre de cada viajero</a> y te lo reenviamos.`
          : ""
      }</p>
<a href="${urls.ticketPdf}" style="background:#fcb92c;color:#0f1720;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Descargar todos los tickets (PDF)</a></div>`
    : ""
}
<p style="margin:20px 0 0;font-weight:bold">${CANCELLATION}</p>
<p style="margin:24px 0 8px"><a href="${urls.booking}" style="background:#003882;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Ver mi reserva</a></p>
<p style="margin:0"><a href="${urls.calendar}">Añadir al calendario</a></p>`,
  );
  const text = [
    `¡Reserva confirmada!`,
    ``,
    `Hola ${b.customerName}, hemos recibido tu pago.`,
    ``,
    textRows(facts),
    ``,
    `Punto de encuentro: ${meeting === TICKET_MEETING_ES ? meeting.charAt(0).toLowerCase() + meeting.slice(1) : meeting}`,
    `Cómo llegar (Google Maps): ${mapsHref}`,
    ...(packing.length ? [``, `Qué llevar:`, ...packing.map((p) => `- ${p}`)] : []),
    ``,
    ...(urls.ticketPdf
      ? [`Tus tickets (un PDF por pasajero, también adjuntos): ${urls.ticketPdf}`]
      : []),
    ...(urls.passengers ? [`Añadir el nombre de cada viajero: ${urls.passengers}`, ``] : []),
    CANCELLATION,
    ``,
    `Ver mi reserva: ${urls.booking}`,
    `Añadir al calendario: ${urls.calendar}`,
    ``,
    `¿Dudas? Escríbenos por WhatsApp: ${site.phoneDisplay} (solo mensajes, no atendemos llamadas)`,
  ].join("\n");
  return { subject: `Reserva confirmada ${b.reference}: ${b.tour.title}`, html, text };
}

export function ownerAlertEmail(b: EmailBooking, note?: string): EmailContent {
  const facts: [string, string][] = [
    ...tripFacts(b),
    ["Cliente", b.customerName],
    ["Email", b.email],
    ["Teléfono", b.phone ?? "—"],
    ["Comentarios", b.pickupNote || "—"],
  ];
  const heading = note ?? "Nueva reserva pagada";
  return {
    subject: `${heading}: ${b.reference} · ${b.tour.title} · ${b.travellers} pax`,
    html: layout(heading, `<h1 style="font-size:20px;margin:0">${esc(heading)}</h1>${rows(facts)}`),
    text: `${heading}\n\n${textRows(facts)}`,
  };
}

/**
 * Sent when the bank refuses the card. Owner (2026-12-18): link back to the
 * trip page, a second way to pay (Stripe, when its keys are saved) and, at the
 * bottom, WhatsApp support so a card problem never ends the sale.
 */
export function paymentFailedEmail(
  b: EmailBooking,
  urls: { retry: string; stripe?: string | null; tour: string },
): EmailContent {
  const facts: [string, string][] = [
    ["Referencia", b.reference],
    ["Excursión", b.tour.title],
    ["Viajeros", String(b.travellers)],
    ["Total", `${formatPrice(b.totalCents)} (IVA incluido)`],
  ];
  const wa = `${site.whatsappHref}?text=${encodeURIComponent(
    `Hola, tengo un problema con el pago de mi reserva ${b.reference}.`,
  )}`;
  const help =
    "¿Tienes algún problema con tu tarjeta? Escríbenos por WhatsApp y lo solucionamos contigo para que completes la reserva fácilmente.";
  return {
    subject: `No hemos podido cobrar tu reserva ${b.reference}`,
    html: layout(
      "Pago no completado",
      `<h1 style="font-size:22px;margin:0 0 8px">Tu pago no se ha completado</h1>
<p>Hola ${esc(b.customerName)}, el banco no ha autorizado el pago de tu reserva, así que todavía no está confirmada.</p>
${rows(facts)}
<p style="margin:0 0 6px"><a href="${esc(urls.tour)}" style="color:#003882;font-weight:bold">Ver la excursión ${esc(b.tour.title)} &rarr;</a></p>
<p>Puedes intentarlo de nuevo, con la misma u otra tarjeta, mientras queden plazas:</p>
<p style="margin:0 0 10px"><a href="${esc(urls.retry)}" style="background:#003882;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Reintentar el pago</a></p>
${
  urls.stripe
    ? `<p style="margin:0 0 6px">¿Tu banco sigue rechazando la tarjeta? Paga con otra pasarela segura:</p>
<p style="margin:0 0 10px"><a href="${esc(urls.stripe)}" style="background:#635bff;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Pagar con Stripe</a></p>`
    : ""
}
<div style="margin:22px 0 0;padding:16px;border-radius:12px;background:#e8faef;border:1px solid #bfeed1">
<p style="margin:0 0 10px">${help}</p>
<a href="${esc(wa)}" style="background:#25d366;color:#ffffff;padding:11px 16px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">WhatsApp ${esc(site.phoneDisplay)}</a>
</div>`,
    ),
    text: [
      `Tu pago no se ha completado.`,
      ``,
      `Hola ${b.customerName}, el banco no ha autorizado el pago de tu reserva, así que todavía no está confirmada.`,
      ``,
      textRows(facts),
      ``,
      `Ver la excursión: ${urls.tour}`,
      `Reintentar el pago: ${urls.retry}`,
      ...(urls.stripe ? [`Pagar con Stripe: ${urls.stripe}`] : []),
      ``,
      help,
      `WhatsApp: ${site.phoneDisplay} (${wa})`,
    ].join("\n"),
  };
}

export function cancellationEmail(
  b: EmailBooking,
  refunded: boolean,
  scope: "departure" | "booking" = "departure",
): EmailContent {
  const facts: [string, string][] = [
    ["Referencia", b.reference],
    ["Excursión", b.tour.title],
    ["Fecha", formatDateLong(b.departure.startsAt)],
    ...(refunded ? ([["Importe devuelto", formatPrice(b.totalCents)]] as [string, string][]) : []),
  ];
  const refundLine = refunded
    ? "Te hemos devuelto el importe íntegro a la tarjeta con la que pagaste. El banco puede tardar unos días en mostrarlo."
    : "Nos pondremos en contacto contigo para gestionar la devolución.";
  const departure = scope === "departure";
  const title = departure ? "Salida cancelada" : "Reserva cancelada";
  const heading = departure ? "Hemos cancelado esta salida" : "Tu reserva está cancelada";
  const intro = departure
    ? "sentimos comunicarte que la salida de tu reserva se ha cancelado."
    : "te confirmamos que tu reserva se ha cancelado.";
  return {
    subject: `${title}: ${b.tour.title} (${b.reference})`,
    html: layout(
      title,
      `<h1 style="font-size:22px;margin:0 0 8px">${heading}</h1>
<p>Hola ${esc(b.customerName)}, ${intro}</p>
${rows(facts)}
<p>${esc(refundLine)}</p>`,
    ),
    text: `${heading}.\n\nHola ${b.customerName}, ${intro}\n\n${textRows(facts)}\n\n${refundLine}`,
  };
}

export function paymentRequestEmail(b: EmailBooking, payUrl: string): EmailContent {
  const date = formatDateLong(b.departure.startsAt);
  const facts: [string, string][] = [
    ["Referencia", b.reference],
    ["Excursión", b.tour.title],
    ["Fecha", date.charAt(0).toUpperCase() + date.slice(1)],
    ["Viajeros", String(b.travellers)],
    ["Total", formatPrice(b.totalCents)],
  ];
  return {
    subject: `Completa el pago de tu reserva ${b.reference}`,
    html: layout(
      "Pago pendiente",
      `<h1 style="font-size:22px;margin:0 0 8px">Te hemos guardado las plazas</h1>
<p>Hola ${esc(b.customerName)}, para confirmar tu reserva solo falta el pago con tarjeta:</p>
${rows(facts)}
<p><a href="${payUrl}" style="background:#003882;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Pagar la reserva</a></p>`,
    ),
    text: `Te hemos guardado las plazas.\n\nHola ${b.customerName}, para confirmar tu reserva solo falta el pago con tarjeta.\n\n${textRows(facts)}\n\nPagar la reserva: ${payUrl}`,
  };
}

/** How to pay by bank transfer: IBAN, exact amount, the reference as "concepto", deadline. */
export function transferInstructionsEmail(
  b: EmailBooking,
  bank: { iban: string; holder: string; deadline: string | null },
  payUrl: string,
): EmailContent {
  const date = formatDateLong(b.departure.startsAt);
  const total = formatPrice(b.cart?.totalCents ?? b.totalCents);
  const deadline = bank.deadline
    ? new Date(bank.deadline).toLocaleString("es-ES", {
        timeZone: "Europe/Madrid",
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  const pay: [string, string][] = [
    ["Beneficiario", bank.holder],
    ["IBAN", bank.iban],
    ["Importe", total],
    ["Concepto", b.reference],
  ];
  const trip: [string, string][] = [
    ["Excursión", b.tour.title],
    ["Fecha", date.charAt(0).toUpperCase() + date.slice(1)],
    ["Viajeros", String(b.travellers)],
  ];
  const limit = deadline ? `Te guardamos las plazas hasta el ${deadline}.` : "";
  return {
    subject: `Datos para pagar por transferencia tu reserva ${b.reference}`,
    html: layout(
      "Pago por transferencia",
      `<h1 style="font-size:22px;margin:0 0 8px">Ya casi está</h1>
<p>Hola ${esc(b.customerName)}, haz una transferencia con estos datos. <strong>Escribe ${esc(b.reference)} en el concepto</strong>: así sabemos que es tu pago y confirmamos la reserva automáticamente.</p>
${rows(pay)}
<p>${esc(limit)} En cuanto llegue el dinero (normalmente en unas horas) te enviamos el billete por email.</p>
${rows(trip)}
<p><a href="${payUrl}" style="color:#003882">Ver mi reserva o pagar con tarjeta</a></p>`,
    ),
    text: `Ya casi está.\n\nHola ${b.customerName}, haz una transferencia con estos datos y escribe ${b.reference} en el concepto: así confirmamos la reserva automáticamente.\n\n${textRows(pay)}\n\n${limit} En cuanto llegue el dinero te enviamos el billete por email.\n\n${textRows(trip)}\n\nVer mi reserva o pagar con tarjeta: ${payUrl}`,
  };
}

export type TicketEmailLine = {
  reference: string;
  title: string;
  startsAt: string;
  endsAt?: string | null;
  travellers?: number;
  /** What this trip cost; shown with "IVA incluido". */
  totalCents?: number;
  meetingPoint: string | null;
  mapUrl?: string | null;
  /** Absolute URL of the trip's cover photo (header of the ticket). */
  coverUrl?: string | null;
  passengers: { name: string }[];
  /** Each passenger's own ticket PDF (same order as `passengers`). */
  passengerPdfs?: string[];
};

/** Wallet buttons in the email: which ones exist and the link of each ticket. */
export type EmailWallet = {
  apple: boolean;
  google: boolean;
  href: (kind: "apple" | "google", reference: string) => string;
};

const BOARDING_MINUTES = 15;
const cap = (v: string) => v.charAt(0).toUpperCase() + v.slice(1);

/** Bulletproof pill button (works in Gmail, Apple Mail and Outlook). */
function emailButton(
  href: string,
  label: string,
  bg: string,
  fg = "#ffffff",
  full = false,
): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" ${full ? 'width="100%" ' : ""}style="border-collapse:separate"><tr><td align="center" bgcolor="${bg}" style="border-radius:999px;background:${bg}">
<a href="${esc(href)}" target="_blank" style="display:${full ? "block" : "inline-block"};padding:13px 22px;font-size:15px;font-weight:bold;color:${fg};text-decoration:none;border-radius:999px">${label}</a>
</td></tr></table>`;
}

/**
 * One trip as an e-ticket card: photo header with the title and date, the
 * boarding / departure / return times, reference and passengers, then the
 * meeting point with the Google Maps button and the wallet buttons.
 */
/** The meeting point for an email, with "este punto de Google Maps" linked to the pin. */
function meetingHtml(meeting: string, maps: string, color = "#003882") {
  if (meeting !== TICKET_MEETING_ES) return esc(meeting);
  return `${esc(TICKET_MEETING_BEFORE)}<a href="${esc(maps)}" style="color:${color};text-decoration:underline">${esc(TICKET_MEETING_LINK)}</a>${esc(TICKET_MEETING_AFTER)}`;
}

export function ticketBlock(l: TicketEmailLine, wallet?: EmailWallet): string {
  const meeting = ticketMeetingLabel(l);
  const maps = meetingMapHref(l);
  const boarding = new Date(Date.parse(l.startsAt) - BOARDING_MINUTES * 60_000).toISOString();
  const times: [string, string, boolean][] = [
    ["Embarque", formatTime(boarding), true],
    ["Salida", formatTime(l.startsAt), false],
    ...(l.endsAt
      ? [["Regreso", `~${formatTime(l.endsAt)}`, false] as [string, string, boolean]]
      : []),
  ];
  const photo = l.coverUrl && /^https:\/\//.test(l.coverUrl) ? l.coverUrl : null;
  const hero = `<td ${photo ? `background="${esc(photo)}" ` : ""}bgcolor="#04224b" style="border-radius:20px 20px 0 0;background-color:#04224b;${
    photo
      ? `background-image:linear-gradient(180deg,rgba(4,34,75,.15),rgba(4,34,75,.92)),url('${esc(photo)}');background-size:cover;background-position:center;`
      : ""
  }padding:0">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td style="padding:18px 22px 0" align="right">
<span style="display:inline-block;background:#fcb92c;color:#0f1720;font-size:11px;font-weight:bold;letter-spacing:1px;padding:5px 11px;border-radius:999px">E-TICKET</span>
</td></tr><tr><td style="padding:${photo ? "72px" : "18px"} 22px 20px;color:#ffffff">
<div style="font-size:23px;line-height:1.2;font-weight:bold;color:#ffffff">${esc(l.title)}</div>
<div style="font-size:14px;margin-top:6px;color:#ffffff;opacity:.92"><span style="color:#fcb92c">&#9679;</span>&nbsp; ${esc(cap(formatDateLong(l.startsAt)))}</div>
</td></tr></table></td>`;
  const timeCells = times
    .map(
      ([k, v, accent]) =>
        `<td align="center" width="${Math.floor(100 / times.length)}%" style="padding:0 4px"><div style="background:${accent ? "#fcb92c" : "#f3f6fa"};border-radius:14px;padding:10px 4px">
<div style="font-size:10px;font-weight:bold;letter-spacing:.8px;color:${accent ? "#0f1720" : "#545e67"};text-transform:uppercase">${k}</div>
<div style="font-size:21px;font-weight:bold;color:#0f1720;margin-top:2px">${v}</div></div></td>`,
    )
    .join("");
  const pax = l.passengers
    .map(
      (p, i) =>
        `<tr><td style="padding:5px 8px 5px 0;color:#8a949c;font-size:12px;font-weight:bold;width:20px">${String(i + 1).padStart(2, "0")}</td><td style="padding:5px 0;font-size:14px;font-weight:bold;color:#0f1720">${esc(p.name)}</td>${
          l.passengerPdfs?.[i]
            ? `<td align="right" style="padding:5px 0 5px 8px;white-space:nowrap"><a href="${esc(l.passengerPdfs[i])}" style="display:inline-block;background:#fcb92c;color:#0f1720;font-size:12px;font-weight:bold;text-decoration:none;padding:6px 12px;border-radius:999px">Ticket ${i + 1} (PDF)</a></td>`
            : ""
        }</tr>`,
    )
    .join("");
  // One wallet button per row, full width: they read well on phones too.
  const walletRow = (kind: "apple" | "google", name: string) =>
    `<tr><td style="padding:0 0 8px">${emailButton(wallet!.href(kind, l.reference), `A&ntilde;adir a ${name}`, "#000000", "#ffffff", true)}</td></tr>`;
  const walletButtons =
    wallet && (wallet.apple || wallet.google)
      ? `<tr><td style="padding:0 22px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${
          wallet.apple ? walletRow("apple", "Apple Wallet") : ""
        }${wallet.google ? walletRow("google", "Google Wallet") : ""}</table></td></tr>`
      : "";
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;border-collapse:separate;border-radius:20px;background:#ffffff;box-shadow:0 12px 30px -12px rgba(4,34,75,.35);border:1px solid #e5eaee">
<tr>${hero}</tr>
<tr><td style="padding:18px 18px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${timeCells}</tr></table></td></tr>
<tr><td style="padding:0 22px"><div style="border-top:2px dashed #d5dbe1;height:0;line-height:0">&nbsp;</div></td></tr>
<tr><td style="padding:16px 22px 6px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
<td valign="top"><div style="font-size:11px;font-weight:bold;letter-spacing:.8px;color:#545e67;text-transform:uppercase">Referencia</div>
<div style="font-size:24px;font-weight:bold;color:#003882;font-family:'SFMono-Regular',Menlo,Consolas,monospace">${esc(l.reference)}</div></td>
<td valign="top" align="right"><div style="font-size:11px;font-weight:bold;letter-spacing:.8px;color:#545e67;text-transform:uppercase">Viajeros</div>
<div style="font-size:24px;font-weight:bold;color:#0f1720">${l.travellers ?? l.passengers.length}</div></td></tr></table></td></tr>
<tr><td style="padding:4px 22px 14px"><div style="font-size:11px;font-weight:bold;letter-spacing:.8px;color:#545e67;text-transform:uppercase;margin-bottom:4px">Pasajeros</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${pax}</table>
<div style="font-size:12px;color:#545e67;margin-top:8px">Cada pasajero tiene su propio ticket con su nombre y su código QR (PDF adjuntos, uno por persona). Llega ${BOARDING_MINUTES} minutos antes.</div></td></tr>
<tr><td style="padding:0 22px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
${
  l.totalCents !== undefined
    ? `<td valign="top" width="50%" style="padding-right:6px"><div style="background:#f3f6fa;border-radius:14px;padding:12px 14px">
<div style="font-size:11px;font-weight:bold;letter-spacing:.8px;color:#545e67;text-transform:uppercase">Precio total</div>
<div style="font-size:19px;font-weight:bold;color:#0f1720">${formatPrice(l.totalCents)}</div>
<div style="font-size:12px;font-weight:bold;color:#008234">IVA incluido</div></div></td>`
    : ""
}
<td valign="top" style="padding-left:${l.totalCents !== undefined ? 6 : 0}px"><a href="${esc(site.whatsappHref)}" style="display:block;background:#e8faef;border-radius:14px;padding:12px 14px;text-decoration:none;border:1px solid #bfeed1">
<div style="font-size:11px;font-weight:bold;letter-spacing:.8px;color:#545e67;text-transform:uppercase">&iquest;Dudas? WhatsApp</div>
<div style="font-size:17px;font-weight:bold;color:#0f1720;white-space:nowrap">${esc(site.phoneDisplay)}</div>
<div style="font-size:12px;color:#128c4a">Solo mensajes</div></a></td>
</tr></table></td></tr>
<tr><td style="padding:0 22px 18px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef3fa;border-radius:16px"><tr><td style="padding:16px 18px">
<div style="font-size:11px;font-weight:bold;letter-spacing:.8px;color:#003882;text-transform:uppercase">&#128205; Punto de encuentro</div>
<div style="font-size:15px;font-weight:bold;color:#0f1720;margin:6px 0 14px;line-height:1.4">${meetingHtml(meeting, maps)}</div>
${emailButton(maps, "Abrir en Google Maps &rarr;", "#003882", "#ffffff", true)}
</td></tr></table></td></tr>
${walletButtons}
</table>`;
}

/** The e-ticket email: the PDF goes as an attachment, plus a link to the web ticket. */
export function ticketEmail(
  b: EmailBooking,
  lines: TicketEmailLine[],
  urls: { ticket: string; pdf: string },
  wallet?: EmailWallet,
): EmailContent {
  const blocks = lines.map((l) => ticketBlock(l, wallet)).join("");
  const html = layout(
    `Tu ticket ${b.reference}`,
    `<h1 style="font-size:24px;margin:0 0 6px;letter-spacing:-.3px">Aquí tienes tu ticket</h1>
<p style="margin:0;color:#3d4650">Hola ${esc(b.customerName)}, te adjuntamos un ticket en PDF para cada pasajero, con su nombre y su QR. Cada uno lo muestra en el móvil o impreso el día de la excursión.</p>
${blocks}
${emailButton(urls.pdf, "Descargar todos los tickets (PDF)", "#fcb92c", "#0f1720", true)}
<p style="margin:14px 0 0;text-align:center"><a href="${esc(urls.ticket)}" style="color:#003882;font-weight:bold">Ver o editar el ticket en la web</a></p>`,
  );
  const text = [
    `Aquí tienes tu ticket`,
    ``,
    `Hola ${b.customerName}, te adjuntamos un ticket en PDF para cada pasajero, con su nombre y su QR.`,
    ``,
    ...lines.flatMap((l) => ticketText(l, wallet)),
    `Descargar todos los tickets (PDF): ${urls.pdf}`,
    `Ver o editar el ticket: ${urls.ticket}`,
    ``,
    `¿Dudas? Escríbenos por WhatsApp: ${site.phoneDisplay} (solo mensajes, no atendemos llamadas)`,
  ].join("\n");
  return { subject: `Tu ticket ${b.reference}: ${b.tour.title}`, html, text };
}

/** Plain-text version of a ticket block. */
export function ticketText(l: TicketEmailLine, wallet?: EmailWallet): string[] {
  const meeting = ticketMeetingLabel(l);
  const maps = meetingMapHref(l);
  const boarding = new Date(Date.parse(l.startsAt) - BOARDING_MINUTES * 60_000).toISOString();
  return [
    `${l.title} · ${formatDateLong(l.startsAt)}`,
    `Embarque ${formatTime(boarding)} · Salida ${formatTime(l.startsAt)}${l.endsAt ? ` · Regreso aprox. ${formatTime(l.endsAt)}` : ""}`,
    `Referencia: ${l.reference}`,
    ...(l.totalCents !== undefined
      ? [`Precio total: ${formatPrice(l.totalCents)} (IVA incluido)`]
      : []),
    `WhatsApp: ${site.phoneDisplay} (solo mensajes)`,
    `Punto de encuentro: ${meeting === TICKET_MEETING_ES ? meeting.charAt(0).toLowerCase() + meeting.slice(1) : meeting}`,
    `Cómo llegar (Google Maps): ${maps}`,
    ...l.passengers.map((p, i) =>
      l.passengerPdfs?.[i]
        ? `Ticket ${i + 1} - ${p.name}: ${l.passengerPdfs[i]}`
        : `Pasajero ${i + 1}: ${p.name}`,
    ),
    ...(wallet?.apple ? [`Añadir a Apple Wallet: ${wallet.href("apple", l.reference)}`] : []),
    ...(wallet?.google ? [`Añadir a Google Wallet: ${wallet.href("google", l.reference)}`] : []),
    ``,
  ];
}

/**
 * Sent the day after the trip: thanks plus the Google review link. One button, no
 * incentive (Google forbids rewarding reviews).
 */
export function reviewRequestEmail(b: EmailBooking, reviewUrl: string): EmailContent {
  const first = b.customerName.trim().split(/\s+/)[0] || b.customerName;
  return {
    subject: `¿Qué tal ${b.tour.title}? Tu opinión nos ayuda mucho`,
    html: layout(
      "¿Qué tal la excursión?",
      `<h1 style="font-size:22px;margin:0 0 8px">¡Gracias por venir, ${esc(first)}!</h1>
<p>Esperamos que disfrutaras de <strong>${esc(b.tour.title)}</strong>.</p>
<p>Somos una agencia pequeña de Barcelona y las reseñas en Google son lo que más nos ayuda a que otros viajeros nos encuentren. Solo te llevará 30 segundos.</p>
<p><a href="${esc(reviewUrl)}" style="background:#003882;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Dejar una reseña en Google</a></p>
<p style="color:#545e67;font-size:13px">Thanks for travelling with us! If you have 30 seconds, a Google review helps us a lot. · Merci ! Un avis Google nous aide beaucoup. · Grazie! Una recensione su Google ci aiuta molto.</p>
<p>Si algo no fue como esperabas, responde a este email y nos lo cuentas.</p>`,
    ),
    text: `¡Gracias por venir, ${first}!\n\nEsperamos que disfrutaras de ${b.tour.title}. Las reseñas en Google son lo que más nos ayuda a que otros viajeros nos encuentren. Solo te llevará 30 segundos:\n${reviewUrl}\n\nThanks for travelling with us! A Google review helps us a lot.\n\nSi algo no fue como esperabas, responde a este email y nos lo cuentas.`,
  };
}
