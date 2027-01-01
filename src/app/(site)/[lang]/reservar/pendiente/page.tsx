import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { ClearCart } from "@/components/cart/clear-cart";
import { FormAlert } from "@/components/forms/form-bits";
import { BookingSummary } from "@/components/booking/booking-summary";
import { WhatsAppCta } from "@/components/tours/empty-state";
import { ButtonLink } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/page-skeleton";
import { getBookingDetails } from "@/lib/booking/details";
import {
  isPickableMethod,
  nextGateway,
  payStepProviders,
  stripePublishableKey,
} from "@/lib/payments/config";
import { StripeEmbeddedPay } from "@/components/booking/stripe-embedded-pay";
import { AutoSwitchPay } from "@/components/booking/auto-switch-pay";
import { BankCheck } from "@/components/booking/bank-check";
import { PayForm } from "@/components/booking/pay-form";
import { TransferInstructions } from "@/components/booking/transfer-instructions";
import { transferConfig } from "@/lib/payments/bank-link";
import { formatIban, transferAllowed } from "@/lib/payments/transfer";
import { createAdminClient } from "@/lib/supabase/admin";
import { createT } from "@/lib/i18n/translate";
import { isLocale } from "@/lib/i18n/config";
import { notFound } from "next/navigation";
import { PaymentTrust } from "@/components/booking/payment-trust";
import { getGoogleRating } from "@/lib/content/queries";
import Link from "@/components/i18n/link";
import { Illustration } from "@/components/illustrations/illustration";

export async function generateMetadata({
  params,
}: PageProps<"/[lang]/reservar/pendiente">): Promise<Metadata> {
  const { lang } = await params;
  const title = "Pago de tu reserva";
  return { title: isLocale(lang) ? createT(lang)(title) : title, robots: { index: false } };
}

const NOTICES: Record<string, string> = {
  error:
    "El pago no se ha completado. Puedes intentarlo de nuevo, con la misma u otra forma de pago.",
  no_seats: "Lo sentimos: mientras tanto se han agotado las plazas de esta salida.",
  not_configured: "El pago con tarjeta no está disponible ahora mismo.",
  not_pending: "Esta reserva ya no está pendiente de pago.",
  not_found: "No encontramos esta reserva.",
  transfer_too_late:
    "La excursión es muy pronto para pagar por transferencia. Paga con tarjeta para asegurar tus plazas.",
};

