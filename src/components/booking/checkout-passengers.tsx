"use client";

import type { ReactNode } from "react";
import { useT } from "@/components/i18n/provider";
import { Input } from "@/components/ui/field";
import { PhoneInput } from "@/components/ui/phone-input";

/**
 * Checkout, before payment (owner, 2026-12-25): one block per seat, so every
 * passenger gets their own ticket with their own name and QR. Passenger 1 is
 * the person booking (name, surname, phone and email required, passed in as
 * `buyer`); passengers 2…n give name and surname, phone optional.
 * Field names: pax_first_{i}, pax_last_{i}, pax_phone_{i} (i from 0).
 */
export function CheckoutPassengers({
  count,
  values,
  errors,
  buyer,
}: {
  count: number;
  values: Record<string, string | undefined>;
  errors: Record<string, string | undefined>;
  /** Passenger 1's phone + email fields. */
  buyer: ReactNode;
}) {
  const t = useT();
  const err = (k: string) => (errors[k] ? t(errors[k]!) : undefined);
  return (
    <ol className="space-y-5">
      {Array.from({ length: Math.max(count, 1) }, (_, i) => (
        <li
          key={i}
          className="grid gap-4 rounded-2xl p-4 ring-1 ring-secondary ring-inset sm:grid-cols-2"
        >
          <p className="flex items-center gap-2 font-semibold text-primary sm:col-span-2">
            <span className="flex size-7 items-center justify-center rounded-full bg-brand-solid text-sm text-white">
              {i + 1}
            </span>
            {i === 0 ? t("Pasajero 1 (tú, quien reserva)") : t("Pasajero {n}", { n: i + 1 })}
          </p>
          <Input
            label={t("Nombre")}
            name={`pax_first_${i}`}
            autoComplete={i === 0 ? "given-name" : "off"}
            required
            defaultValue={values[`pax_first_${i}`]}
            error={err(`pax_first_${i}`)}
          />
          <Input
            label={t("Apellidos")}
            name={`pax_last_${i}`}
            autoComplete={i === 0 ? "family-name" : "off"}
            required
            defaultValue={values[`pax_last_${i}`]}
            error={err(`pax_last_${i}`)}
          />
          {i === 0 ? (
            <div className="grid gap-4 sm:col-span-2">{buyer}</div>
          ) : (
            <div className="sm:col-span-2">
              <PhoneInput
                label={t("Teléfono (opcional)")}
                name={`pax_phone_${i}`}
                autoComplete="off"
                defaultValue={values[`pax_phone_${i}`]}
                error={err(`pax_phone_${i}`)}
              />
            </div>
          )}
        </li>
      ))}
    </ol>
  );
}
