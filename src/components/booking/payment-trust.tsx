"use client";

import Image from "next/image";
import { Landmark, ShieldCheck, Star } from "lucide-react";
import { useLocale, useT } from "@/components/i18n/provider";
import { PAYPAL_LOGO, TRUST_PAYMENT_LOGOS } from "@/lib/brand-assets";
import type { CheckoutGateway, PaymentProvider } from "@/lib/payments/config";

/** Redsys mark (Simple Icons, CC0) in its brand orange. */
function RedsysMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-4 fill-[#DC7C26]">
      <path d="M11.626 24c-3.989-.108-7.476-2.03-9.89-5.873A10.9 10.9 0 0 1 .17 13.959a12.4 12.4 0 0 1 .239-4.996c.44-1.711 1.275-3.197 2.339-4.58.075-.099.169-.263.314-.174.098.061.023.207-.019.324-.473 1.36-.46 2.756.225 3.984.783 1.411 1.964 2.438 3.67 2.705 1.636.258 3.07-.211 4.21-1.317 1.378-1.34 1.95-2.99 1.415-4.946-.285-1.036-.768-1.922-1.612-2.578-1.092-.848-2.33-1.26-3.722-1.12-.098.01-.225.08-.267-.056s.103-.14.187-.178A11.9 11.9 0 0 1 12.071 0c1.74.01 3.427.384 5.006 1.125 2.152 1.008 3.91 2.498 5.133 4.552a12.4 12.4 0 0 1 1.688 4.93c.154 1.313.08 2.584-.188 3.863-.333 1.575-.942 3.028-1.875 4.34-.853 1.2-1.851 2.241-3.103 3.052-.998.647-2.025 1.177-3.16 1.538-1.115.356-2.245.544-3.946.595z" />
    </svg>
  );
}

/** Google Maps pin (Simple Icons, CC0) in Google blue. */
function MapsPin() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 shrink-0 fill-[#4285F4]">
      <path d="M19.527 4.799c1.212 2.608.937 5.678-.405 8.173-1.101 2.047-2.744 3.74-4.098 5.614-.619.858-1.244 1.75-1.669 2.727-.141.325-.263.658-.383.992-.121.333-.224.673-.34 1.008-.109.314-.236.684-.627.687h-.007c-.466-.001-.579-.53-.695-.887-.284-.874-.581-1.713-1.019-2.525-.51-.944-1.145-1.817-1.79-2.671L19.527 4.799zM8.545 7.705l-3.959 4.707c.724 1.54 1.821 2.863 2.871 4.18.247.31.494.622.737.936l4.984-5.925-.029.01c-1.741.601-3.691-.291-4.392-1.987a3.377 3.377 0 0 1-.209-.716c-.063-.437-.077-.761-.004-1.198l.001-.007zM5.492 3.149l-.003.004c-1.947 2.466-2.281 5.88-1.117 8.77l4.785-5.689-.058-.05-3.607-3.035zM14.661.436l-3.838 4.563a.295.295 0 0 1 .027-.01c1.6-.551 3.403.15 4.22 1.626.176.319.323.683.377 1.045.068.446.085.773.012 1.22l-.003.016 3.836-4.561A8.382 8.382 0 0 0 14.67.439l-.009-.003zM9.466 5.868L14.162.285l-.047-.012A8.31 8.31 0 0 0 11.986 0a8.439 8.439 0 0 0-6.169 2.766l-.016.018 3.665 3.084z" />
    </svg>
  );
}

const chip =
  "flex h-8 items-center justify-center gap-1.5 rounded-md bg-white px-2.5 ring-1 ring-secondary ring-inset";

/**
 * The ways to pay the checkout's payment method card offers, for PaymentTrust.
 */
export function gatewayMethods(g: CheckoutGateway): PaymentProvider[] {
  const list: PaymentProvider[] =
    g.card === "choice" ? ["stripe", "paycomet"] : g.card ? [g.card] : [];
  if (g.paypal) list.push("paypal");
  if (g.transfer) list.push("transfer");
  return list;
}

/**
 * Trust block near the payment (owner, 2026-12-18): "verified bank apps", the
 * ways to pay and the Google Maps rating underneath. Only the ways to pay that
 * really work at checkout are shown (owner, 2026-12-21): PayPal and transfer
 * once their keys are saved, Stripe or Redsys when they take cards. Bizum and
 * Apple Pay stay hidden: no gateway offers them yet.
 */
export function PaymentTrust({
  rating,
  methods,
  className = "",
}: {
  /** Google Maps rating of the business; the line is left out without it. */
  rating?: { rating: number; count: number } | null;
  /** Active ways to pay (availableProviders / gatewayMethods). */
  methods: readonly PaymentProvider[];
  className?: string;
}) {
  const t = useT();
  const locale = useLocale();
  const score = rating
    ? new Intl.NumberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(
        rating.rating,
      )
    : null;
  return (
    <div className={className} data-testid="payment-trust">
      <p className="flex items-center gap-2 text-sm font-semibold text-primary">
        <ShieldCheck aria-hidden className="size-5 shrink-0 text-success-primary" />
        {t("Pago 100 % seguro con apps bancarias verificadas")}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={t("Formas de pago")}>
        {methods.includes("paypal") && (
          <li className={chip}>
            <Image src={PAYPAL_LOGO} alt="PayPal" width={72} height={45} className="h-8 w-auto" />
          </li>
        )}
        {methods.includes("transfer") && (
          <li className={`${chip} text-xs font-semibold text-primary`}>
            <Landmark aria-hidden className="size-4 text-brand-secondary" />
            {t("Transferencia")}
          </li>
        )}
        {TRUST_PAYMENT_LOGOS.filter((m) => m.name === "Stripe" && methods.includes("stripe")).map(
          (m) => (
            <li key={m.name} className={chip}>
              <Image
                src={m.src}
                alt={m.name}
                width={m.width}
                height={m.height}
                className={m.className}
                unoptimized
              />
            </li>
          ),
        )}
        {methods.includes("redsys") && (
          <li className={`${chip} text-xs font-semibold text-primary`}>
            <RedsysMark />
            Redsys
          </li>
        )}
      </ul>
      {rating && score && (
        <a
          href="https://www.google.com/maps/search/?api=1&query=Tripcelona"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-sm text-secondary transition hover:bg-tertiary"
        >
          <MapsPin />
          <span className="flex items-center gap-0.5" aria-hidden>
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} className="size-3.5 fill-[#FBBC04] text-[#FBBC04]" />
            ))}
          </span>
          <span>
            <strong className="text-primary">{score}/5</strong>{" "}
            {t("en Google Maps · {n} reseñas", { n: rating.count })}
          </span>
        </a>
      )}
    </div>
  );
}
