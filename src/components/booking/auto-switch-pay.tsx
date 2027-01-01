"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronsRight, Lock, ShieldCheck } from "lucide-react";
import Link from "@/components/i18n/link";
import { APPLE_PAY_LOGO, PAYPAL_LOGO, STRIPE_LOGO } from "@/lib/brand-assets";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import type { PaymentProvider } from "@/lib/payments/config";

const SECONDS = 3;

/** A small bank card with "•••• 1234" and a padlock: reads as "card, secure". */
function CardIcon() {
  return (
    <span
      aria-hidden
      className="relative flex h-8 w-12 shrink-0 flex-col justify-between rounded-md bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] p-1.5 text-white shadow-sm"
    >
      <span className="h-1.5 w-2.5 rounded-sm bg-amber-300/90" />
      <span className="text-[8px] leading-none font-semibold tracking-wider">•••• 1234</span>
      <span className="absolute -top-1.5 -right-1.5 flex size-4 items-center justify-center rounded-full bg-[#16a34a] ring-2 ring-white">
        <Lock className="size-2.5" strokeWidth={3} />
      </span>
    </span>
  );
}

/**
 * After a failed payment the customer is sent to the next gateway on its own
 * (owner, 2027-01-01): a short countdown, then the same POST the pay button
 * makes. Wording and look from the owner: no gateway names people don't know,
 * a clear card button with small Apple Pay + Stripe logos, a security badge,
 * a PayPal button of its own, and a link to every method.
 */
export function AutoSwitchPay({
  bookingId,
  locale,
  next,
  chooseHref,
  paypalOffered = false,
}: {
  bookingId: string;
  locale: Locale;
  next: PaymentProvider;
  chooseHref: string;
  /** PayPal gets its own button under the card one (owner, 2027-01-01). */
  paypalOffered?: boolean;
}) {
  const t = createT(locale);
  const form = useRef<HTMLFormElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const [left, setLeft] = useState(SECONDS);
  useEffect(() => {
    if (left <= 0) {
      form.current?.requestSubmit(main.current);
      return;
    }
    const id = setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);
  const paypal = next === "paypal";
  return (
    <form
      ref={form}
      method="post"
      action="/api/pagos/iniciar"
      className="mt-6 rounded-2xl bg-primary p-5 shadow-sm ring-1 ring-secondary ring-inset md:p-6"
      data-testid="auto-switch"
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="locale" value={locale} />
      <h2 className="text-lg font-semibold text-primary">
        {t("No hemos podido completar el pago")}
      </h2>
      <p className="mt-1 text-tertiary">
        {t("El motivo puede ser tu tarjeta o tu banco. Prueba a pagar de otra forma.")}
      </p>

      <button
        ref={main}
        type="submit"
        name="provider"
        value={next}
        className="mt-4 flex w-full cursor-pointer items-center gap-3 rounded-xl bg-brand-primary px-3 py-2.5 text-left ring-2 ring-brand ring-inset transition hover:bg-brand-secondary"
      >
        {paypal ? (
          <Image
            src={PAYPAL_LOGO}
            alt=""
            width={72}
            height={45}
            className="h-7 w-auto shrink-0 rounded ring-1 ring-secondary ring-inset"
          />
        ) : (
          <CardIcon />
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-semibold text-primary sm:text-base">
            {paypal ? t("Pagar con PayPal") : t("Pagar con tarjeta de otra forma")}
          </span>
          {paypal ? (
            <span className="block text-xs text-tertiary">
              {t("No necesitas cuenta PayPal: paga con tarjeta")}
            </span>
          ) : (
            <span className="mt-1 flex items-center gap-2.5">
              <Image
                src={APPLE_PAY_LOGO}
                alt="Apple Pay"
                width={512}
                height={210}
                className="h-3 w-auto"
              />
              <Image
                src={STRIPE_LOGO}
                alt="Stripe"
                width={360}
                height={150}
                className="h-3 w-auto"
              />
            </span>
          )}
        </span>
        <ChevronsRight
          aria-hidden
          className="size-6 shrink-0 animate-[tc-nudge_1s_ease-in-out_infinite] text-brand-secondary motion-reduce:animate-none"
          strokeWidth={2.5}
        />
      </button>

      {paypalOffered && !paypal && (
        <>
          <p className="my-2 text-center text-xs font-medium tracking-wide text-quaternary uppercase">
            {t("o")}
          </p>
          <button
            type="submit"
            name="provider"
            value="paypal"
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl bg-[#fff8e1] px-3 py-2.5 text-left ring-1 ring-[#f5c451] ring-inset transition hover:bg-[#ffefb8]"
          >
            <Image
              src={PAYPAL_LOGO}
              alt=""
              width={72}
              height={45}
              className="h-8 w-auto shrink-0 rounded ring-1 ring-secondary ring-inset"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-semibold text-primary sm:text-base">
                {t("Pagar con PayPal")}
              </span>
              <span className="block text-xs text-tertiary">
                {t("No necesitas cuenta PayPal: paga con tarjeta")}
              </span>
            </span>
            <ChevronsRight
              aria-hidden
              className="size-5 shrink-0 text-[#003087]"
              strokeWidth={2.5}
            />
          </button>
        </>
      )}

      <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#15803d]">
        <ShieldCheck aria-hidden className="size-5 shrink-0" />
        {t("Pago 100 % seguro · Datos cifrados (SSL)")}
      </p>
      <p className="mt-1 text-sm text-tertiary" aria-live="polite">
        {left > 0
          ? t("Te llevamos al pago seguro en {n} s…", { n: left })
          : t("Te llevamos al pago seguro…")}
      </p>

      <p className="mt-4 border-t border-secondary pt-3">
        <Link
          href={chooseHref}
          className="text-sm font-semibold text-brand-secondary underline-offset-4 hover:underline"
        >
          {t("Ver todos los métodos de pago")}
        </Link>
      </p>
    </form>
  );
}
