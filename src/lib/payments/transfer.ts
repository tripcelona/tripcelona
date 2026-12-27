import { TRANSFER_OFFERED } from "./transfer-switch";
import { creditCents, payerText, type EbTransaction } from "./enable-banking";

/**
 * Bank transfers straight to the company account. Each booking has its own
 * reference (TC-2026-0076); the customer writes it in the transfer's
 * "concepto", and the bank sync matches incoming money to it.
 */

export { TRANSFER_OFFERED };

/** How long seats stay held while we wait for the money. */
export const TRANSFER_HOLD_HOURS = 48;
/** Transfers are only offered when the trip is at least this far away. */
export const TRANSFER_MIN_DAYS_BEFORE = 3;

export function transferAllowed(
  startsAt: string[],
  now = Date.now(),
  offered = TRANSFER_OFFERED,
): boolean {
  if (!offered || !startsAt.length) return false;
  const first = Math.min(...startsAt.map((s) => new Date(s).getTime()));
  return first - now >= TRANSFER_MIN_DAYS_BEFORE * 24 * 3600 * 1000;
}

/** "ES12 3456 7890 ..." for display; validation is the bank's job. */
export function formatIban(iban: string): string {
  return iban
    .replace(/\s+/g, "")
    .toUpperCase()
    .replace(/(.{4})/g, "$1 ")
    .trim();
}

export function isIban(value: string): boolean {
  const v = value.replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(v)) return false;
  const moved = v.slice(4) + v.slice(0, 4);
  const digits = moved.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  let rest = 0;
  for (const d of digits) rest = (rest * 10 + Number(d)) % 97;
  return rest === 1;
}

/**
 * Does what the payer wrote contain this booking reference? Spaces, dashes
 * and the "TC" prefix are optional (people type "tc 2026 0076" or
 * "20260076"), but the number must not run on into more digits.
 */
export function mentionsReference(t: EbTransaction, reference: string): boolean {
  const m = /^TC-?(\d{4})-?(\d+)$/i.exec(reference.trim());
  if (!m) return payerText(t).includes(reference.toUpperCase().replace(/[^A-Z0-9]/g, ""));
  const text = [...(t.remittance_information ?? []), t.reference_number ?? ""]
    .join(" ")
    .toUpperCase();
  const pattern = new RegExp(`(?<!\\d)${m[1]}[\\s.\\-/]*0*${Number(m[2])}(?!\\d)`);
  return pattern.test(text);
}

const words = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toUpperCase()
    .split(/[^A-Z]+/)
    .filter((w) => w.length >= 3);

/** At least one name word in common ("MARIA GARCIA LOPEZ" vs "María García"). */
export function sameNameish(a: string, b: string): boolean {
  const set = new Set(words(a));
  return words(b).some((w) => set.has(w));
}

export type PendingTransfer = {
  paymentId: string;
  reference: string;
  amountCents: number;
  customerName: string;
  createdAt: string;
};

export type TransferMatch =
  | { kind: "match"; pending: PendingTransfer; cents: number; how: "reference" | "name" }
  | { kind: "short"; pending: PendingTransfer; cents: number }
  | { kind: "unmatched"; cents: number; sameAmount: PendingTransfer[] }
  | null;

/**
 * What one bank movement means. A reference wins; without one, an exact
 * amount from a payer with the customer's name matches only when a single
 * pending transfer fits. Money short of the total never confirms.
 */
export function matchTransaction(t: EbTransaction, pending: PendingTransfer[]): TransferMatch {
  const cents = creditCents(t);
  if (cents === null) return null;
  const byRef = pending.find((p) => mentionsReference(t, p.reference));
  if (byRef) {
    return cents >= byRef.amountCents
      ? { kind: "match", pending: byRef, cents, how: "reference" }
      : { kind: "short", pending: byRef, cents };
  }
  const sameAmount = pending.filter((p) => p.amountCents === cents);
  const payer = t.debtor?.name ?? "";
  const named = payer ? sameAmount.filter((p) => sameNameish(p.customerName, payer)) : [];
  if (named.length === 1) return { kind: "match", pending: named[0], cents, how: "name" };
  return { kind: "unmatched", cents, sameAmount };
}
