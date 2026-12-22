import { siteUrl } from "@/lib/seo/site-url";

/**
 * What the e-ticket QR holds: the staff check-in page of that booking. The
 * page needs a staff login, so the (sequential) reference is enough. Since
 * 2026-12-22 every passenger has their own ticket: `passenger` (1-based seat
 * number) is added as `?p=N`, so scanning boards only that person.
 */
export const checkinUrl = (reference: string, passenger?: number) =>
  `${siteUrl()}/admin/billetes/${encodeURIComponent(reference)}${passenger ? `?p=${passenger}` : ""}`;

export const isReference = (v: string) => /^TC-\d{4}-\d{3,8}$/.test(v);

/** Where a passenger's own PDF is downloaded (1-based seat number). */
export const passengerPdfPath = (bookingId: string, reference: string, passenger: number) =>
  `/reservar/ticket/pdf?id=${bookingId}&ref=${encodeURIComponent(reference)}&p=${passenger}`;
