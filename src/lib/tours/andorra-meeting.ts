/*
 * Andorra's approved meeting-point pin (owner, 2026-12-22). Only the Andorra
 * page header, its 08:00 programme row and its "Ver en Google Maps" button,
 * the shared footer and the Spanish Andorra ticket PDF use it; every other
 * trip keeps its own Maps link from the database.
 */
export const ANDORRA_SLUG = "andorra-la-vella-mercado-de-navidad";

/** The pin the owner approved: the stop next to Plaça de Catalunya. */
export const MEETING_PIN_URL = "https://maps.app.goo.gl/nRZgBygdwfnp9C188";

export const isAndorra = (slug: string) => slug === ANDORRA_SLUG;

/**
 * Dotted underline 4 px under the text. The vertical padding of the inline
 * link makes it easier to tap with a finger without moving the surrounding
 * text.
 */
export const placeLinkClass =
  "py-2 underline decoration-dotted underline-offset-4 hover:decoration-solid";

/** Stands in for {place} so a translated sentence can be split around the link. */
export const PLACE_MARK = "\u0000";

/** A translated sentence filled with PLACE_MARK -> [before, after]. */
export function splitAtPlace(text: string): [string, string] {
  const [before = "", after = ""] = text.split(PLACE_MARK);
  return [before, after];
}
