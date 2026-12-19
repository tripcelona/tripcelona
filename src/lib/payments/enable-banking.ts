import { createSign } from "node:crypto";

/**
 * Enable Banking (PSD2 account information, read-only) over plain HTTPS. The
 * owner's own app runs in Enable Banking's free "restricted" mode, which may
 * only read accounts the owner linked themself. Requests are signed with a
 * short JWT (RS256) whose `kid` is the application id.
 */
export const ENABLE_BANKING_URL = "https://api.enablebanking.com";

export type EnableBankingCredentials = { appId: string; privateKey: string };

const b64url = (input: string | Buffer) => Buffer.from(input).toString("base64url");

/** The PEM as pasted: real newlines, or "\n" written out on one line. */
export function normalizePem(pem: string): string {
  return pem.replace(/\\n/g, "\n").trim();
}

export function signJwt(creds: EnableBankingCredentials, now = Date.now()): string {
  const iat = Math.floor(now / 1000);
  const header = b64url(JSON.stringify({ typ: "JWT", alg: "RS256", kid: creds.appId }));
  const body = b64url(
    JSON.stringify({
      iss: "enablebanking.com",
      aud: "api.enablebanking.com",
      iat,
      exp: iat + 3600,
    }),
  );
  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${body}`);
  return `${header}.${body}.${signer.sign(normalizePem(creds.privateKey)).toString("base64url")}`;
}

export type EbTransaction = {
  entry_reference?: string | null;
  transaction_id?: string | null;
  transaction_amount?: { currency?: string; amount?: string };
  credit_debit_indicator?: "CRDT" | "DBIT" | string;
  status?: string;
  booking_date?: string | null;
  value_date?: string | null;
  remittance_information?: string[] | null;
  debtor?: { name?: string | null } | null;
  debtor_account?: { iban?: string | null } | null;
  reference_number?: string | null;
};

/** A stable id for a bank movement, even when the bank gives no id. */
export function transactionKey(t: EbTransaction): string {
  return (
    t.entry_reference ||
    t.transaction_id ||
    [
      t.booking_date ?? t.value_date ?? "",
      t.transaction_amount?.amount ?? "",
      (t.remittance_information ?? []).join(" "),
      t.debtor?.name ?? "",
    ].join("|")
  );
}

/** Everything the payer wrote, in one upper-case string without spaces or dashes. */
export function payerText(t: EbTransaction): string {
  return [...(t.remittance_information ?? []), t.reference_number ?? ""]
    .join(" ")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "");
}

/** Incoming EUR money as cents; null for outgoing or other currencies. */
export function creditCents(t: EbTransaction): number | null {
  if (t.credit_debit_indicator && t.credit_debit_indicator !== "CRDT") return null;
  if (t.transaction_amount?.currency && t.transaction_amount.currency !== "EUR") return null;
  const raw = t.transaction_amount?.amount ?? "";
  if (!/^-?\d+(\.\d{1,2})?$/.test(raw)) return null;
  const cents = Math.round(Number(raw) * 100);
  return cents > 0 ? cents : null;
}
