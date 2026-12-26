import "server-only";
import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/seo/site-url";
import { ENABLE_BANKING_URL, signJwt, type EnableBankingCredentials } from "./enable-banking";
import { decryptValue, encryptValue, paymentEnv, type PaymentEnv } from "./secrets";
import { isIban } from "./transfer";

/**
 * The link between the site and the company's bank account (Enable Banking
 * session). Kept encrypted in payment_credentials under BANK_LINK (and the
 * pending authorisation under BANK_LINK_STATE); the sync status lives in
 * settings.bank_sync (no secrets there).
 */
export type BankLink = {
  sessionId: string;
  accounts: string[];
  validUntil: string;
  bank: string;
  linkedAt: string;
};

export type BankSyncStatus = {
  lastRunAt?: string;
  lastOkAt?: string;
  lastError?: string | null;
  lastMatched?: number;
  expiryWarnedOn?: string;
  /** IBAN of the linked account, read from the bank once (public, not a secret). */
  accountIban?: string;
  /** Every account the bank link can read, with its IBAN (no secrets). */
  linkedAccounts?: { uid: string; iban: string }[];
};

export const BANK_CALLBACK_PATH = "/api/banco/callback";

async function readCredential(name: string): Promise<string | null> {
  const { data } = await createAdminClient()
    .from("payment_credentials")
    .select("value")
    .eq("name", name)
    .maybeSingle();
  return data ? decryptValue(data.value) : null;
}

async function writeCredential(name: string, value: string | null, by?: string) {
  const db = createAdminClient();
  if (value === null) {
    // Overwrite rather than delete (deletes need a confirmation we never get).
    await db
      .from("payment_credentials")
      .upsert({ name, value: encryptValue(""), updated_by: by ?? null }, { onConflict: "name" });
    return;
  }
  await db
    .from("payment_credentials")
    .upsert({ name, value: encryptValue(value), updated_by: by ?? null }, { onConflict: "name" });
}

export async function getBankLink(): Promise<BankLink | null> {
  try {
    const raw = await readCredential("BANK_LINK");
    if (!raw) return null;
    const link = JSON.parse(raw) as BankLink;
    return link.sessionId && link.accounts?.length ? link : null;
  } catch {
    return null;
  }
}

export const bankLinkActive = (link: BankLink | null, now = Date.now()) =>
  !!link && new Date(link.validUntil).getTime() > now;

export async function getSyncStatus(): Promise<BankSyncStatus> {
  const { data } = await createAdminClient()
    .from("settings")
    .select("value")
    .eq("key", "bank_sync")
    .maybeSingle();
  return (data?.value as BankSyncStatus | null) ?? {};
}

export async function setSyncStatus(patch: Partial<BankSyncStatus>) {
  const next = { ...(await getSyncStatus()), ...patch };
  await createAdminClient()
    .from("settings")
    .upsert({ key: "bank_sync", value: next as never, is_public: false }, { onConflict: "key" });
}

export function enableBankingCreds(e: PaymentEnv): EnableBankingCredentials | null {
  if (!e.ENABLE_BANKING_APP_ID || !e.ENABLE_BANKING_PRIVATE_KEY) return null;
  return { appId: e.ENABLE_BANKING_APP_ID, privateKey: e.ENABLE_BANKING_PRIVATE_KEY };
}

export type TransferConfig = { iban: string; holder: string };

/**
 * Bank transfer is offered only when it confirms itself: an IBAN to pay to,
 * the Enable Banking app keys, and a live link to the account.
 */
export async function transferConfig(env?: PaymentEnv): Promise<TransferConfig | null> {
  const e = env ?? (await paymentEnv());
  // An IBAN typed in the admin wins; else the one read from the linked account.
  const typed = e.TRANSFER_IBAN || (await getSyncStatus()).accountIban;
  const iban = typed?.replace(/\s+/g, "").toUpperCase();
  if (!iban || !isIban(iban) || !enableBankingCreds(e)) return null;
  if (!bankLinkActive(await getBankLink())) return null;
  return { iban, holder: e.TRANSFER_HOLDER || "Tripcelona S.L." };
}

/**
 * Read the IBAN of every linked account once and keep them in
 * settings.bank_sync. The bank can hand over more accounts than the
 * company's (e.g. a personal one): only the account whose IBAN is the one
 * customers pay to is ever read for movements (see companyAccountUids).
 * Runs again only after a new link.
 */
export async function rememberAccountIban(link: BankLink): Promise<string | null> {
  const status = await getSyncStatus();
  if (status.linkedAccounts?.length) return status.accountIban ?? null;
  const creds = enableBankingCreds(await paymentEnv());
  if (!creds || !link.accounts.length) return status.accountIban ?? null;
  const linkedAccounts: { uid: string; iban: string }[] = [];
  for (const uid of link.accounts) {
    const res = await ebFetch<{ account_id?: { iban?: string | null } | null }>(
      creds,
      `/accounts/${encodeURIComponent(uid)}/details`,
    );
    const iban = res.body?.account_id?.iban?.replace(/\s+/g, "").toUpperCase();
    if (iban && isIban(iban)) linkedAccounts.push({ uid, iban });
  }
  if (!linkedAccounts.length) return status.accountIban ?? null;
  await setSyncStatus({ linkedAccounts });
  return status.accountIban ?? null;
}

