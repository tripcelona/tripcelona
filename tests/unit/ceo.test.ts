import { describe, expect, it } from "vitest";
import {
  channel,
  sourceOf,
  departureEconomics,
  fillPace,
  monthRange,
  monthlyPnl,
  parseCosts,
  type Dep,
} from "@/lib/admin/ceo";

const dep = (id: string, starts_at: string, extra: Partial<Dep> = {}): Dep => ({
  id,
  starts_at,
  capacity: 54,
  seats_taken: 0,
  price_cents: 7000,
  status: "open",
  tour: { id: "t1", title: "Andorra" },
  ...extra,
});

describe("CEO dashboards", () => {
  it("falls back to defaults on bad JSON", () => {
    const c = parseCosts({
      bus_cents: "abc",
      fixed: [{ label: " ", cents: 5 }],
      fees: { stripe: { pct: 99 } },
    });
    expect(c.bus_cents).toBe(0);
    expect(c.fixed).toEqual([]);
    expect(c.fees.stripe.pct).toBe(20);
    expect(c.fees.redsys.pct).toBe(0.4);
  });

  it("charges a departure only when it runs, and finds the break-even", () => {
    const costs = parseCosts({
      bus_cents: 90000,
      guide_cents: 10000,
      fees: { redsys: { pct: 0, fixed_cents: 0 } },
    });
    const [a, b, c] = departureEconomics(
      [
        dep("a", "2027-01-03T07:00:00Z"),
        dep("b", "2027-01-10T07:00:00Z"),
        dep("c", "2027-01-17T07:00:00Z", { status: "cancelled" }),
      ],
      [
        { id: "1", departure_id: "a", total_cents: 14000, travellers: 2, provider: "redsys" },
        { id: "2", departure_id: "c", total_cents: 7000, travellers: 1, provider: "redsys" },
      ],
      costs,
    );
    expect(a.runs).toBe(true);
    expect(a.margin).toBe(14000 - 100000);
    expect(a.breakEven).toBe(15);
    expect(b.runs).toBe(false);
    expect(b.cost).toBe(0);
    expect(c.runs).toBe(false);
  });

  it("uses per-departure overrides and card fees", () => {
    const costs = parseCosts({ bus_cents: 50000, departures: { a: { bus_cents: 80000 } } });
    const [a] = departureEconomics(
      [dep("a", "2027-01-03T07:00:00Z")],
      [{ id: "1", departure_id: "a", total_cents: 10000, travellers: 1, provider: "stripe" }],
      costs,
    );
    expect(a.bus).toBe(80000);
    expect(a.fees).toBe(150 + 25);
  });

  it("builds month keys and a P&L with fixed costs", () => {
    const now = Date.parse("2026-12-21T12:00:00Z");
    expect(monthRange(now, 1, 1)).toEqual(["2026-11", "2026-12", "2027-01"]);
    const costs = parseCosts({ fixed: [{ label: "Seguro", cents: 5000 }] });
    const pnl = monthlyPnl([], costs, ["2027-01"], now);
    expect(pnl[0]).toMatchObject({ profit: -5000, future: true });
  });

  it("groups booking sources into ads, SEO, organic social, direct", () => {
    // How the live data looks (Meta ads are tagged utm_medium=paid).
    expect(sourceOf({ utm_source: "fb", utm_medium: "paid", fbclid: "x" })).toEqual({
      group: "ads",
      platform: "Facebook Ads",
    });
    expect(sourceOf({ utm_source: "ig", utm_medium: "paid", fbclid: "x" }).platform).toBe(
      "Instagram Ads",
    );
    expect(sourceOf({ gclid: "x", referrer: "https://www.google.com/" }).platform).toBe(
      "Google Ads",
    );
    expect(sourceOf({ utm_source: "google.com", utm_medium: "referral" })).toEqual({
      group: "seo",
      platform: "Google",
    });
    expect(
      sourceOf({ utm_source: "com.google.android.googlequicksearchbox", utm_medium: "referral" }),
    ).toEqual({ group: "seo", platform: "Google" });
    expect(
      sourceOf({ utm_source: "l.instagram.com", referrer: "https://l.instagram.com/" }),
    ).toEqual({ group: "social", platform: "Instagram" });
    expect(sourceOf({ utm_source: "l.facebook.com" }).platform).toBe("Facebook");
    // fbclid alone: Meta adds it to organic links too.
    expect(sourceOf({ fbclid: "x" }).group).toBe("social");
    expect(sourceOf({ ip: "1.2.3.4", consent: "yes" })).toEqual({
      group: "direct",
      platform: "Sin origen",
    });
    expect(sourceOf({ utm_source: "chatgpt.com" })).toEqual({
      group: "other",
      platform: "chatgpt.com",
    });
  });

  it("names channels and fill pace", () => {
    expect(channel({ utm_source: "Instagram" })).toBe("Instagram");
    expect(channel({ referrer: "https://www.google.com/x" })).toBe("Google");
    expect(channel(null)).toBe("Directo / desconocido");
    const now = Date.parse("2026-12-24T07:00:00Z");
    expect(
      fillPace({ capacity: 54, seats_taken: 24, starts_at: "2027-01-03T07:00:00Z" }, now),
    ).toEqual({
      free: 30,
      days: 10,
      perDay: 3,
    });
  });
});
