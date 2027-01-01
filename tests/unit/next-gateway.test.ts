import { describe, expect, it } from "vitest";
import { nextGateway } from "@/lib/payments/config";

describe("nextGateway (auto-switch after a failed payment)", () => {
  const all = ["redsys", "bizum", "stripe", "paypal"] as const;
  it("Redsys card or Bizum -> Stripe", () => {
    expect(nextGateway("redsys", [...all])).toBe("stripe");
    expect(nextGateway("bizum", [...all])).toBe("stripe");
  });
  it("nothing after Stripe or PayPal (no loop)", () => {
    expect(nextGateway("stripe", [...all])).toBeUndefined();
    expect(nextGateway("paypal", [...all])).toBeUndefined();
  });
  it("skips gateways that are not offered", () => {
    expect(nextGateway("redsys", ["redsys", "paypal"])).toBeUndefined();
    expect(nextGateway("redsys", ["redsys"])).toBeUndefined();
  });
  it("unknown or missing failure source -> no auto switch", () => {
    expect(nextGateway("", [...all])).toBeUndefined();
    expect(nextGateway("transfer", [...all])).toBeUndefined();
  });
});