/**
 * The linked accounts that are the company's: only those whose IBAN is the
 * transfer IBAN (typed in the admin, else settings.bank_sync.accountIban).
 * Never falls back to "all accounts", so a personal account is never read.
 */
export async function companyAccountUids(link: BankLink, env?: PaymentEnv): Promise<string[]> {
  const e = env ?? (await paymentEnv());
  const status = await getSyncStatus();
  const target = (e.TRANSFER_IBAN || status.accountIban)?.replace(/\s+/g, "").toUpperCase();
  if (!target) return [];
  return (status.linkedAccounts ?? [])
    .filter((a) => a.iban === target && link.accounts.includes(a.uid))
    .map((a) => a.uid);
}

/** One signed Enable Banking call; body null when unreachable. */
export async function ebFetch<T>(
  creds: EnableBankingCredentials,
  path: string,
  init: { method?: string; body?: unknown } = {},
): Promise<{ status: number; body: T | null }> {
  try {
    const res = await fetch(`${ENABLE_BANKING_URL}${path}`, {
      method: init.method ?? "GET",
      headers: {
        Authorization: `Bearer ${signJwt(creds)}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });
    const text = await res.text();
    let body: T | null = null;
    try {
      body = text ? (JSON.parse(text) as T) : null;
    } catch {
      body = null;
    }
    return { status: res.status, body };
  } catch (error) {
    console.error(`[banco] ${path} failed: ${String(error)}`);
    return { status: 0, body: null };
  }
}

type Aspsp = {
  name: string;
  country: string;
  maximum_consent_validity?: number;
  psu_types?: string[];
};

/** Start linking the account: Enable Banking answers with the bank's login page. */
export async function startBankLink(
  staffId: string,
): Promise<{ ok: true; url: string } | { ok: false; error: string }> {
  const creds = enableBankingCreds(await paymentEnv());
  if (!creds)
    return { ok: false, error: "Faltan el Application ID y la clave privada de Enable Banking." };

  const list = await ebFetch<{ aspsps?: Aspsp[] }>(creds, "/aspsps?country=ES&service=AIS");
  if (list.status === 401 || list.status === 403)
    return {
      ok: false,
      error: "Enable Banking no acepta la clave (revisa Application ID y clave privada).",
    };
  const bank = list.body?.aspsps?.find((a) => /sabadell/i.test(a.name) && !/activo/i.test(a.name));
  if (!bank) return { ok: false, error: "No encuentro Banco Sabadell en Enable Banking." };

  const seconds = bank.maximum_consent_validity ?? 90 * 24 * 3600;
  const validUntil = new Date(Date.now() + seconds * 1000 - 60_000).toISOString();
  const psuType = bank.psu_types?.includes("business") ? "business" : "personal";
  const state = randomBytes(16).toString("hex");
  await writeCredential(
    "BANK_LINK_STATE",
    JSON.stringify({ state, at: Date.now(), bank: bank.name }),
    staffId,
  );

  const auth = await ebFetch<{ url?: string; message?: string }>(creds, "/auth", {
    method: "POST",
    body: {
      access: { valid_until: validUntil },
      aspsp: { name: bank.name, country: bank.country },
      state,
      redirect_url: siteUrl() + BANK_CALLBACK_PATH,
      psu_type: psuType,
    },
  });
  if (!auth.body?.url)
    return { ok: false, error: `Enable Banking: ${auth.body?.message ?? `HTTP ${auth.status}`}` };
  return { ok: true, url: auth.body.url };
}

/** The bank sent the owner back with ?code&state: turn it into a session. */
export async function finishBankLink(
  code: string,
  state: string,
  staffId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const creds = enableBankingCreds(await paymentEnv());
  if (!creds) return { ok: false, error: "Faltan las claves de Enable Banking." };
  let pending: { state: string; at: number; bank: string } | null = null;
  try {
    pending = JSON.parse((await readCredential("BANK_LINK_STATE")) || "null");
  } catch {
    pending = null;
  }
  if (!pending || pending.state !== state || Date.now() - pending.at > 30 * 60_000)
    return {
      ok: false,
      error: "El enlace con el banco ha caducado. Vuelve a pulsar «Conectar banco».",
    };

  const session = await ebFetch<{
    session_id?: string;
    accounts?: (string | { uid?: string })[];
    access?: { valid_until?: string };
    message?: string;
  }>(creds, "/sessions", { method: "POST", body: { code } });
  const accounts = (session.body?.accounts ?? [])
    .map((a) => (typeof a === "string" ? a : a.uid))
    .filter((a): a is string => !!a);
  if (!session.body?.session_id || !accounts.length)
    return {
      ok: false,
      error: `El banco no devolvió ninguna cuenta (${session.body?.message ?? session.status}).`,
    };

  const link: BankLink = {
    sessionId: session.body.session_id,
    accounts,
    validUntil:
      session.body.access?.valid_until ?? new Date(Date.now() + 90 * 24 * 3600_000).toISOString(),
    bank: pending.bank,
    linkedAt: new Date().toISOString(),
  };
  await writeCredential("BANK_LINK", JSON.stringify(link), staffId);
  await writeCredential("BANK_LINK_STATE", null, staffId);
  await setSyncStatus({ lastError: null, expiryWarnedOn: undefined, linkedAccounts: undefined });
  await rememberAccountIban(link).catch(() => null);
  return { ok: true };
}
