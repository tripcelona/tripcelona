"use client";

import { Check, Landmark, Lock } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import {
  APPLE_PAY_LOGO,
  BIZUM_LOGO,
  PAYMENT_METHODS,
  PAYPAL_LOGO,
  STRIPE_LOGO,
} from "@/lib/brand-assets";
import { cn } from "@/lib/cn";
import { useT } from "@/components/i18n/provider";
import type { CardProvider, CheckoutGateway } from "@/lib/payments/config";

const STEPS = ["Carrito", "Datos y pago", "Confirmación"];

/** Title band with the three-step progress, as in the reference checkout. */
export function CheckoutBand({ current = 2 }: { current?: 1 | 2 | 3 }) {
  const t = useT();
  return (
    <header className="border-b border-secondary bg-secondary">
      <div className="container-detail flex flex-col gap-5 py-8 md:flex-row md:items-center md:justify-between md:py-10">
        <h1 className="text-3xl leading-[1.1] font-semibold tracking-[-0.035em] text-primary md:text-[2.5rem]">
          {t("Finalizar compra")}
        </h1>
        <ol aria-label={t("Progreso de la compra")} className="flex items-center gap-3 text-sm">
          {STEPS.map((label, i) => {
            const n = i + 1;
            const done = n < current;
            const active = n === current;
            return (
              <li
                key={label}
                aria-current={active ? "step" : undefined}
                className="flex items-center gap-3"
              >
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full text-xs font-semibold ring-1 ring-inset",
                    done && "bg-brand-solid text-white ring-transparent",
                    active && "bg-primary-solid text-white ring-transparent",
                    !done && !active && "bg-primary text-tertiary ring-primary",
                  )}
                >
                  {done ? <Check aria-hidden className="size-4" /> : n}
                </span>
                <span
                  className={cn(
                    "hidden sm:inline",
                    active ? "font-semibold text-primary" : "text-tertiary",
                  )}
                >
                  {t(label)}
                </span>
                {n < STEPS.length && (
                  <span
                    aria-hidden
                    className="hidden w-8 border-t border-dashed border-brand-300 sm:block"
                  />
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </header>
  );
}

export function FormCard({ title, children }: { title: string; children: ReactNode }) {
  const t = useT();
  return (
    <section className="rounded-3xl bg-primary p-6 shadow-xs ring-1 ring-secondary ring-inset md:p-8">
      <h2 className="mb-5 text-xl font-semibold tracking-tight text-primary">{t(title)}</h2>
      <div className="space-y-5">{children}</div>
    </section>
  );
}

const GATEWAY: Record<CardProvider, string> = {
  stripe: "Pago seguro con tarjeta",
  redsys: "Pago seguro con tarjeta",
  paycomet: "Pago seguro con tarjeta",
};

function Radio({ checked }: { checked: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "mt-1 flex size-4 shrink-0 items-center justify-center rounded-full ring-1 ring-inset",
        checked ? "ring-brand" : "ring-primary",
      )}
    >
      {checked && <span className="size-2 rounded-full bg-brand-solid" />}
    </span>
  );
}

function CardLogos() {
  const t = useT();
  return (
    <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("Tarjetas aceptadas")}>
      {PAYMENT_METHODS.map((m) => (
        <li key={m.name}>
          <Image
            src={m.src}
            alt={m.name}
            width={72}
            height={45}
            className="h-6 w-auto rounded ring-1 ring-secondary ring-inset"
          />
        </li>
      ))}
    </ul>
  );
}

/**
 * The payment method card. Each card gateway (Redsys, Stripe) is its own
 * option next to Bizum, PayPal and bank transfer (owner, 2026-12-25). The
 * choice travels to the pay step as `metodo` through a hidden input that
 * follows React state, so a form reset after a validation error can't send
 * a stale radio value; the pay step then shows only that method.
 */
export function PaymentMethodCard({ gateway }: { gateway: CheckoutGateway }) {
  const t = useT();
  type Method = CardProvider | "bizum" | "paypal" | "transfer";
  const methods: Method[] = [
    // Order (owner, 2026-12-27): Redsys card, Bizum, Stripe (card or Apple Pay), PayPal.
    ...gateway.cards.filter((c) => c !== "stripe"),
    ...(gateway.bizum ? (["bizum"] as const) : []),
    ...gateway.cards.filter((c) => c === "stripe"),
    ...(gateway.paypal ? (["paypal"] as const) : []),
    ...(gateway.transfer ? (["transfer"] as const) : []),
  ];
  const [method, setMethod] = useState<Method | null>(methods[0] ?? null);

  const option = (checked: boolean) =>
    cn(
      "block cursor-pointer rounded-2xl bg-primary p-4 transition-shadow",
      checked ? "ring-2 ring-brand" : "ring-1 ring-secondary ring-inset hover:ring-primary",
    );
  const row = (
    value: Method,
    title: ReactNode,
    subtitle: ReactNode,
    logo?: ReactNode,
    below?: ReactNode,
  ) => (
    <label key={value} className={option(method === value)}>
      <input
        type="radio"
        name="metodo_ui"
        value={value}
        checked={method === value}
        onChange={() => setMethod(value)}
        className="sr-only"
      />
      <span className="flex items-start justify-between gap-3">
        <span className="flex items-start gap-3">
          <Radio checked={method === value} />
          <span>
            <span className="block font-semibold text-primary">{title}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-sm text-tertiary">
              {subtitle}
            </span>
          </span>
        </span>
        {logo}
      </span>
      {below}
    </label>
  );
  const secure = (text: string) => (
    <>
      <Lock aria-hidden className="size-3.5 shrink-0" />
      {t(text)}
    </>
  );

  return (
    <fieldset className="mt-6">
      <legend className="mb-3 text-sm font-semibold text-primary">{t("Método de pago")}</legend>
      {method && <input type="hidden" name="metodo" value={method} />}
      {methods.length === 0 ? (
        <p className="text-sm text-tertiary">{t("Pago con tarjeta no disponible ahora mismo")}</p>
      ) : (
        <div className="space-y-3">
          {methods.map((m) => {
            if (m === "stripe")
              return row(
                m,
                "Stripe",
                secure("Tarjeta o Apple Pay"),
                <span className="flex shrink-0 items-center gap-2">
                  <Image
                    src={APPLE_PAY_LOGO}
                    alt="Apple Pay"
                    width={512}
                    height={210}
                    className="h-5 w-auto"
                  />
                  <Image
                    src={STRIPE_LOGO}
                    alt="Stripe"
                    width={360}
                    height={150}
                    className="h-6 w-auto shrink-0"
                  />
                </span>,
              );
            if (m === "redsys" || m === "paycomet")
              return row(
                m,
                t("Tarjeta de crédito o débito"),
                secure(GATEWAY[m]),
                undefined,
                <CardLogos />,
              );
            if (m === "bizum")
              return row(
                m,
                "Bizum",
                secure("Paga con tu móvil, sin tarjeta"),
                <Image
                  src={BIZUM_LOGO}
                  alt="Bizum"
                  width={72}
                  height={45}
                  className="h-5 w-auto shrink-0"
                />,
              );
            if (m === "paypal")
              return row(
                m,
                "PayPal",
                secure("No necesitas cuenta PayPal: paga con tarjeta"),
                <Image
                  src={PAYPAL_LOGO}
                  alt="PayPal"
                  width={72}
                  height={45}
                  className="h-7 w-auto shrink-0 rounded ring-1 ring-secondary ring-inset"
                />,
              );
            return row(
              m,
              t("Transferencia bancaria"),
              t(
                "Te damos el IBAN y tu referencia. Guardamos tus plazas 48 h y confirmamos la reserva en cuanto llega el dinero.",
              ),
              <Landmark aria-hidden className="mt-1 size-6 shrink-0 text-fg-quaternary" />,
            );
          })}
        </div>
      )}
    </fieldset>
  );
}
