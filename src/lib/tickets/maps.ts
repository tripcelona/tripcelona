import { site } from "@/lib/site";
import {
  MEETING_PIN_URL,
  MEETING_PLACE_ES,
  TICKET_MEETING_ES,
  isCatalunyaPoint,
} from "@/lib/tours/meeting-place";

/**
 * Where the "Abrir en Google Maps" button of a ticket goes: the approved pin
 * when the trip leaves from Plaça de Catalunya, else the trip's own Maps link
 * (Admin > Excursión > enlace del mapa), else a Maps search for the meeting
 * point text.
 */
export function meetingMapHref(line: { mapUrl?: string | null; meetingPoint: string | null }) {
  if (isCatalunyaPoint(line.meetingPoint)) return MEETING_PIN_URL;
  const url = line.mapUrl?.trim();
  if (url && /^https:\/\/\S+$/.test(url)) return url;
  if (line.meetingPoint?.trim())
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(line.meetingPoint.trim())}`;
  return site.meetingPointMapHref;
}

/** The ticket sentence (PDF, emails): the square + "este punto de Google Maps", or the trip's own text. */
export const ticketMeetingLabel = (line: { meetingPoint: string | null }) =>
  isCatalunyaPoint(line.meetingPoint) ? TICKET_MEETING_ES : meetingText(line);

/** The meeting point text of a ticket line. */
export const meetingText = (line: { meetingPoint: string | null }) =>
  line.meetingPoint?.trim() || site.meetingPoint;

/** What a Spanish ticket shows: "Barcelona al lado de Plaça de Catalunya", or the trip's own text. */
export const meetingLabel = (line: { meetingPoint: string | null }) =>
  isCatalunyaPoint(line.meetingPoint) ? MEETING_PLACE_ES : meetingText(line);

/**
 * Coordinates when the Maps link carries them (…?q=41.39,2.18 or …/@41.39,2.18,17z).
 * Short links (maps.app.goo.gl) carry none. Used for Apple Wallet's lock-screen hint.
 */
export function mapCoordinates(url: string | null): { latitude: number; longitude: number } | null {
  if (!url) return null;
  const m = url.match(/(?:[?&](?:q|query|ll)=|@)(-?\d{1,2}\.\d+),\s*(-?\d{1,3}\.\d+)/);
  if (!m) return null;
  const latitude = Number(m[1]);
  const longitude = Number(m[2]);
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

/** The default meeting point: the bus stop next to Plaça de Catalunya. */
export const DEFAULT_MEETING_COORDS = { latitude: 41.387, longitude: 2.1701 };
