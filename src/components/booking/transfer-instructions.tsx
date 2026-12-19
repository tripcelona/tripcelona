import { Landmark } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import { formatPrice } from "@/lib/tours/format";

/**
 * What to transfer, to whom, and what to write in the "concepto". Shown on
 * the pay step once the customer chose bank transfer (also sent by email).
 */
export function TransferInstructions({
  locale,
  iban,
  holder,
  amountCents,
  reference,
  deadline,
}: {
  locale: Locale;
  iban: string;
  holder: string;
  amountCents: number;
  reference: string;
  deadline: string | null;
}) {
  const t = createT(locale);
  const rows: [string, string, boolean][] = [
    [t("Beneficiario"), holder, false],
    ["IBAN", iban, true],
    [t("Importe"), formatPrice(amountCents), false],
    [t("Concepto"), reference, true],
  ];
  const until = deadline
    ? new Date(deadline).toLocaleString(locale === "ca" ? "ca-ES" : locale, {
        timeZone: "Europe/Madrid",
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;
  return (
    <section
      aria-labelledby="transfer-title"
      className="mt-6 rounded-3xl bg-primary p-6 ring-2 ring-brand md:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-full bg-brand-secondary">
          <Landmark aria-hidden className="size-5 text-brand-secondary" />
        </span>
        <h2 id="transfer-title" className="text-xl font-semibold tracking-tight text-primary">
          {t("Paga por transferencia")}
        </h2>
      </div>
      <p className="mt-3 text-tertiary">
        {t("Haz la transferencia con estos datos y escribe {ref} en el concepto.", {
          ref: reference,
        })}
      </p>
      <dl className="mt-5 divide-y divide-secondary rounded-2xl ring-1 ring-secondary ring-inset">
        {rows.map(([label, value, mono]) => (
          <div
            key={label}
            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-4 py-3"
          >
            <dt className="text-sm text-tertiary">{label}</dt>
            <dd
              className={
                mono
                  ? "font-mono text-[15px] font-semibold whitespace-nowrap text-primary select-all md:text-base"
                  : "font-semibold text-primary"
              }
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="mt-5 space-y-2 text-sm text-secondary">
        <li>
          {t(
            "Sin la referencia en el concepto no sabremos que es tu pago y la confirmación puede tardar.",
          )}
        </li>
        {until && <li>{t("Te guardamos las plazas hasta el {date}.", { date: until })}</li>}
        <li>
          {t(
            "Confirmamos la reserva automáticamente en cuanto llega el dinero (normalmente en unas horas) y te enviamos el billete por email.",
          )}
        </li>
      </ul>
    </section>
  );
}
