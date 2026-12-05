import { site } from "@/lib/site";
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
  tour: { slug: string; title: string; meetingPoint: string | null; packingList: string[] };
};

export type EmailContent = { subject: string; html: string; text: string };
export type EmailKind =
  | "confirmation"
  | "owner_alert"
  | "payment_failed"
  | "payment_request"
  | "cancellation"
  | "ticket"
  | "review_request";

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
    ["Total pagado", formatPrice(b.totalCents)],
  ];
  return facts;
}

export function confirmationEmail(
  b: EmailBooking,
  urls: { booking: string; calendar: string; passengers?: string; ticketPdf?: string },
) {
  const facts = tripFacts(b);
  const meeting = b.tour.meetingPoint ?? site.meetingPoint;
  const packing = b.tour.packingList;
  const html = layout(
    `Reserva confirmada ${b.reference}`,
    `<h1 style="font-size:22px;margin:0 0 8px">¡Reserva confirmada!</h1>
<p>Hola ${esc(b.customerName)}, hemos recibido tu pago. Estos son los datos de tu excursión:</p>
${rows(facts)}
<h2 style="font-size:17px;margin:20px 0 6px">Punto de encuentro</h2>
<p style="margin:0">${esc(meeting)}</p>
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
<p style="margin:0 0 6px;font-weight:bold">Tu ticket va adjunto en PDF</p>
<p style="margin:0 0 12px">Muéstralo en el móvil o impreso el día de la excursión.${
        urls.passengers
          ? ` Si quieres, <a href="${urls.passengers}">añade el nombre de cada viajero</a> y te lo reenviamos.`
          : ""
      }</p>
<a href="${urls.ticketPdf}" style="background:#fcb92c;color:#0f1720;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Descargar ticket (PDF)</a></div>`
    : ""
}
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
    `Punto de encuentro: ${meeting}`,
    ...(packing.length ? [``, `Qué llevar:`, ...packing.map((p) => `- ${p}`)] : []),
    ``,
    ...(urls.ticketPdf ? [`Tu ticket (PDF, también adjunto): ${urls.ticketPdf}`] : []),
    ...(urls.passengers ? [`Añadir el nombre de cada viajero: ${urls.passengers}`, ``] : []),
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

export function paymentFailedEmail(b: EmailBooking, retryUrl: string): EmailContent {
  const facts: [string, string][] = [
    ["Referencia", b.reference],
    ["Excursión", b.tour.title],
    ["Viajeros", String(b.travellers)],
    ["Total", formatPrice(b.totalCents)],
  ];
  return {
    subject: `No hemos podido cobrar tu reserva ${b.reference}`,
    html: layout(
      "Pago no completado",
      `<h1 style="font-size:22px;margin:0 0 8px">Tu pago no se ha completado</h1>
<p>Hola ${esc(b.customerName)}, el banco no ha autorizado el pago de tu reserva, así que todavía no está confirmada.</p>
${rows(facts)}
<p>Puedes intentarlo de nuevo con otra tarjeta mientras queden plazas:</p>
<p><a href="${retryUrl}" style="background:#003882;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Reintentar el pago</a></p>`,
    ),
    text: `Tu pago no se ha completado.\n\nHola ${b.customerName}, el banco no ha autorizado el pago de tu reserva, así que todavía no está confirmada.\n\n${textRows(facts)}\n\nReintentar el pago: ${retryUrl}`,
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

export type TicketEmailLine = {
  reference: string;
  title: string;
  startsAt: string;
  meetingPoint: string | null;
  passengers: { name: string }[];
};

/** The e-ticket email: the PDF goes as an attachment, plus a link to the web ticket. */
export function ticketEmail(
  b: EmailBooking,
  lines: TicketEmailLine[],
  urls: { ticket: string; pdf: string },
): EmailContent {
  const blocks = lines
    .map((l) => {
      const date = formatDateLong(l.startsAt);
      return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0;border:1px solid #e5eaee;border-radius:12px;border-collapse:separate">
<tr><td style="background:#003882;color:#ffffff;padding:14px 18px;border-radius:12px 12px 0 0">
<span style="display:inline-block;background:#fcb92c;color:#0f1720;font-size:11px;font-weight:bold;padding:3px 8px;border-radius:999px">E-TICKET</span>
<div style="font-size:18px;font-weight:bold;margin-top:8px">${esc(l.title)}</div>
<div style="font-size:14px;opacity:.9">${esc(date.charAt(0).toUpperCase() + date.slice(1))} · ${esc(formatTime(l.startsAt))}</div>
</td></tr>
<tr><td style="border-top:2px dashed #d5dbe1;padding:14px 18px">
<div style="font-size:12px;color:#545e67;text-transform:uppercase;font-weight:bold">Referencia</div>
<div style="font-size:18px;font-weight:bold;color:#003882">${esc(l.reference)}</div>
<div style="font-size:12px;color:#545e67;text-transform:uppercase;font-weight:bold;margin-top:10px">Punto de encuentro</div>
<div>${esc(l.meetingPoint ?? site.meetingPoint)}</div>
<div style="font-size:12px;color:#545e67;text-transform:uppercase;font-weight:bold;margin-top:10px">Pasajeros</div>
<ol style="margin:4px 0 0;padding-left:20px">${l.passengers.map((p) => `<li>${esc(p.name)}</li>`).join("")}</ol>
</td></tr></table>`;
    })
    .join("");
  const html = layout(
    `Tu ticket ${b.reference}`,
    `<h1 style="font-size:22px;margin:0 0 8px">Aquí tienes tu ticket</h1>
<p>Hola ${esc(b.customerName)}, te adjuntamos el ticket en PDF. Muéstralo en el móvil o impreso el día de la excursión.</p>
${blocks}
<p style="margin:24px 0 8px"><a href="${urls.pdf}" style="background:#003882;color:#ffffff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:bold;display:inline-block">Descargar ticket (PDF)</a></p>
<p style="margin:0"><a href="${urls.ticket}">Ver o editar el ticket en la web</a></p>`,
  );
  const text = [
    `Aquí tienes tu ticket`,
    ``,
    `Hola ${b.customerName}, te adjuntamos el ticket en PDF. Muéstralo en el móvil o impreso el día de la excursión.`,
    ``,
    ...lines.flatMap((l) => [
      `${l.title} · ${formatDateLong(l.startsAt)} · ${formatTime(l.startsAt)}`,
      `Referencia: ${l.reference}`,
      `Punto de encuentro: ${l.meetingPoint ?? site.meetingPoint}`,
      `Pasajeros: ${l.passengers.map((p) => p.name).join(", ")}`,
      ``,
    ]),
    `Descargar ticket (PDF): ${urls.pdf}`,
    `Ver o editar el ticket: ${urls.ticket}`,
    ``,
    `¿Dudas? Escríbenos por WhatsApp: ${site.phoneDisplay} (solo mensajes, no atendemos llamadas)`,
  ].join("\n");
  return { subject: `Tu ticket ${b.reference}: ${b.tour.title}`, html, text };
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
