"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronRight, Lock, ShieldCheck } from "lucide-react";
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
      className="relative flex h-10 w-14 shrink-0 flex-col justify-between rounded-lg bg-gradient-to-br from-[#1e3a8a] to-[#2563eb] p-1.5 text-white shadow-sm"
    >
      <span className="h-2 w-3 rounded-sm bg-amber-300/90" />
      <span className="text-[9px] leading-none font-semibold tracking-wider">•••• 1234</span>
      <span className="absolute -top-2 -right-2 flex size-5 items-center justify-center rounded-full bg-[#16a34a] ring-2 ring-white">
        <Lock className="size-3" strokeWidth={2.5} />
      </span>
    </span>
  );
}

/**
 * After a failed payment the customer is sent to the next gateway on its own
 * (owner, 2027-01-01): a short countdown, then the same POST the pay button
 * makes. Wording and look from the owner: no gateway names people don't know,
 * a clear card button with small Apple Pay + Stripe logos, a security badge,
 * and "Pagar con otro método" with a small PayPal logo (shows every method).
 */
export function AutoSwitchPay({
  bookingId,
  locale,
  next,
  chooseHref,
}: {
  bookingId: string;
  locale: Locale;
  next: PaymentProvider;
  chooseHref: string;
}) {
  const t = createT(locale);
  const form = useRef<HTMLFormElement>(null);
  const [left, setLeft] = useState(SECONDS);
  useEffect(() => {
    if (left <= 0) {
      form.current?.requestSubmit();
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
      <input type="hidden" name="provider" value={next} />
      <h2 className="text-lg font-semibold text-primary">
        {t("No hemos podido completar el pago")}
      </h2>
      <p className="mt-1 text-tertiary">
        {t(
          "El motivo puede ser tu tarjeta o tu banco. No te preocupes: tus plazas siguen guardadas. Prueba a pagar de otra forma.",
        )}
      </p>

      <button
        type="submit"
        className="mt-5 flex w-full cursor-pointer items-center gap-4 rounded-xl bg-brand-primary p-4 text-left ring-2 ring-brand ring-inset transition hover:bg-brand-secondary"
      >
        {paypal ? (
          <Image
            src={PAYPAL_LOGO}
            alt=""
            width={72}
            height={45}
            className="h-9 w-auto shrink-0 rounded ring-1 ring-secondary ring-inset"
          />
        ) : (
          <CardIcon />
        )}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold text-primary">
            {paypal ? t("Pagar con PayPal") : t("Pagar con tarjeta de otra forma")}
          </span>
          <span className="mt-0.5 block text-sm text-tertiary">
            {paypal ? t("Con tu cuenta PayPal") : t("Tarjeta de crédito, débito o Apple Pay")}
          </span>
          {!paypal && (
            <span className="mt-2 flex items-center gap-3">
              <Image
                src={APPLE_PAY_LOGO}
                alt="Apple Pay"
                width={512}
                height={210}
                className="h-3.5 w-auto"
              />
              <Image
                src={STRIPE_LOGO}
                alt="Stripe"
                width={360}
                height={150}
                className="h-3.5 w-auto"
              />
            </span>
          )}
        </span>
        <ChevronRight aria-hidden className="size-5 shrink-0 text-fg-quaternary" />
      </button>

      <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#15803d]">
        <ShieldCheck aria-hidden className="size-5 shrink-0" />
        {t("Pago 100 % seguro · Datos cifrados (SSL)")}
      </p>
      <p className="mt-1 text-sm text-tertiary" aria-live="polite">
        {left > 0
          ? t("Te llevamos al pago seguro en {n} s…", { n: left })
          : t("Te llevamos al pago seguro…")}
      </p>

      <div className="mt-5 border-t border-secondary pt-4">
        <Link
          href={chooseHref}
          className="inline-flex items-center gap-2 text-sm font-semibold text-brand-secondary underline-offset-4 hover:underline"
        >
          {t("Pagar con otro método")}
          {!paypal && (
            <Image
              src={PAYPAL_LOGO}
              alt="PayPal"
              width={72}
              height={45}
              className="h-6 w-auto rounded ring-1 ring-secondary ring-inset"
            />
          )}
        </Link>
      </div>
    </form>
  );
}
