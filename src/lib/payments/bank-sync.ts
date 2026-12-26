import "server-only";
import { createHash } from "node:crypto";
import { ownerEmail } from "@/lib/email/config";
import { sendEmail } from "@/lib/email/send";
import { sendBookingEmail } from "@/lib/email/booking-emails";
import { siteUrl } from "@/lib/seo/site-url";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  bankLinkActive,
  ebFetch,
  enableBankingCreds,
  getBankLink,
  getSyncStatus,
  rememberAccountIban,
  companyAccountUids,
  setSyncStatus,
} from "./bank-link";
import { transactionKey, type EbTransaction } from "./enable-banking";
import { paymentEnv } from "./secrets";
import { applyTransferResult } from "./service";
import { matchTransaction, type PendingTransfer } from "./transfer";

/**
 * Banks only allow a few unattended reads a day (PSD2: about 4 per account),
 * so the sync runs only while a transfer is awaited, and at most this often.
 */
export const SYNC_EVERY_MINUTES = 240;
/** Transfers we keep looking for after the customer chose to pay that way. */
const LOOKBACK_DAYS = 10;

export type SyncReport = {
  ran: boolean;
  reason?: string;
  pending?: number;
  movements?: number;
  matched?: string[];
  notices?: number;
};

/** Pending transfer payments, with the reference and name to match against. */
async function pendingTransfers(): Promise<PendingTransfer[]> {
  const since = new Date(Date.now() - LOOKBACK_DAYS * 24 * 3600_000).toISOString();
  const { data } = await createAdminClient()
    .from("payments")
    .select("id, provider_ref, amount_cents, created_at, bookings(customer_name)")
    .eq("provider", "transfer")
    .eq("status", "pending")
    .gte("created_at", since);
  return (data ?? []).map((p) => ({
    paymentId: p.id,
    reference: p.provider_ref,
    amountCents: p.amount_cents,
    customerName: (p.bookings as { customer_name?: string } | null)?.customer_name ?? "",
    createdAt: p.created_at,
  }));
}

/** Read every movement of the linked accounts since `from` (YYYY-MM-DD). */
async function readMovements(
  from: string,
): Promise<{ ok: boolean; list: EbTransaction[]; error?: string }> {
  const creds = enableBankingCreds(await paymentEnv());
  const link = await getBankLink();
  if (!creds || !link) return { ok: false, list: [], error: "not_linked" };
  await rememberAccountIban(link).catch(() => null);
  const uids = await companyAccountUids(link);
  if (!uids.length) return { ok: false, list: [], error: "company_account_not_linked" };
  const list: EbTransaction[] = [];
  for (const uid of uids) {
    let key: string | undefined;
    for (let page = 0; page < 20; page++) {
      const qs = new URLSearchParams({ date_from: from });
      if (key) qs.set("continuation_key", key);
      const res = await ebFetch<{
        transactions?: EbTransaction[];
        continuation_key?: string | null;
        message?: string;
      }>(creds, `/accounts/${encodeURIComponent(uid)}/transactions?${qs}`);
      if (res.status !== 200 || !res.body)
        return {
          ok: false,
          list,
          error: `HTTP ${res.status} ${res.body?.message ?? ""}`.trim(),
        };
      list.push(...(res.body.transactions ?? []));
      key = res.body.continuation_key ?? undefined;
      if (!key) break;
    }
  }
  return { ok: true, list };
}

/** Remember a movement we already told the owner about (true = first time). */
async function firstNotice(key: string, payload: Record<string, string>): Promise<boolean> {
  const { data } = await createAdminClient()
    .from("payment_events")
    .upsert(
      { provider: "transfer_notice", provider_ref: "-", event_key: key, payload },
      { onConflict: "provider,event_key", ignoreDuplicates: true },
    )
    .select("id");
  return !!data?.length;
}

async function mailOwner(subject: string, text: string, key: string) {
  const to = await ownerEmail();
  if (!to) return;
  await sendEmail({
    to,
    idempotencyKey: `banco:${createHash("sha1").update(key).digest("hex")}`,
    subject,
    text,
    html: `<p>${text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>")}</p>`,
  }).catch((error) => console.error("[banco] owner email failed", error));
}

const euros = (cents: number) => `${(cents / 100).toFixed(2).replace(".", ",")} €`;

/**
 * Match incoming bank movements to bookings paid by transfer. Confirmed ones
 * get their tickets like a card payment; doubtful ones only email the owner.
 * `force` (the admin's "Comprobar ahora") skips the wait between reads.
 */
