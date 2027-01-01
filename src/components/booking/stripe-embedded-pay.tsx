"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronsRight, Lock, ShieldCheck } from "lucide-react";
import Link from "@/components/i18n/link";
import { APPLE_PAY_LOGO, PAYPAL_LOGO, STRIPE_LOGO } from "@/lib/brand-assets";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";

type StripeJs = {
  initEmbeddedCheckout(options: {
    fetchClientSecret: () => Promise<string>;
  }): Promise<{ mount(el: HTMLElement): void; destroy(): void }>;
};
declare global {
  interface Window {
    Stripe?: (key: string, options?: { locale?: string }) => StripeJs;
  }
}

/** Stripe.js must come from js.stripe.com (PCI rule), never bundled. */
function loadStripeJs(): Promise<void> {
  if (window.Stripe) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://js.stripe.com/v3";
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("stripe.js"));
    document.head.appendChild(s);
  });
}

/**
 * After the bank confirmed a Redsys refusal (owner, 2027-01-01): Stripe's card
 * form (card + Apple Pay) opens right inside our page, for the same booking and
 * amount; PayPal has its own button below. `preview` draws a static stand-in
 * of the form (screenshots without a live key).
 */
export function StripeEmbeddedPay({
  bookingId,
  locale,
  publishableKey,
  paypalOffered,
  chooseHref,
  fallbackHref,
  preview = false,
}: {
  bookingId: string;
  locale: Locale;
  publishableKey: string;
  paypalOffered: boolean;
  chooseHref: string;
  /** Where to send the customer if the form can't load (the button version). */
  fallbackHref: string;
  preview?: boolean;
}) {
  const t = createT(locale);
  const mountRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">(preview ? "ready" : "loading");
  useEffect(() => {
    if (preview) return;
    let checkout: { destroy(): void } | undefined;
    let cancelled = false;
    (async () => {
      try {
        await loadStripeJs();
        const stripe = window.Stripe!(publishableKey, { locale });
        const c = await stripe.initEmbeddedCheckout({
          fetchClientSecret: async () => {
            const res = await fetch("/api/pagos/stripe/embebido", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ bookingId, locale }),
            });
            const json = (await res.json()) as { clientSecret?: string };
            if (!json.clientSecret) throw new Error("no client secret");
            return json.clientSecret;
          },
        });
        if (cancelled) return c.destroy();
        checkout = c;
        c.mount(mountRef.current!);
        setState("ready");
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
      checkout?.destroy();
    };
  }, [bookingId, locale, publishableKey, preview]);

  useEffect(() => {
    if (state === "error") window.location.replace(fallbackHref);
  }, [state, fallbackHref]);

  return (
    <div
      className="mt-6 rounded-2xl bg-primary p-5 shadow-sm ring-1 ring-secondary ring-inset md:p-6"
      data-testid="stripe-embedded"
    >
      <h2 className="text-lg font-semibold text-primary">
        {t("No hemos podido completar el pago")}
      </h2>
      <p className="mt-1 text-tertiary">
        {t("El motivo puede ser tu tarjeta o tu banco. Prueba a pagar de otra forma.")}
      </p>

      <div className="mt-4 overflow-hidden rounded-xl bg-white ring-2 ring-brand ring-inset">
        <div className="flex items-center gap-3 border-b border-secondary bg-brand-primary px-4 py-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#16a34a] text-white">
            <Lock aria-hidden className="size-4" strokeWidth={2.5} />
          </span>
          <span className="min-w-0 flex-1 text-sm font-semibold text-primary sm:text-base">
            {t("Paga con tarjeta o Apple Pay")}
          </span>
          <span className="flex shrink-0 items-center gap-2">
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
        </div>
        <div className="min-h-[320px] p-1">
          {preview ? <FormStandIn /> : <div ref={mountRef} />}
          {state === "loading" && (
            <p className="p-4 text-sm text-tertiary">{t("Cargando el pago seguro…")}</p>
          )}
        </div>
      </div>

      <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#15803d]">
        <ShieldCheck aria-hidden className="size-5 shrink-0" />
        {t("Pago 100 % seguro · Datos cifrados (SSL)")}
      </p>

      {paypalOffered && (
        <form method="post" action="/api/pagos/iniciar">
          <input type="hidden" name="bookingId" value={bookingId} />
          <input type="hidden" name="locale" value={locale} />
          <p className="my-3 text-center text-xs font-medium tracking-wide text-quaternary uppercase">
            {t("o")}
          </p>
          <button
            type="submit"
            name="provider"
            value="paypal"
            className="flex w-full cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#ffc439] px-4 py-3 font-semibold text-[#111] transition hover:bg-[#f2b72e]"
          >
            {t("Pagar con PayPal")}
            <Image src={PAYPAL_LOGO} alt="" width={72} height={45} className="h-6 w-auto rounded" />
            <ChevronsRight
              aria-hidden
              className="size-5 shrink-0 text-[#003087]"
              strokeWidth={2.5}
            />
          </button>
        </form>
      )}

      <p className="mt-4 border-t border-secondary pt-3">
        <Link
          href={chooseHref}
          className="text-sm font-semibold text-brand-secondary underline-offset-4 hover:underline"
        >
          {t("Ver todos los métodos de pago")}
        </Link>
      </p>
    </div>
  );
}

/** Static look-alike of Stripe's embedded form, for screenshots only. */
function FormStandIn() {
  const field = "rounded-md border border-[#d9dee5] bg-white px-3 py-2.5 text-sm text-[#8792a2]";
  return (
    <div className="space-y-3 p-3 font-[system-ui]" aria-hidden>
      <div className="flex h-11 items-center justify-center gap-1 rounded-md bg-black text-white">
        <Image src={APPLE_PAY_LOGO} alt="" width={512} height={210} className="h-5 w-auto invert" />
      </div>
      <div className="flex items-center gap-3 text-xs text-[#8792a2]">
        <span className="h-px flex-1 bg-[#e3e8ee]" /> O paga con tarjeta{" "}
        <span className="h-px flex-1 bg-[#e3e8ee]" />
      </div>
      <div>
        <p className="mb-1 text-xs font-medium text-[#30313d]">Correo electrónico</p>
        <div className={field}>cliente@email.com</div>
      </div>
      <div>
        <p className="mb-1 text-xs font-medium text-[#30313d]">Información de la tarjeta</p>
        <div className="overflow-hidden rounded-md border border-[#d9dee5]">
          <div className="flex justify-between border-b border-[#d9dee5] px-3 py-2.5 text-sm text-[#8792a2]">
            1234 1234 1234 1234
            <span className="flex gap-1">
              <span className="rounded bg-[#1a1f71] px-1 text-[9px] font-bold text-white">
                VISA
              </span>
              <span className="rounded bg-[#eb001b] px-1 text-[9px] font-bold text-white">MC</span>
            </span>
          </div>
          <div className="flex text-sm text-[#8792a2]">
            <span className="flex-1 border-r border-[#d9dee5] px-3 py-2.5">MM / AA</span>
            <span className="flex-1 px-3 py-2.5">CVC</span>
          </div>
        </div>
      </div>
      <div className="flex h-11 items-center justify-center rounded-md bg-[#003882] text-sm font-semibold text-white">
        Pagar 180,00 €
      </div>
    </div>
  );
}
