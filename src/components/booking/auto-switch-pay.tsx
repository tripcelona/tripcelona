"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "@/components/i18n/link";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import type { PaymentProvider } from "@/lib/payments/config";

const NAME: Partial<Record<PaymentProvider, string>> = {
  redsys: "Redsys",
  bizum: "Bizum",
  stripe: "Stripe",
  paypal: "PayPal",
};

const SECONDS = 3;

/**
 * After a failed payment the customer is sent to the next gateway on its own
 * (owner, 2027-01-01): a short countdown, then the same POST the pay button
 * makes. "Elegir otro método" stops it and shows every way to pay. Without
 * JavaScript the button does the same by hand.
 */
export function AutoSwitchPay({
  bookingId,
  locale,
  failed,
  next,
  chooseHref,
}: {
  bookingId: string;
  locale: Locale;
  failed: string;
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
  const nextName = NAME[next] ?? next;
  return (
    <form
      ref={form}
      method="post"
      action="/api/pagos/iniciar"
      className="mt-6 rounded-2xl bg-primary p-5 ring-2 ring-brand ring-inset"
      data-testid="auto-switch"
    >
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="provider" value={next} />
      <p className="font-semibold text-primary">
        {t(
          "El pago con {failed} no ha funcionado. Te llevamos a {next} para pagar de forma segura.",
          {
            failed: NAME[failed as PaymentProvider] ?? failed,
            next: nextName,
          },
        )}
      </p>
      <p className="mt-1 text-sm text-tertiary" aria-live="polite">
        {left > 0 ? t("Redirigiendo en {n} s…", { n: left }) : t("Redirigiendo…")}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button type="submit">{t("Pagar con {next}", { next: nextName })}</Button>
        <Link
          href={chooseHref}
          className="text-sm font-semibold text-brand-secondary underline-offset-4 hover:underline"
        >
          {t("Elegir otro método de pago")}
        </Link>
      </div>
    </form>
  );
}
