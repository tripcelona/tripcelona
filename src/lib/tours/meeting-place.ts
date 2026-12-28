/*
 * The departure point every trip shares (owner, 2026-12-27: next to Plaça
 * Universitat, replaces Plaça de Catalunya; same pin): shown as
 * "Barcelona al lado de Plaça Universitat", with "Barcelona" plain and the
 * rest linking to the approved Google Maps pin. A trip whose meeting point
 * names another place keeps its own text and Maps link.
 */

/** The pin the owner approved: the stop next to Plaça Universitat. */
export const MEETING_PIN_URL = "https://maps.app.goo.gl/JuBLKRHmNVG1vNiR7";

/** The square's name, the same in every language; gets the dotted underline. */
export const SQUARE = "Plaça Universitat";

/** Spanish text for places without translations (ticket PDF, emails). */
export const MEETING_PLACE_ES = "Barcelona al lado de Plaça Universitat";

/**
 * The ticket's meeting point sentence (owner, 2026-12-23): no street or
 * business name, only the square and the pin. "este punto de Google Maps"
 * carries the link in the email.
 */
export const TICKET_MEETING_BEFORE = "Junto a Plaça Universitat, en ";
export const TICKET_MEETING_LINK = "este punto de Google Maps";
export const TICKET_MEETING_AFTER = ". Llega 15 minutos antes.";
export const TICKET_MEETING_ES = `${TICKET_MEETING_BEFORE}${TICKET_MEETING_LINK}${TICKET_MEETING_AFTER}`;

/** True when a meeting point (any language) is the stop next to Plaça Universitat. */
export const isDefaultPoint = (text: string | null | undefined) =>
  !text?.trim() || text.includes(SQUARE);

/** Where a meeting point's Maps link goes. */
export const meetingPlaceHref = (text: string | null | undefined, own: string) =>
  isDefaultPoint(text) ? MEETING_PIN_URL : own;

/** Stands in for {place} so a translated sentence can be split around the link. */
export const PLACE_MARK = "\u0000";

/** A translated sentence filled with PLACE_MARK -> [before, after]. */
export function splitAtPlace(text: string): [string, string] {
  const [before = "", after = ""] = text.split(PLACE_MARK);
  return [before, after];
}
