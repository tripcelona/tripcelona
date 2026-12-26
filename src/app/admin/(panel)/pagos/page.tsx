import type { Metadata } from "next";
import { AlertTriangle, CreditCard, Clock, Landmark, RotateCcw, XCircle } from "lucide-react";
import { Badge } from "@/components/shadcn/badge";
import { Button as ScButton } from "@/components/shadcn/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/shadcn/misc";
import Link from "next/link";
import {
  EmptyState,
  PageTitle,
  Panel,
  StatCard,
  StatGrid,
  Table,
  td,
  th,
} from "@/components/admin/ui";
import { Button } from "@/components/admin/button";
import { Flash } from "@/components/admin/flash";
import { Checkbox, Input, Select, Textarea } from "@/components/admin/fields";
import { PasswordInput } from "@/components/admin/password-input";
import { SettingsRow } from "@/components/admin/settings";
import {
  connectBank,
  savePaymentCredentials,
  syncBankNow,
} from "@/lib/admin/payment-credentials-actions";
import {
  bankLinkActive,
  BANK_CALLBACK_PATH,
  getBankLink,
  getSyncStatus,
  transferConfig,
} from "@/lib/payments/bank-link";
import { SYNC_EVERY_MINUTES } from "@/lib/payments/bank-sync";
import { formatIban } from "@/lib/payments/transfer";
import { requireStaff } from "@/lib/auth/staff";
import {
  paymentEnv,
  savedPaymentValues,
  type PaymentEnv,
  type PaymentField,
} from "@/lib/payments/secrets";
import { paypalWebhookRegistered, PAYPAL_WEBHOOK_PATH } from "@/lib/payments/paypal-setup";
import {
  activeProvider,
  cardProviders,
  paycometConfig,
  paypalConfig,
  redsysConfig,
  stripeConfig,
  stripeKeyProblem,
} from "@/lib/payments/config";
import { siteUrl } from "@/lib/seo/site-url";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Pagos" };

const PROVIDERS = {
  stripe: {
    label: "Stripe",
    configured: (e: PaymentEnv) => stripeConfig(e),
    hook: "/api/pagos/stripe/webhook",
  },
  paycomet: {
    label: "PAYCOMET (Banco Sabadell)",
    configured: (e: PaymentEnv) => paycometConfig(e),
    hook: "/api/pagos/paycomet/notificacion",
  },
  redsys: {
    label: "Redsys",
    configured: (e: PaymentEnv) => redsysConfig(e),
    hook: "/api/pagos/redsys/notificacion",
  },
  paypal: {
    label: "PayPal",
    configured: (e: PaymentEnv) => paypalConfig(e),
    hook: PAYPAL_WEBHOOK_PATH,
  },
} as const;

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  succeeded: "Cobrado",
  failed: "Fallido",
  refunded: "Devuelto",
};

const when = (iso: string) =>
  new Date(iso).toLocaleString("es-ES", {
    dateStyle: "short",
    timeStyle: "short",
    timeZone: "Europe/Madrid",
  });

