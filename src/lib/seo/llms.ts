import type { TourSummary } from "@/lib/tours/types";

/** Owner's cancellation rule (same sentence as the product page and the e-ticket). */
export const LLMS_CANCELLATION =
  "Cancelación gratuita hasta 14 días antes del viaje. Después, no podemos devolverte el dinero.";

const madrid = (iso: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("es-ES", { timeZone: "Europe/Madrid", ...opts }).format(new Date(iso));

function duration(min: number | null): string {
  if (!min) return "";
  const h = Math.floor(min / 60);
  const m = min % 60;
  return ` Duración: ${h} h${m ? ` ${m} min` : ""}.`;
}

/** Next bookable date, e.g. " Próxima salida: domingo, 3 de enero de 2027, 08:00–21:30 (54 plazas, 25 libres)." */
function nextDeparture(t: TourSummary): string {
  const d = t.departures.find((x) => x.status === "open" && x.seatsLeft > 0);
  if (!d) return " Nuevas fechas próximamente.";
  const day = madrid(d.startsAt, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const from = madrid(d.startsAt, { hour: "2-digit", minute: "2-digit", hour12: false });
  const to = d.endsAt
    ? `–${madrid(d.endsAt, { hour: "2-digit", minute: "2-digit", hour12: false })}`
    : "";
  return ` Próxima salida: ${day}, ${from}${to} (${d.seatsLeft} plazas libres).`;
}

/** One llms.txt line per published tour, with the facts AI answers need. */
export function llmsTourLine(t: TourSummary, base: string): string {
  const price =
    t.priceFromCents == null ? "" : ` ${Math.round(t.priceFromCents / 100)} € / persona.`;
  return `- [${t.title}](${base}/excursiones/${t.slug}): ${t.area ?? "Cataluña"}.${price}${nextDeparture(t)}${duration(t.durationMinutes)}${t.summary ? ` ${t.summary}` : ""}`;
}
