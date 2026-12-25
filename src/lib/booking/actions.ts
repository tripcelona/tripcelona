"use server";

import { redirect } from "next/navigation";
import { isLocale, localizePath } from "@/lib/i18n/config";
import { isPickableMethod } from "@/lib/payments/config";

const pendingPath = (form: FormData, id: string) => {
  const raw = String(form.get("locale") ?? "");
  // The payment method picked on the checkout is the only one the pay step
  // shows (owner, 2026-12-25: Bizum -> only Bizum, PayPal -> only PayPal).
  const picked = form.get("metodo");
  const method = isPickableMethod(picked) ? `&metodo=${picked}` : "";
  return localizePath(`/reservar/pendiente?id=${id}${method}`, isLocale(raw) ? raw : "es");
};
import { readAttribution } from "@/lib/tracking/attribution-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { readCheckoutPassengers, saveCheckoutPassengers } from "./checkout-passengers";
import { createPendingBooking, createPendingCart } from "./create";
import {
  cartCheckoutSchema,
  checkoutSchema,
  fieldErrors,
  type CartCheckoutState,
  type CheckoutField,
  type CheckoutState,
} from "./schema";

function echo(form: FormData): Partial<Record<CheckoutField, string>> {
  const keys: CheckoutField[] = [
    "departureId",
    "travellers",
    "name",
    "email",
    "phone",
    "pickupNote",
  ];
  return Object.fromEntries(keys.map((k) => [k, String(form.get(k) ?? "")]));
}

/**
 * Validates checkout, then hands over to createPendingBooking (server price,
 * atomic seat hold, pending booking). Payment continues on the pending page.
 */
export async function startCheckout(_prev: CheckoutState, form: FormData): Promise<CheckoutState> {
  // One block per seat (owner, 2026-12-25): passenger 1 is the buyer.
  const pax = readCheckoutPassengers(form, Number(form.get("travellers")) || 1);
  const buyerName = `${pax.passengers[0].first} ${pax.passengers[0].last}`.trim();
  const parsed = checkoutSchema.safeParse({ ...Object.fromEntries(form), name: buyerName });
  const paxErrors = Object.keys(pax.errors).length > 0;
  if (!parsed.success || paxErrors) {
    // A filled honeypot gets the same generic answer as any invalid form.
    const rest = parsed.success ? {} : fieldErrors(parsed.error);
    delete rest.name;
    return {
      status: "error",
      message: "Revisa los campos marcados.",
      fieldErrors: { ...rest, ...pax.errors },
      values: { ...echo(form), ...pax.values },
    };
  }
  const input = parsed.data;

  const result = await createPendingBooking({
    departureId: input.departureId,
    travellers: input.travellers,
    name: input.name,
    email: input.email,
    phone: input.phone,
    pickupNote: input.pickupNote,
    attribution: await readAttribution(),
  });
  if (!result.ok) {
    return {
      status: "error",
      message: result.message,
      fieldErrors:
        result.reason === "not_enough_seats"
          ? { travellers: `Quedan ${result.seatsLeft} plazas.` }
          : {},
      values: { ...echo(form), ...pax.values },
    };
  }
  await saveCheckoutPassengers(
    [{ id: result.bookingId, travellers: input.travellers }],
    pax.passengers,
    input.phone,
  );

  // Unguessable id in the URL (references are sequential).
  redirect(pendingPath(form, result.bookingId));
}

/**
 * Cart checkout: one pending booking per excursion, all held and paid in one
 * payment (createPendingCart is all-or-nothing). Single-line carts are
 * ordinary bookings.
 */
export async function startCartCheckout(
  _prev: CartCheckoutState,
  form: FormData,
): Promise<CartCheckoutState> {
  const values = Object.fromEntries(
    (["name", "email", "phone", "pickupNote"] as CheckoutField[]).map((k) => [
      k,
      String(form.get(k) ?? ""),
    ]),
  );
  // The same group on every trip: as many blocks as the biggest line.
  let seats = 1;
  try {
    const raw = JSON.parse(String(form.get("items") ?? "[]")) as { travellers?: number }[];
    seats = Math.max(1, ...raw.map((i) => Number(i.travellers) || 1));
  } catch {
    // invalid items: the schema below reports it
  }
  const pax = readCheckoutPassengers(form, seats);
  const buyerName = `${pax.passengers[0].first} ${pax.passengers[0].last}`.trim();
  const parsed = cartCheckoutSchema.safeParse({ ...Object.fromEntries(form), name: buyerName });
  if (!parsed.success || Object.keys(pax.errors).length) {
    const errs = parsed.success ? {} : fieldErrors(parsed.error as never);
    delete errs.name;
    return {
      status: "error",
      message:
        (!parsed.success && parsed.error.issues.find((i) => i.path[0] === "items")?.message) ||
        "Revisa los campos marcados.",
      fieldErrors: { ...errs, ...pax.errors },
      values: { ...values, ...pax.values },
    };
  }
  const { items, name, email, phone, pickupNote } = parsed.data;
  const result = await createPendingCart(items, {
    name,
    email,
    phone,
    pickupNote,
    attribution: await readAttribution(),
  });
  if (!result.ok) {
    return {
      status: "error",
      message: result.message,
      fieldErrors: {},
      values: { ...values, ...pax.values },
    };
  }
  const { data: made } = await createAdminClient()
    .from("bookings")
    .select("id, travellers")
    .in("id", result.bookingIds);
  await saveCheckoutPassengers(made ?? [], pax.passengers, phone);
  redirect(pendingPath(form, result.anchorBookingId));
}