/** Step 2 of checkout: review and pay (US-19). */
export default function PendingPage({
  params,
  searchParams,
}: PageProps<"/[lang]/reservar/pendiente">) {
  return (
    <div className="container-site max-w-2xl py-8 md:py-16">
      <Suspense fallback={<PageSkeleton />}>
        <Pending params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

function first(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value) ?? "";
}

async function Pending({
  params: routeParams,
  searchParams,
}: {
  params: PageProps<"/[lang]/reservar/pendiente">["params"];
  searchParams: PageProps<"/[lang]/reservar/pendiente">["searchParams"];
}) {
  await connection();
  const { lang: locale } = await routeParams;
  if (!isLocale(locale)) notFound();
  const t = createT(locale);
  const params = await searchParams;
  const booking = await getBookingDetails({ id: first(params.id) });
  const noticeKey = NOTICES[first(params.pago)];
  const notice = noticeKey ? t(noticeKey) : undefined;

  if (!booking)
    return (
      <>
        <Illustration name="lost" play="load" className="mb-4 aspect-[4/3] w-56 md:w-64" />
        <h1 className="text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-primary md:text-[2.5rem]">
          {t("No encontramos esta reserva")}
        </h1>
      </>
    );

  if (booking.status === "paid") {
    return (
      <>
        <h1 className="text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-primary md:text-[2.5rem]">
          {t("Esta reserva ya está pagada")}
        </h1>
        <BookingSummary booking={booking} locale={locale} />
        <div className="mt-6">
          <ButtonLink href={`/reservar/confirmada?id=${booking.id}`}>
            {t("Ver confirmación")}
          </ButtonLink>
        </div>
      </>
    );
  }

  if (booking.status !== "pending") {
    return (
      <>
        <Illustration name="card" play="load" className="mb-4 aspect-[4/3] w-56 md:w-64" />
        <h1 className="text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-primary md:text-[2.5rem]">
          {t("Reserva cancelada")}
        </h1>
        <p className="mt-2 text-tertiary">
          {t("La reserva {ref} ya no está activa.", { ref: booking.reference })}
        </p>
        <div className="mt-6">
          <WhatsAppCta
            locale={locale}
            message={t("Hola, tengo una pregunta sobre la reserva {ref}.", {
              ref: booking.reference,
            })}
          />
        </div>
      </>
    );
  }

  // After a refused card (or from the failed-payment email) Stripe is offered
  // as a second gateway when its keys are saved (owner, 2026-12-18).
  const method = first(params.metodo);
  const failed = first(params.pago) === "error";
  const starts = booking.cart?.lines.map((l) => l.startsAt) ?? [booking.departure.startsAt];
  const offered = (
    await payStepProviders(failed || method === "stripe", undefined, method === "bizum")
  ).filter((p) => p !== "transfer" || transferAllowed(starts));
  const wanted = isPickableMethod(method) ? method : failed ? "stripe" : "";
  const transfer = await pendingTransfer(booking.id, booking.reference);
  // The method picked on the checkout is the only one shown (owner,
  // 2026-12-25). After a failed payment, a pending transfer or "Elegir otro
  // método" (?metodo=todos) every method is offered again.
  const onlyPicked =
    !failed && !first(params.pago) && !transfer && offered.some((p) => p === wanted);
  const providers = onlyPicked ? offered.filter((p) => p === wanted) : offered;
  const preselected = providers.find((p) => p === wanted) ?? providers[0];
  const canPay = providers.length > 0;
  // After a Redsys (card or Bizum) failure the customer is sent on to Stripe
  // by itself (owner, 2027-01-01), but ONLY once the bank's own notification
  // has confirmed the refusal, so nobody can be charged twice. Until it
  // arrives the page re-checks every 3 s (5 tries, ?intento=n); with no answer
  // every method is shown as before. ?elegir=1 ("Pagar con otro método") stops it.
  const failedVia = first(params.fallo);
  const redsysTry =
    failed &&
    (failedVia === "redsys" || failedVia === "bizum") &&
    !transfer &&
    first(params.elegir) !== "1";
  const bank = redsysTry ? await lastRedsysStatus(booking.id) : null;
  const tries = Number(first(params.intento)) || 0;
  const checking = bank === "pending" && tries < 5;
  const autoNext = bank === "failed" ? nextGateway(failedVia, offered) : undefined;
  const hideIntro = checking || !!autoNext;
  // Stripe's card form opens inside this page when its public key is saved
  // (owner, 2027-01-01); ?embebido=0 falls back to the button version.
  const stripeKey =
    autoNext === "stripe" && first(params.embebido) !== "0" ? await stripePublishableKey() : null;
  return (
    <>
      <ClearCart />
      <h1 className="text-3xl leading-[1.15] font-semibold tracking-[-0.03em] text-primary md:text-[2.5rem]">
        {transfer ? t("Reserva pendiente de transferencia") : t("Revisa y paga tu reserva")}
      </h1>
      {!hideIntro && (
        <p className="mt-2 text-tertiary">
          {transfer
            ? t("Tus plazas están guardadas. Solo falta que llegue tu transferencia.")
            : t(
                "Guardamos tus plazas durante 15 minutos. La reserva se confirma en cuanto el banco autoriza el pago.",
              )}
        </p>
      )}
      {notice && !hideIntro && (
        <div className="mt-4">
          <FormAlert message={notice} />
        </div>
      )}
      {transfer && (
        <TransferInstructions
          locale={locale}
          iban={formatIban(transfer.iban)}
          holder={transfer.holder}
          amountCents={transfer.amountCents}
          reference={booking.reference}
          deadline={transfer.deadline}
        />
      )}
      <BookingSummary booking={booking} locale={locale} />
      {transfer && canPay && (
        <p className="mt-6 text-sm text-tertiary">
          {t("¿Prefieres pagar ahora de otra forma? También puedes:")}
        </p>
      )}
      {checking ? (
        <BankCheck
          locale={locale}
          nextHref={`/reservar/pendiente?id=${booking.id}&pago=error&fallo=${failedVia}&intento=${tries + 1}`}
        />
      ) : autoNext && stripeKey ? (
        <StripeEmbeddedPay
          bookingId={booking.id}
          locale={locale}
          publishableKey={stripeKey}
          paypalOffered={offered.includes("paypal")}
          chooseHref={`/reservar/pendiente?id=${booking.id}&pago=error&fallo=${failedVia}&elegir=1`}
          fallbackHref={`/reservar/pendiente?id=${booking.id}&pago=error&fallo=${failedVia}&embebido=0`}
        />
      ) : autoNext ? (
        <AutoSwitchPay
          bookingId={booking.id}
          locale={locale}
          next={autoNext}
          paypalOffered={offered.includes("paypal")}
          chooseHref={`/reservar/pendiente?id=${booking.id}&pago=error&fallo=${failedVia}&elegir=1`}
        />
      ) : canPay ? (
        <PayForm
          bookingId={booking.id}
          locale={locale}
          providers={transfer ? providers.filter((p) => p !== "transfer") : providers}
          preselected={preselected}
        />
      ) : null}
      {onlyPicked && offered.length > 1 && (
        <p className="mt-3 text-sm">
          <Link
            href={`/reservar/pendiente?id=${booking.id}&metodo=todos`}
            className="font-semibold text-brand-secondary underline-offset-4 hover:underline"
          >
            {t("Elegir otro método de pago")}
          </Link>
        </p>
      )}
      {canPay ? (
        <PaymentTrust rating={await getGoogleRating()} className="mt-6" />
      ) : (
        <p className="mt-6">
          {t(
            "El pago online no está disponible ahora mismo. Escríbenos por WhatsApp con tu referencia y te ayudamos a completar la reserva.",
          )}
        </p>
      )}
      <div className="mt-8 rounded-2xl bg-[#e8faef] p-5 ring-1 ring-[#25d366]/30 ring-inset">
        <p className="text-sm text-primary">
          {t(
            "¿Tienes algún problema con tu tarjeta? Escríbenos por WhatsApp y lo solucionamos contigo para que completes la reserva fácilmente.",
          )}
        </p>
        <div className="mt-4">
          <WhatsAppCta
            label="Escríbenos por WhatsApp"
            locale={locale}
            message={t("Hola, tengo un problema con el pago de mi reserva {ref}.", {
              ref: booking.reference,
            })}
          />
        </div>
      </div>
      <p className="mt-4 text-sm">
        <Link
          href={`/excursiones/${booking.tour.slug}`}
          className="font-semibold text-brand-secondary underline-offset-4 hover:underline"
        >
          {t("Ver la excursión")} →
        </Link>
      </p>
    </>
  );
}

/**
 * The state of this booking's latest Redsys try: "failed" only when the bank's
 * notification said so (raw_event saved), "pending" while no answer arrived.
 */
async function lastRedsysStatus(bookingId: string): Promise<string | null> {
  const { data } = await createAdminClient()
    .from("payments")
    .select("status, raw_event")
    .eq("booking_id", bookingId)
    .eq("provider", "redsys")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data) return null;
  if (data.status === "failed" && !data.raw_event) return null;
  return data.status;
}

/** The transfer this booking is waiting for, with the account to pay into. */
async function pendingTransfer(bookingId: string, reference: string) {
  const [{ data: payment }, bank] = await Promise.all([
    createAdminClient()
      .from("payments")
      .select("amount_cents")
      .eq("provider", "transfer")
      .eq("provider_ref", reference)
      .eq("status", "pending")
      .maybeSingle(),
    transferConfig(),
  ]);
  if (!payment || !bank) return null;
  const { data: hold } = await createAdminClient()
    .from("seat_holds")
    .select("expires_at")
    .eq("booking_id", bookingId)
    .eq("status", "held")
    .order("expires_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return { ...bank, amountCents: payment.amount_cents, deadline: hold?.expires_at ?? null };
}