export async function syncBankTransfers({ force = false } = {}): Promise<SyncReport> {
  const link = await getBankLink();
  if (!bankLinkActive(link)) return { ran: false, reason: "not_linked" };
  await rememberAccountIban(link!).catch(() => null);
  const pending = await pendingTransfers();
  if (!pending.length && !force) return { ran: false, reason: "nothing_pending", pending: 0 };

  const status = await getSyncStatus();
  const last = status.lastRunAt ? new Date(status.lastRunAt).getTime() : 0;
  if (!force && Date.now() - last < SYNC_EVERY_MINUTES * 60_000)
    return { ran: false, reason: "too_soon", pending: pending.length };

  const oldest = pending.reduce(
    (min, p) => Math.min(min, new Date(p.createdAt).getTime()),
    Date.now(),
  );
  const from = new Date(oldest - 24 * 3600_000).toISOString().slice(0, 10);
  await setSyncStatus({ lastRunAt: new Date().toISOString() });
  const read = await readMovements(from);
  if (!read.ok) {
    await setSyncStatus({ lastError: read.error ?? "error" });
    return { ran: true, reason: read.error, pending: pending.length };
  }

  const report: SyncReport = {
    ran: true,
    pending: pending.length,
    movements: read.list.length,
    matched: [],
    notices: 0,
  };
  let open = [...pending];
  for (const t of read.list) {
    if (t.status && !["BOOK", "booked"].includes(t.status)) continue; // pending movements can still bounce
    const m = matchTransaction(t, open);
    if (!m) continue;
    const key = transactionKey(t);
    const payer = { name: t.debtor?.name ?? "", iban: t.debtor_account?.iban ?? "" };

    if (m.kind === "match") {
      const extra = m.cents - m.pending.amountCents;
      const outcome = await applyTransferResult({
        order: m.pending.reference,
        eventKey: key,
        authorized: true,
        // An overpayment still confirms; the owner is told to return the rest.
        amountCents: m.pending.amountCents,
        payload: {
          transaction: key,
          amount: (m.cents / 100).toFixed(2),
          booking_date: t.booking_date ?? t.value_date ?? "",
          debtor_name: payer.name,
          debtor_iban: payer.iban,
          concept: (t.remittance_information ?? []).join(" ").slice(0, 200),
          matched_by: m.how,
        },
      });
      if (outcome === "paid") report.matched!.push(m.pending.reference);
      open = open.filter((p) => p.paymentId !== m.pending.paymentId);
      if (
        outcome === "paid" &&
        extra > 0 &&
        (await firstNotice(`extra:${key}`, { ref: m.pending.reference }))
      ) {
        report.notices!++;
        const { data } = await createAdminClient()
          .from("payments")
          .select("booking_id")
          .eq("id", m.pending.paymentId)
          .single();
        if (data)
          await sendBookingEmail(data.booking_id, "owner_alert", {
            force: true,
            note: `Transferencia de ${euros(m.cents)}: ${euros(extra)} de más. Devuelve la diferencia a ${payer.name || "el cliente"} (${payer.iban || "IBAN no disponible"}).`,
          });
      }
    } else if (m.kind === "short") {
      if (await firstNotice(key, { ref: m.pending.reference })) {
        report.notices!++;
        await mailOwner(
          `Transferencia incompleta para ${m.pending.reference}`,
          `Ha llegado una transferencia de ${euros(m.cents)} con la referencia ${m.pending.reference}, pero la reserva cuesta ${euros(m.pending.amountCents)}. No se ha confirmado.\nOrdenante: ${payer.name || "?"} (${payer.iban || "IBAN no disponible"}).\nRevisa la reserva: ${siteUrl()}/admin/reservas`,
          key,
        );
      }
    } else if (m.sameAmount.length) {
      // Same amount as a booking we wait for, but no reference and no matching name.
      if (await firstNotice(key, { amount: String(m.cents) })) {
        report.notices!++;
        await mailOwner(
          `Transferencia sin referencia de ${euros(m.cents)}`,
          `Ha llegado una transferencia de ${euros(m.cents)} sin referencia de reserva.\nOrdenante: ${payer.name || "?"} (${payer.iban || "IBAN no disponible"}). Concepto: ${(t.remittance_information ?? []).join(" ") || "(vacío)"}.\nPuede ser de: ${m.sameAmount.map((p) => `${p.reference} (${p.customerName})`).join(", ")}.\nSi es de una de ellas, márcala como pagada en el admin: ${siteUrl()}/admin/reservas`,
          key,
        );
      }
    }
  }
  await setSyncStatus({
    lastOkAt: new Date().toISOString(),
    lastError: null,
    lastMatched: report.matched!.length,
  });
  return report;
}

/** Email the owner when the bank access is about to expire (once a day, last 10 days). */
export async function warnBankExpiry(): Promise<boolean> {
  const link = await getBankLink();
  if (!link) return false;
  const left = new Date(link.validUntil).getTime() - Date.now();
  if (left > 10 * 24 * 3600_000) return false;
  const today = new Date().toISOString().slice(0, 10);
  const status = await getSyncStatus();
  if (status.expiryWarnedOn === today) return false;
  await setSyncStatus({ expiryWarnedOn: today });
  const days = Math.max(0, Math.ceil(left / (24 * 3600_000)));
  await mailOwner(
    days > 0
      ? `La conexión con el banco caduca en ${days} días`
      : "La conexión con el banco ha caducado",
    `${days > 0 ? `En ${days} días` : "Ya"} la web deja de ver los pagos por transferencia y no los confirma sola (el pago por transferencia se oculta mientras tanto).\nPara renovarla (2 minutos): ${siteUrl()}/admin/pagos > "Conectar banco", entra con tu usuario de Sabadell y confirma en la app.`,
    `expiry:${today}`,
  );
  return true;
}
