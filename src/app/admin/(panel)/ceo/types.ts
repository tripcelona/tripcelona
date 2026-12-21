import { formatPrice } from "@/lib/tours/format";
import type { CeoCosts, Dep, DepEconomics } from "@/lib/admin/ceo";

export type CeoBooking = {
  id: string;
  departure_id: string;
  status: "pending" | "paid" | "cancelled" | "refunded";
  total_cents: number;
  travellers: number;
  email: string;
  created_at: string;
  attribution: unknown;
  passengers_completed_at: string | null;
  checkedIn: number;
  travellerRows: number;
};

export type CeoData = {
  now: number;
  costs: CeoCosts;
  deps: Dep[];
  econ: DepEconomics[];
  bookings: CeoBooking[];
  payments: {
    booking_id: string;
    provider: string;
    status: "pending" | "succeeded" | "failed" | "refunded";
    amount_cents: number;
    refunded_cents: number;
    created_at: string;
  }[];
  reviews: { tour_id: string | null; rating: number | null }[];
  tours: { id: string; title: string; status: string; price_from_cents: number | null }[];
  leads: { source: string; status: string; created_at: string }[];
  requests: { status: string; group_size: number | null; created_at: string }[];
};

export const dayFmt = (iso: string) =>
  new Intl.DateTimeFormat("es-ES", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "Europe/Madrid",
  }).format(new Date(iso));

/** Whole euros: a CEO view does not need cents. */
export const euro = (cents: number) => formatPrice(Math.round(cents / 100) * 100);
