import Image from "next/image";
import { Landmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BIZUM_LOGO, PAYPAL_LOGO, APPLE_PAY_LOGO, STRIPE_LOGO } from "@/lib/brand-assets";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import type { PaymentProvider } from "@/lib/payments/config";

const GATEWAY_NAME = {
  stripe: "Stripe",
  paycomet: "Banco Sabadell",
  redsys: "Redsys",
  bizum: "Bizum",
  paypal: "PayPal",
  transfer: "Transferencia",
} as const;

/**
 * The pay step's form: one button when there is a single way to pay, else a
 * choice (card gateway(s), PayPal) whose button label follows the selection
 * with CSS only, so it works without JavaScript.
 */
export function PayForm({
  bookingId,
  locale,
  providers,
  preselected,
}: {
  bookingId: string;
  locale: Locale;
  providers: PaymentProvider[];
  preselected?: PaymentProvider;
}) {
  const t = createT(locale);
  const provider = providers[0];
  const onlyPaypal = providers.length === 1 && provider === "paypal";
  return (
    <form method="post" action="/api/pagos/iniciar" className="group mt-6">
      <input type="hidden" name="bookingId" value={bookingId} />
      <input type="hidden" name="locale" value={locale} />
      {providers.length === 1 && <input type="hidden" name="provider" value={provider} />}
      {providers.length >= 1 && (
        <fieldset className="mb-4 space-y-2">
          <legend className="mb-2 text-sm font-semibold text-primary">
            {providers.length > 1 ? t("Elige cómo pagar") : t("Método de pago")}
          </legend>
          {providers.map((p) => (
            <label
              key={p}
              className={
                providers.length > 1
                  ? "flex cursor-pointer items-center gap-3 rounded-xl bg-primary p-3 ring-1 ring-secondary ring-inset has-[:checked]:ring-2 has-[:checked]:ring-brand"
                  : "flex items-center gap-3 rounded-xl bg-primary p-3 ring-2 ring-brand"
              }
            >
              {providers.length > 1 ? (
                <input type="radio" name="provider" value={p} defaultChecked={p === preselected} />
              ) : (
                <span
                  aria-hidden
                  className="flex size-4 shrink-0 items-center justify-center rounded-full ring-1 ring-brand ring-inset"
                >
                  <span className="size-2 rounded-full bg-brand-solid" />
                </span>
              )}
              {p === "transfer" ? (
                <span className="flex flex-1 items-center justify-between gap-3">
                  <span className="font-medium text-primary">
                    {t("Transferencia bancaria")}
                    <span className="block text-sm font-normal text-tertiary">
                      {t("Confirmación automática al recibirla")}
                    </span>
                  </span>
                  <Landmark aria-hidden className="size-5 text-fg-quaternary" />
                </span>
              ) : p === "bizum" ? (
                <span className="flex flex-1 items-center justify-between gap-3">
                  <span className="font-medium text-primary">
                    Bizum
                    <span className="block text-sm font-normal text-tertiary">
                      {t("Paga con tu móvil, sin tarjeta")}
                    </span>
                  </span>
                  <Image src={BIZUM_LOGO} alt="" width={72} height={45} className="h-5 w-auto" />
                </span>
              ) : p === "paypal" ? (
                <span className="flex flex-1 items-center justify-between gap-3">
                  <span className="font-medium text-primary">
                    PayPal
                    <span className="block text-sm font-normal text-tertiary">
                      {t("No necesitas cuenta PayPal: paga con tarjeta")}
                    </span>
                  </span>
                  <Image
                    src={PAYPAL_LOGO}
                    alt=""
                    width={72}
                    height={45}
                    className="h-6 w-auto rounded ring-1 ring-secondary ring-inset"
                  />
                </span>
              ) : p === "stripe" ? (
                <span className="flex flex-1 items-center justify-between gap-3">
                  <span className="font-medium text-primary">
                    Stripe
                    <span className="block text-sm font-normal text-tertiary">
                      {t("Tarjeta o Apple Pay")}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2">
                    <Image
                      src={APPLE_PAY_LOGO}
                      alt=""
                      width={512}
                      height={210}
                      className="h-5 w-auto"
                    />
                    <Image
                      src={STRIPE_LOGO}
                      alt=""
                      width={360}
                      height={150}
                      className="h-6 w-auto"
                    />
                  </span>
                </span>
              ) : (
                <span className="font-medium text-primary">
                  {t("Tarjeta de crédito o débito")}
                  <span className="block text-sm font-normal text-tertiary">
                    {t("Pago seguro con tarjeta")}
                  </span>
                </span>
              )}
            </label>
          ))}
        </fieldset>
      )}
      {providers.length > 1 ? (
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          <span className="group-has-[input[value=bizum]:checked]:hidden group-has-[input[value=paypal]:checked]:hidden group-has-[input[value=transfer]:checked]:hidden">
            {t("Pagar con tarjeta")}
          </span>
          <span className="hidden group-has-[input[value=bizum]:checked]:inline">
            {t("Pagar con Bizum")}
          </span>
          <span className="hidden group-has-[input[value=paypal]:checked]:inline">
            {t("Pagar con PayPal")}
          </span>
          <span className="hidden group-has-[input[value=transfer]:checked]:inline">
            {t("Ver datos para la transferencia")}
          </span>
        </Button>
      ) : (
        <Button type="submit" size="lg" className="w-full sm:w-auto">
          {onlyPaypal
            ? t("Pagar con PayPal")
            : provider === "bizum"
              ? t("Pagar con Bizum")
              : provider === "transfer"
                ? t("Ver datos para la transferencia")
                : t("Pagar con tarjeta")}
        </Button>
      )}
      <p className="mt-2 text-sm text-tertiary">
        {providers.length > 1
          ? providers.includes("paypal")
            ? t("Pago seguro: con 3D Secure en la pasarela del banco o en PayPal.")
            : t("Pago seguro con 3D Secure en la pasarela que elijas.")
          : onlyPaypal
            ? t("Te llevamos a PayPal para completar el pago de forma segura.")
            : provider === "transfer"
              ? t(
                  "Te damos el IBAN y tu referencia; confirmamos la reserva en cuanto llega el dinero.",
                )
              : t(
                  "Pago seguro en la pasarela del banco ({provider}), con verificación 3D Secure.",
                  {
                    provider: GATEWAY_NAME[provider],
                  },
                )}
      </p>
    </form>
  );
}
