"use client";

import { Check, Landmark, Lock } from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { BIZUM_LOGO, PAYMENT_METHODS, PAYPAL_LOGO } from "@/lib/brand-assets";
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

const GATEWAY: Record<CardProvider | "choice", string> = {
  choice: "Pago seguro con tarjeta",
  stripe: "Pago seguro con Stripe",
  redsys: "Pago seguro con Redsys",
  paycomet: "Pago seguro con PAYCOMET",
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
 * The payment method card. Card payments go through one gateway
 * (PAYMENT_PROVIDER); when PayPal or bank transfer is set up the customer can
 * pick it instead, and that choice is carried to the pay step as `metodo`.
 */
export function PaymentMethodCard({ gateway }: { gateway: CheckoutGateway }) {
  const t = useT();
  type Method = "card" | "bizum" | "paypal" | "transfer";
  const methods: Method[] = [
    ...(gateway.card ? (["card"] as const) : []),
    ...(gateway.bizum ? (["bizum"] as const) : []),
    ...(gateway.paypal ? (["paypal"] as const) : []),
    ...(gateway.transfer ? (["transfer"] as const) : []),
  ];
  const [method, setMethod] = useState<Method>(methods[0] ?? "card");
  const cardText = gateway.card
    ? t(GATEWAY[gateway.card])
    : t("Pago con tarjeta no disponible ahora mismo");

  if (methods.length <= 1 && method === "card")
    return (
      <fieldset className="mt-6">
        <legend className="mb-3 text-sm font-semibold text-primary">{t("Método de pago")}</legend>
        <div className="rounded-2xl bg-primary p-4 ring-2 ring-brand">
          <div className="flex items-start gap-3">
            <Radio checked />
            <div>
              <p className="font-semibold text-primary">{t("Tarjeta de crédito o débito")}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-tertiary">
                <Lock aria-hidden className="size-3.5" />
                {cardText}
              </p>
            </div>
          </div>
          <CardLogos />
        </div>
      </fieldset>
    );

  const option = (checked: boolean) =>
    cn(
      "block cursor-pointer rounded-2xl bg-primary p-4 transition-shadow",
      checked ? "ring-2 ring-brand" : "ring-1 ring-secondary ring-inset hover:ring-primary",
    );
  const input = (value: Method) => (
    <input
      type="radio"
      name="metodo"
      value={value}
      checked={method === value}
      onChange={() => setMethod(value)}
      className="sr-only"
    />
  );
  return (
    <fieldset className="mt-6">
      <legend className="mb-3 text-sm font-semibold text-primary">{t("Método de pago")}</legend>
      <div className="space-y-3">
        {gateway.card && (
          <label className={option(method === "card")}>
            {input("card")}
            <span className="flex items-start gap-3">
              <Radio checked={method === "card"} />
              <span>
                <span className="block font-semibold text-primary">
                  {t("Tarjeta de crédito o débito")}
                </span>
                <span className="mt-0.5 flex items-center gap-1.5 text-sm text-tertiary">
                  <Lock aria-hidden className="size-3.5" />
                  {cardText}
                </span>
              </span>
            </span>
            <CardLogos />
          </label>
        )}
        {gateway.bizum && (
          <label className={option(method === "bizum")}>
            {input("bizum")}
            <span className="flex items-start justify-between gap-3">
              <span className="flex items-start gap-3">
                <Radio checked={method === "bizum"} />
                <span>
                  <span className="block font-semibold text-primary">Bizum</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-sm text-tertiary">
                    <Lock aria-hidden className="size-3.5" />
                    {t("Paga con tu móvil, sin tarjeta")}
                  </span>
                </span>
              </span>
              <Image
                src={BIZUM_LOGO}
                alt="Bizum"
                width={72}
                height={45}
                className="h-5 w-auto shrink-0"
              />
            </span>
          </label>
        )}
        {gateway.paypal && (
          <label className={option(method === "paypal")}>
            {input("paypal")}
            <span className="flex items-start justify-between gap-3">
              <span className="flex items-start gap-3">
                <Radio checked={method === "paypal"} />
                <span>
                  <span className="block font-semibold text-primary">PayPal</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-sm text-tertiary">
                    <Lock aria-hidden className="size-3.5" />
                    {t("Pago seguro con tu cuenta PayPal")}
                  </span>
                </span>
              </span>
              <Image
                src={PAYPAL_LOGO}
                alt="PayPal"
                width={72}
                height={45}
                className="h-7 w-auto shrink-0 rounded ring-1 ring-secondary ring-inset"
              />
            </span>
          </label>
        )}
        {gateway.transfer && (
          <label className={option(method === "transfer")}>
            {input("transfer")}
            <span className="flex items-start justify-between gap-3">
              <span className="flex items-start gap-3">
                <Radio checked={method === "transfer"} />
                <span>
                  <span className="block font-semibold text-primary">
                    {t("Transferencia bancaria")}
                  </span>
                  <span className="mt-0.5 block text-sm text-tertiary">
                    {t(
                      "Te damos el IBAN y tu referencia. Guardamos tus plazas 48 h y confirmamos la reserva en cuanto llega el dinero.",
                    )}
                  </span>
                </span>
              </span>
              <Landmark aria-hidden className="mt-1 size-6 shrink-0 text-fg-quaternary" />
            </span>
          </label>
        )}
      </div>
    </fieldset>
  );
}