/** Which gateway is live, whether each one is configured, and the latest payments. */
export default async function Payments({ searchParams }: PageProps<"/admin/pagos">) {
  await requireStaff("owner");
  const { ok, error } = await searchParams;
  const env = await paymentEnv();
  const saved = await savedPaymentValues();
  const active = await activeProvider(env);
  const cards = await cardProviders(env);
  const wanted = env.PAYMENT_PROVIDER || "redsys";
  const configured = {
    stripe: !!(await stripeConfig(env)),
    paycomet: !!(await paycometConfig(env)),
    redsys: !!(await redsysConfig(env)),
    paypal: !!(await paypalConfig(env)),
  };
  const paypalHook = configured.paypal ? await paypalWebhookRegistered() : null;
  const [bankLink, bankSync, transfer] = await Promise.all([
    getBankLink(),
    getSyncStatus(),
    transferConfig(env),
  ]);
  const bankOn = bankLinkActive(bankLink);
  /** Where a setting comes from, never its value. */
  const source = (f: PaymentField) =>
    saved[f] ? "Guardada en el admin" : process.env[f] ? "En Vercel" : "Falta";
  const db = await createClient();

  const [{ data: recent }, { data: events }] = await Promise.all([
    db
      .from("payments")
      .select(
        "id, provider, provider_ref, amount_cents, status, created_at, bookings(id, reference)",
      )
      .order("created_at", { ascending: false })
      .limit(50),
    db
      .from("payment_events")
      .select("provider, received_at")
      .order("received_at", { ascending: false })
      .limit(200),
  ]);

  const rows = recent ?? [];
  const sum = (status: string) =>
    rows.filter((p) => p.status === status).reduce((n, p) => n + p.amount_cents, 0);
  const count = (status: string) => rows.filter((p) => p.status === status).length;
  const lastEvent = (provider: string) => events?.find((e) => e.provider === provider)?.received_at;

  return (
    <>
      <PageTitle description="Estado de la pasarela de pago y los últimos 50 pagos.">
        Pagos
      </PageTitle>

      <Flash ok={ok} error={error} />
      <StatGrid>
        <StatCard
          icon={CreditCard}
          label="Cobrado"
          value={formatPrice(sum("succeeded"))}
          hint={`${count("succeeded")} pagos`}
        />
        <StatCard
          icon={RotateCcw}
          label="Devuelto"
          value={formatPrice(sum("refunded"))}
          hint={`${count("refunded")} pagos`}
        />
        <StatCard
          icon={XCircle}
          label="Fallidos"
          value={String(count("failed"))}
          hint="intentos rechazados"
        />
        <StatCard
          icon={Clock}
          label="Pendientes"
          value={String(count("pending"))}
          hint="sin confirmar"
        />
      </StatGrid>

      <div className="mt-6">
        <Panel
          title="Pasarelas"
          description={
            active
              ? `Ahora se cobra con ${[...cards.map((c) => PROVIDERS[c].label), ...(configured.paypal ? ["PayPal"] : [])].join(", ")}.`
              : `Está elegida la pasarela «${wanted}», pero faltan sus claves: la web ofrece WhatsApp en lugar de pagar con tarjeta.`
          }
        >
          <Table>
            <thead>
              <tr>
                <th className={th}>Pasarela</th>
                <th className={th}>Claves</th>
                <th className={th}>En uso</th>
                <th className={th}>Último aviso recibido</th>
                <th className={th}>URL de avisos</th>
              </tr>
            </thead>
            <tbody>
              {(Object.keys(PROVIDERS) as (keyof typeof PROVIDERS)[]).map((k) => {
                const p = PROVIDERS[k];
                const last = lastEvent(k);
                return (
                  <tr key={k}>
                    <td className={td}>{p.label}</td>
                    <td className={td}>
                      {configured[k] ? "Configuradas" : "Faltan"}
                      {k === "stripe" && stripeKeyProblem(env.STRIPE_SECRET_KEY) && (
                        <span className="mt-1 block text-error-primary">
                          {stripeKeyProblem(env.STRIPE_SECRET_KEY)}
                        </span>
                      )}
                    </td>
                    <td className={td}>
                      {k === "paypal"
                        ? configured.paypal
                          ? `Sí${env.PAYPAL_ENV === "sandbox" ? " (pruebas)" : ""}`
                          : "No"
                        : (cards as string[]).includes(k)
                          ? "Sí"
                          : "No"}
                      {k === "paypal" && paypalHook === false && (
                        <span className="mt-1 block text-warning-primary">
                          Webhook sin registrar: vuelve a guardar las claves de PayPal.
                        </span>
                      )}
                    </td>
                    <td className={td}>{last ? when(last) : "Nunca"}</td>
                    <td className={`${td} font-mono text-xs`}>{siteUrl() + p.hook}</td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        </Panel>
      </div>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Landmark aria-hidden className="size-4" />
            Transferencia bancaria
          </CardTitle>
          <CardDescription>
            El cliente paga por transferencia a la cuenta de la empresa con su referencia en el
            concepto. La web lee la cuenta (solo lectura), confirma la reserva y envía el billete
            sola.
          </CardDescription>
          <CardAction>
            <Badge variant={transfer ? "default" : "secondary"}>
              {transfer ? "Activa" : "No visible"}
            </Badge>
          </CardAction>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          {bankSync.lastError ? (
            <Alert variant="destructive">
              <AlertTriangle aria-hidden />
              <AlertTitle>Última lectura con error</AlertTitle>
              <AlertDescription>
                {bankSync.lastError === "company_account_not_linked"
                  ? "La cuenta de la empresa (el IBAN de cobro) no está entre las cuentas conectadas. Pulsa «Volver a conectar banco» y elige solo la cuenta de Tripcelona S.L."
                  : bankSync.lastError}
              </AlertDescription>
            </Alert>
          ) : bankLink && !bankOn ? (
            <Alert variant="warning">
              <AlertTriangle aria-hidden />
              <AlertTitle>El permiso del banco ha caducado</AlertTitle>
              <AlertDescription>
                Pulsa «Volver a conectar banco» para seguir confirmando transferencias.
              </AlertDescription>
            </Alert>
          ) : null}
          <dl className="divide-y divide-sc-border rounded-lg border border-sc-border">
            {[
              [
                "IBAN de cobro",
                env.TRANSFER_IBAN || bankSync.accountIban ? (
                  <span className="font-mono">
                    {formatIban(env.TRANSFER_IBAN || bankSync.accountIban!)}
                    {env.TRANSFER_IBAN ? "" : " (leído del banco)"}
                  </span>
                ) : (
                  "Falta (en «Claves de pago»)"
                ),
              ],
              [
                "Claves de Enable Banking",
                env.ENABLE_BANKING_APP_ID && env.ENABLE_BANKING_PRIVATE_KEY
                  ? "Guardadas"
                  : "Faltan (en «Claves de pago»)",
              ],
              [
                "Banco",
                bankLink
                  ? `${bankLink.bank}, ${bankOn ? "conectado" : "caducado"} hasta el ${when(bankLink.validUntil)}`
                  : "Sin conectar",
              ],
              [
                "Última lectura",
                `${bankSync.lastOkAt ? when(bankSync.lastOkAt) : "Nunca"} · cada ${SYNC_EVERY_MINUTES / 60} h mientras haya transferencias pendientes`,
              ],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <dt className="shrink-0 text-sc-muted-foreground">{label}</dt>
                <dd className="font-medium sm:text-right">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-sc-muted-foreground">
            URL de retorno para la app de Enable Banking:{" "}
            <span className="font-mono break-all">{siteUrl() + BANK_CALLBACK_PATH}</span>
          </p>
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <form action={connectBank}>
            <ScButton type="submit">
              {bankLink ? "Volver a conectar banco" : "Conectar banco"}
            </ScButton>
          </form>
          {bankOn && (
            <form action={syncBankNow}>
              <ScButton type="submit" variant="outline">
                Comprobar ahora
              </ScButton>
            </form>
          )}
        </CardFooter>
      </Card>

      <div className="mt-6">
        <Panel
          title="Claves de pago"
          description="Pega aquí las claves de la pasarela y guarda. Se guardan cifradas y no se vuelven a mostrar. Deja un campo vacío para no cambiarlo."
        >
          <form action={savePaymentCredentials} autoComplete="off" className="px-4 pb-5 md:px-5">
            <SettingsRow
              label="Pasarela en uso"
              description="Redsys y Stripe se ofrecen las dos cuando tienen sus claves guardadas (Redsys primero). Elige Stripe para ponerla primero, o PAYCOMET para añadirla."
            >
              <Select
                name="PAYMENT_PROVIDER"
                label="Pasarela"
                defaultValue=""
                hint={source("PAYMENT_PROVIDER")}
              >
                <option value="">No cambiar (ahora: {wanted})</option>
                <option value="both">Redsys, Stripe y PAYCOMET (el cliente elige)</option>
                <option value="stripe">Stripe primero (y Redsys)</option>
                <option value="paycomet">Redsys, Stripe y PAYCOMET (Banco Sabadell)</option>
                <option value="redsys">Redsys primero (y Stripe)</option>
              </Select>
            </SettingsRow>
            <SettingsRow
              label="Stripe"
              description="Stripe > Developers > API keys (clave secreta) y Webhooks (secreto de firma)."
            >
              <PasswordInput
                label="Clave secreta (sk_live_… o rk_live_…)"
                name="STRIPE_SECRET_KEY"
                autoComplete="off"
                placeholder={source("STRIPE_SECRET_KEY")}
              />
              <PasswordInput
                label="Secreto del webhook (whsec_…)"
                name="STRIPE_WEBHOOK_SECRET"
                autoComplete="off"
                placeholder={source("STRIPE_WEBHOOK_SECRET")}
              />
              <p className="text-sm text-tertiary">
                URL del webhook en Stripe:{" "}
                <span className="font-mono text-xs">{siteUrl() + PROVIDERS.stripe.hook}</span>
              </p>
              <Checkbox label="Quitar las claves de Stripe guardadas aquí" name="clear_stripe" />
            </SettingsRow>
            <SettingsRow
              label="PAYCOMET (Banco Sabadell)"
              description="Panel PAYCOMET > Mis productos > Configurar producto."
            >
              <PasswordInput
                label="API key"
                name="PAYCOMET_API_KEY"
                autoComplete="off"
                placeholder={source("PAYCOMET_API_KEY")}
              />
              <Input
                label="Terminal"
                name="PAYCOMET_TERMINAL"
                autoComplete="off"
                placeholder={source("PAYCOMET_TERMINAL")}
              />
              <Input
                label="Código de cliente (FUC)"
                name="PAYCOMET_CUSTOMER_CODE"
                autoComplete="off"
                placeholder={source("PAYCOMET_CUSTOMER_CODE")}
              />
              <PasswordInput
                label="Contraseña del producto"
                name="PAYCOMET_PASSWORD"
                autoComplete="off"
                placeholder={source("PAYCOMET_PASSWORD")}
              />
              <Checkbox
                label="Quitar las claves de PAYCOMET guardadas aquí"
                name="clear_paycomet"
              />
            </SettingsRow>
            <SettingsRow
              label="PayPal"
              description="developer.paypal.com > Apps & Credentials > (Live) tu app: Client ID y Secret. Al guardar, la web comprueba las claves y registra sola el webhook. PayPal se ofrece junto a la tarjeta."
            >
              <Input
                label="Client ID"
                name="PAYPAL_CLIENT_ID"
                autoComplete="off"
                placeholder={source("PAYPAL_CLIENT_ID")}
              />
              <PasswordInput
                label="Secret"
                name="PAYPAL_CLIENT_SECRET"
                autoComplete="off"
                placeholder={source("PAYPAL_CLIENT_SECRET")}
              />
              <Select name="PAYPAL_ENV" label="Entorno" defaultValue="" hint={source("PAYPAL_ENV")}>
                <option value="">No cambiar (por defecto: real)</option>
                <option value="sandbox">Pruebas (sandbox)</option>
                <option value="live">Real</option>
              </Select>
              <p className="text-sm text-tertiary">
                URL del webhook en PayPal:{" "}
                <span className="font-mono text-xs">{siteUrl() + PAYPAL_WEBHOOK_PATH}</span>
              </p>
              <Checkbox label="Quitar las claves de PayPal guardadas aquí" name="clear_paypal" />
            </SettingsRow>
            <SettingsRow
              label="Transferencia bancaria"
              description="IBAN donde cobra la empresa y la app de Enable Banking (enablebanking.com > API applications: Application ID y el archivo .pem descargado al crearla)."
            >
              <Input
                label="IBAN de la empresa"
                name="TRANSFER_IBAN"
                autoComplete="off"
                placeholder={
                  env.TRANSFER_IBAN
                    ? formatIban(env.TRANSFER_IBAN)
                    : "ES00 0000 0000 0000 0000 0000"
                }
              />
              <Input
                label="Titular de la cuenta"
                name="TRANSFER_HOLDER"
                autoComplete="off"
                placeholder={env.TRANSFER_HOLDER || "Tripcelona S.L."}
              />
              <Input
                label="Enable Banking: Application ID"
                name="ENABLE_BANKING_APP_ID"
                autoComplete="off"
                placeholder={source("ENABLE_BANKING_APP_ID")}
              />
              <Textarea
                label="Enable Banking: clave privada (contenido del archivo .pem)"
                name="ENABLE_BANKING_PRIVATE_KEY"
                autoComplete="off"
                rows={3}
                placeholder={source("ENABLE_BANKING_PRIVATE_KEY")}
              />
              <Checkbox
                label="Quitar los datos de transferencia guardados aquí"
                name="clear_transfer"
              />
            </SettingsRow>
            <SettingsRow
              label="Redsys"
              description="Pasarela de tarjeta del banco. Bizum usa el mismo comercio: el banco debe tenerlo activado en el terminal."
            >
              <Input
                label="Código de comercio"
                name="REDSYS_MERCHANT_CODE"
                autoComplete="off"
                placeholder={source("REDSYS_MERCHANT_CODE")}
              />
              <Input
                label="Terminal"
                name="REDSYS_TERMINAL"
                autoComplete="off"
                placeholder={source("REDSYS_TERMINAL")}
              />
              <PasswordInput
                label="Clave secreta"
                name="REDSYS_SECRET_KEY"
                autoComplete="off"
                placeholder={source("REDSYS_SECRET_KEY")}
              />
              <Select name="REDSYS_ENV" label="Entorno" defaultValue="" hint={source("REDSYS_ENV")}>
                <option value="">No cambiar</option>
                <option value="test">Pruebas</option>
                <option value="live">Real</option>
              </Select>
              <Select
                name="REDSYS_BIZUM"
                label="Bizum (mismo comercio y terminal de Redsys)"
                defaultValue=""
                hint={source("REDSYS_BIZUM")}
              >
                <option value="">No cambiar</option>
                <option value="on">Activado: botón «Pagar con Bizum» en el checkout</option>
                <option value="off">Desactivado</option>
              </Select>
              <Checkbox label="Quitar las claves de Redsys guardadas aquí" name="clear_redsys" />
            </SettingsRow>
            <div className="mt-5 flex justify-end">
              <Button type="submit">Guardar claves</Button>
            </div>
          </form>
        </Panel>
      </div>

      <div className="mt-6">
        <Panel title="Últimos pagos">
          {rows.length ? (
            <Table>
              <thead>
                <tr>
                  <th className={th}>Fecha</th>
                  <th className={th}>Reserva</th>
                  <th className={th}>Pasarela</th>
                  <th className={th}>Importe</th>
                  <th className={th}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.id}>
                    <td className={`${td} whitespace-nowrap`}>{when(p.created_at)}</td>
                    <td className={td}>
                      <Link
                        href={`/admin/reservas/${p.bookings.id}`}
                        className="font-medium text-primary hover:text-brand-secondary"
                      >
                        {p.bookings.reference}
                      </Link>
                    </td>
                    <td className={td}>{p.provider}</td>
                    <td className={td}>{formatPrice(p.amount_cents)}</td>
                    <td className={td}>{STATUS_LABELS[p.status] ?? p.status}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            <EmptyState illustration="tickets" title="Aún no hay pagos">
              Aparecerán aquí en cuanto alguien intente pagar una reserva.
            </EmptyState>
          )}
        </Panel>
      </div>
    </>
  );
}
