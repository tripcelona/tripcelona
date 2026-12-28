import { generateKeyPairSync, createVerify } from "node:crypto";
import { describe, expect, it } from "vitest";
import { creditCents, signJwt, transactionKey } from "@/lib/payments/enable-banking";
import {
  formatIban,
  isIban,
  matchTransaction,
  mentionsReference,
  sameNameish,
  transferAllowed,
  type PendingTransfer,
} from "@/lib/payments/transfer";

const tx = (amount: string, concept: string[] = [], extra: Record<string, unknown> = {}) => ({
  entry_reference: `E-${amount}-${concept.join("")}`,
  transaction_amount: { currency: "EUR", amount },
  credit_debit_indicator: "CRDT",
  status: "BOOK",
  remittance_information: concept,
  ...extra,
});

const pending: PendingTransfer[] = [
  {
    paymentId: "p1",
    reference: "TC-2026-0076",
    amountCents: 7000,
    customerName: "María García López",
    createdAt: "",
  },
  {
    paymentId: "p2",
    reference: "TC-2026-0077",
    amountCents: 3500,
    customerName: "John Smith",
    createdAt: "",
  },
];

describe("IBAN", () => {
  it("checks the control digits and formats in groups of four", () => {
    expect(isIban("ES9121000418450200051332")).toBe(true);
    expect(isIban("ES91 2100 0418 4502 0005 1333")).toBe(false);
    expect(formatIban("es9121000418450200051332")).toBe("ES91 2100 0418 4502 0005 1332");
  });
});

describe("transferAllowed", () => {
  const now = Date.parse("2026-12-18T12:00:00Z");
  it("needs 3 days before the first trip", () => {
    expect(transferAllowed(["2026-12-22T07:00:00Z"], now, true)).toBe(true);
    expect(transferAllowed(["2026-12-22T07:00:00Z"], now)).toBe(false); // switched off 27/12
    expect(transferAllowed(["2026-12-20T07:00:00Z"], now, true)).toBe(false);
    expect(transferAllowed(["2026-12-27T07:00:00Z", "2026-12-20T07:00:00Z"], now, true)).toBe(
      false,
    );
  });
});

describe("mentionsReference", () => {
  it("accepts the ways people type it", () => {
    for (const c of [
      "TC-2026-0076",
      "tc 2026 0076",
      "Reserva TC20260076 Andorra",
      "2026-76",
      "pago 2026/0076",
    ])
      expect(mentionsReference(tx("70.00", [c]), "TC-2026-0076")).toBe(true);
  });
  it("does not match a longer number", () => {
    expect(mentionsReference(tx("70.00", ["TC-2026-00761"]), "TC-2026-0076")).toBe(false);
    expect(mentionsReference(tx("70.00", ["TC-2026-0077"]), "TC-2026-0076")).toBe(false);
  });
});

describe("matchTransaction", () => {
  it("matches by reference, even when overpaid", () => {
    expect(matchTransaction(tx("70.00", ["TC-2026-0076"]), pending)).toMatchObject({
      kind: "match",
      how: "reference",
      cents: 7000,
    });
    expect(matchTransaction(tx("75.00", ["TC-2026-0076"]), pending)).toMatchObject({
      kind: "match",
      cents: 7500,
    });
  });
  it("never confirms a short payment", () => {
    expect(matchTransaction(tx("35.00", ["TC-2026-0076"]), pending)?.kind).toBe("short");
  });
  it("matches without reference only by exact amount and payer name", () => {
    const named = tx("70.00", ["excursion"], { debtor: { name: "GARCIA LOPEZ MARIA" } });
    expect(matchTransaction(named, pending)).toMatchObject({ kind: "match", how: "name" });
    const stranger = tx("70.00", ["excursion"], { debtor: { name: "PEDRO RUIZ" } });
    expect(matchTransaction(stranger, pending)).toMatchObject({
      kind: "unmatched",
      sameAmount: [pending[0]],
    });
  });
  it("ignores outgoing money and other currencies", () => {
    expect(
      matchTransaction(tx("70.00", ["TC-2026-0076"], { credit_debit_indicator: "DBIT" }), pending),
    ).toBeNull();
    expect(
      creditCents(tx("70.00", [], { transaction_amount: { currency: "USD", amount: "70.00" } })),
    ).toBeNull();
  });
});

describe("helpers", () => {
  it("compares names without accents", () => {
    expect(sameNameish("María García", "MARIA GARCIA LOPEZ")).toBe(true);
    expect(sameNameish("Ana Li", "PEDRO RUIZ")).toBe(false);
  });
  it("keys a movement without an id from its contents", () => {
    expect(
      transactionKey({ booking_date: "2026-12-18", transaction_amount: { amount: "70.00" } }),
    ).toContain("2026-12-18");
  });
  it("signs the Enable Banking JWT with RS256 and the app id as kid", () => {
    const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
    const pem = privateKey.export({ type: "pkcs8", format: "pem" }).toString();
    const jwt = signJwt(
      { appId: "app-123", privateKey: pem.replace(/\n/g, "\\n") },
      1_800_000_000_000,
    );
    const [h, b, sig] = jwt.split(".");
    expect(JSON.parse(Buffer.from(h, "base64url").toString())).toEqual({
      typ: "JWT",
      alg: "RS256",
      kid: "app-123",
    });
    expect(JSON.parse(Buffer.from(b, "base64url").toString())).toMatchObject({
      aud: "api.enablebanking.com",
      exp: 1_800_003_600,
    });
    const v = createVerify("RSA-SHA256");
    v.update(`${h}.${b}`);
    expect(v.verify(publicKey, Buffer.from(sig, "base64url"))).toBe(true);
  });
});
