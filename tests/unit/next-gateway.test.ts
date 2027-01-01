import { describe, expect, it } from "vitest";
import { nextGateway } from "@/lib/payments/config";

describe("nextGateway (auto-switch after a failed payment)", () => {
  const all = ["redsys", "bizum", "stripe", "paypal"] as const;
  it("Redsys card or Bizum -> Stripe", () => {
    expect(nextGateway("redsys", [...all])).toBe("stripe");
    expect(nextGateway("bizum", [...all])).toBe("stripe");
  });
  it("Stripe -> PayPal, PayPal -> nothing (no loop)", () => {
    expect(nextGateway("stripe", [...all])).toBe("paypal");
    expect(nextGateway("paypal", [...all])).toBeUndefined();
  });
  it("skips gateways that are not offered", () => {
    expect(nextGateway("redsys", ["redsys", "paypal"])).toBe("paypal");
    expect(nextGateway("redsys", ["redsys"])).toBeUndefined();
  });
  it("unknown or missing failure source -> no auto switch", () => {
    expect(nextGateway("", [...all])).toBeUndefined();
    expect(nextGateway("transfer", [...all])).toBeUndefined();
  });
});
