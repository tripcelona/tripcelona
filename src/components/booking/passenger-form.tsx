"use client";

import { useActionState } from "react";
import { useLocale, useT } from "@/components/i18n/provider";
import { FormAlert } from "@/components/forms/form-bits";
import { buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { savePassengers, type PassengerFormState } from "@/lib/booking/passenger-actions";

export type PassengerFormLine = {
  bookingId: string;
  title: string;
  when: string;
  travellers: number;
  passengers: {
    name: string;
    documentId: string | null;
    firstName?: string | null;
    lastName?: string | null;
    phone?: string | null;
  }[];
};

/** A saved full name split for the two fields (rows saved before 2026-12-23). */
function splitName(full: string): [string, string] {
  const i = full.indexOf(" ");
  return i < 0 ? [full, ""] : [full.slice(0, i), full.slice(i + 1)];
}

/**
 * After payment: first name, surname, phone (required for the booker) and optional ID document per
 * traveller, so each one gets their own ticket and QR (owner, 2026-12-23).
 * Saving emails the tickets and opens them; the same form edits them later.
 */
export function PassengerForm({
  bookingId,
  customerName,
  customerPhone = null,
  lines,
  editing = false,
}: {
  bookingId: string;
  customerName: string;
  /** The booker's phone from checkout: prefills passenger 1's phone. */
  customerPhone?: string | null;
  lines: PassengerFormLine[];
  editing?: boolean;
}) {
  const t = useT();
  const locale = useLocale();
  const [state, action, pending] = useActionState<PassengerFormState, FormData>(savePassengers, {
    status: "idle",
  });
  const values = state.values ?? {};
  const errors = state.errors ?? {};

  return (
    <form action={action} className="space-y-6" noValidate>
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="locale" value={locale} />
      {state.status === "error" && state.message && <FormAlert message={state.message} />}
      {lines.map((line, lineIndex) => (
        <fieldset
          key={line.bookingId}
          className="rounded-2xl bg-primary p-5 ring-1 ring-secondary ring-inset md:p-6"
        >
          <legend className="sr-only">{line.title}</legend>
          <p className="font-semibold text-primary">{line.title}</p>
          <p className="text-sm text-tertiary first-letter:uppercase">{line.when}</p>
          <ol className="mt-4 space-y-4">
            {Array.from({ length: line.travellers }, (_, i) => {
              const k = (f: string) => `${f}:${line.bookingId}:${i}`;
              const saved = line.passengers[i];
              const isDefault = !saved || /^Viajero \d+$/.test(saved.name);
              const fallback = lineIndex === 0 && i === 0 ? customerName : "";
              const [splitFirst, splitLast] = splitName(isDefault ? fallback : saved.name);
              const first = saved?.firstName ?? splitFirst;
              const last = saved?.lastName ?? splitLast;
              const me = i === 0 && lineIndex === 0;
              return (
                <li
                  key={k("p")}
                  className="grid gap-3 border-t border-secondary pt-4 first:border-0 first:pt-0 sm:grid-cols-2"
                >
                  <p className="text-sm font-semibold text-primary sm:col-span-2">
                    {t("Pasajero {n}", { n: i + 1 })}
                  </p>
                  <Input
                    label={t("Nombre")}
                    name={k("first")}
                    autoComplete={me ? "given-name" : "off"}
                    required
                    defaultValue={values[k("first")] ?? first}
                    error={errors[k("first")] ? t(errors[k("first")]) : undefined}
                  />
                  <Input
                    label={t("Apellidos")}
                    name={k("last")}
                    autoComplete={me ? "family-name" : "off"}
                    required
                    defaultValue={values[k("last")] ?? last}
                    error={errors[k("last")] ? t(errors[k("last")]) : undefined}
                  />
                  <Input
                    label={me ? t("Teléfono") : t("Teléfono (opcional)")}
                    name={k("phone")}
                    type="tel"
                    inputMode="tel"
                    autoComplete={me ? "tel" : "off"}
                    required={me}
                    defaultValue={
                      values[k("phone")] ?? saved?.phone ?? (me ? (customerPhone ?? "") : "")
                    }
                    error={errors[k("phone")] ? t(errors[k("phone")]) : undefined}
                  />
                  <Input
                    label={t("DNI o pasaporte (opcional)")}
                    name={k("doc")}
                    autoComplete="off"
                    defaultValue={values[k("doc")] ?? saved?.documentId ?? ""}
                  />
                </li>
              );
            })}
          </ol>
        </fieldset>
      ))}
      <button
        type="submit"
        disabled={pending}
        className={buttonClasses({ size: "lg" }, "w-full sm:w-auto")}
      >
        {pending
          ? t("Generando tu ticket…")
          : editing
            ? t("Guardar y reenviar el ticket")
            : t("Obtener mi ticket")}
      </button>
    </form>
  );
}
