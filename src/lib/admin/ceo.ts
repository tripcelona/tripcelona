/**
 * CEO dashboards (Admin > Dirección > Tablero CEO): cost settings and the
 * pure maths behind the CFO / CGO / COO / CPO views. No I/O here, so the
 * numbers can be unit-tested; the page loads rows and passes them in.
 *
 * Costs are not in any booking table, so the owner types them once in the
 * dashboard (settings key "ceo_costs", staff-only). Every euro figure that
 * uses them is an estimate and the UI says so.
 */

export const CEO_COSTS_KEY = "ceo_costs";

/** Card fee per payment method: percent of the amount + fixed cents per payment. */
export type Fee = { pct: number; fixed_cents: number };

export type FixedCost = { label: string; cents: number };

export type DepartureCost = { bus_cents?: number; guide_cents?: number; other_cents?: number };

export type CeoCosts = {
  /** Default cost of one departure that runs (coach + driver). */
  bus_cents: number;
  /** Default guide cost per departure. */
  guide_cents: number;
  /** Anything else per departure (tolls, parking, tickets...). */
  other_cents: number;
  /** Monthly fixed costs (software, insurance, gestoría, ads...). */
  fixed: FixedCost[];
  fees: Record<string, Fee>;
  /** Per-departure overrides, keyed by tour_departures.id. */
  departures: Record<string, DepartureCost>;
  /** Last known bank balance typed by the owner, with the date they typed it. */
  bank_balance_cents: number | null;
  bank_balance_date: string | null;
};

/** Typical public rates, editable by the owner. */
export const DEFAULT_FEES: Record<string, Fee> = {
  redsys: { pct: 0.4, fixed_cents: 0 },
  stripe: { pct: 1.5, fixed_cents: 25 },
  paypal: { pct: 2.9, fixed_cents: 35 },
  paycomet: { pct: 0.4, fixed_cents: 0 },
  transfer: { pct: 0, fixed_cents: 0 },
  manual: { pct: 0, fixed_cents: 0 },
};

export const FEE_LABELS: Record<string, string> = {
  redsys: "Redsys (tarjeta)",
  stripe: "Stripe",
  paypal: "PayPal",
  paycomet: "PAYCOMET",
  transfer: "Transferencia",
  manual: "Manual (admin)",
};

export const EMPTY_COSTS: CeoCosts = {
  bus_cents: 0,
  guide_cents: 0,
  other_cents: 0,
  fixed: [],
  fees: DEFAULT_FEES,
  departures: {},
  bank_balance_cents: null,
  bank_balance_date: null,
};

const int = (v: unknown, min = 0) => {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? Math.max(min, Math.round(n)) : 0;
};

/** Reads the stored JSON defensively: anything missing falls back to the defaults. */
export function parseCosts(raw: unknown): CeoCosts {
  if (!raw || typeof raw !== "object") return EMPTY_COSTS;
  const r = raw as Record<string, unknown>;
  const fees: Record<string, Fee> = { ...DEFAULT_FEES };
  if (r.fees && typeof r.fees === "object") {
    for (const [k, v] of Object.entries(r.fees as Record<string, Partial<Fee>>)) {
      const pct = Number(v?.pct);
      fees[k] = {
        pct: Number.isFinite(pct) ? Math.min(20, Math.max(0, pct)) : 0,
        fixed_cents: int(v?.fixed_cents),
      };
    }
  }
  const departures: Record<string, DepartureCost> = {};
  if (r.departures && typeof r.departures === "object") {
    for (const [id, v] of Object.entries(r.departures as Record<string, DepartureCost>)) {
      const d: DepartureCost = {};
      if (v?.bus_cents != null) d.bus_cents = int(v.bus_cents);
      if (v?.guide_cents != null) d.guide_cents = int(v.guide_cents);
      if (v?.other_cents != null) d.other_cents = int(v.other_cents);
      if (Object.keys(d).length) departures[id] = d;
    }
  }
  return {
    bus_cents: int(r.bus_cents),
    guide_cents: int(r.guide_cents),
    other_cents: int(r.other_cents),
    fixed: Array.isArray(r.fixed)
      ? (r.fixed as FixedCost[])
          .filter((f) => f && typeof f.label === "string" && f.label.trim())
          .map((f) => ({ label: f.label.trim().slice(0, 80), cents: int(f.cents) }))
          .slice(0, 30)
      : [],
    fees,
    departures,
    bank_balance_cents:
      r.bank_balance_cents == null || r.bank_balance_cents === ""
        ? null
        : int(r.bank_balance_cents, -1e12),
    bank_balance_date: typeof r.bank_balance_date === "string" ? r.bank_balance_date : null,
  };
}

/** True once the owner has typed at least one per-departure cost. */
export const hasTripCosts = (c: CeoCosts) =>
  c.bus_cents + c.guide_cents + c.other_cents > 0 || Object.keys(c.departures).length > 0;

export const fixedMonthly = (c: CeoCosts) => c.fixed.reduce((n, f) => n + f.cents, 0);

export function feeFor(c: CeoCosts, provider: string | undefined, amount: number) {
  const f = (provider && c.fees[provider]) || { pct: 0, fixed_cents: 0 };
  return Math.round((amount * f.pct) / 100) + (amount > 0 ? f.fixed_cents : 0);
}

export function departureCost(c: CeoCosts, id: string) {
  const o = c.departures[id] ?? {};
  const bus = o.bus_cents ?? c.bus_cents;
  const guide = o.guide_cents ?? c.guide_cents;
  const other = o.other_cents ?? c.other_cents;
  return { bus, guide, other, total: bus + guide + other, custom: id in c.departures };
}

export type Dep = {
  id: string;
  starts_at: string;
  capacity: number;
  seats_taken: number;
  price_cents: number;
  status: "open" | "sold_out" | "cancelled";
  tour: { id: string; title: string };
};

export type PaidBooking = {
  id: string;
  departure_id: string;
  total_cents: number;
  travellers: number;
  provider?: string;
};

export type DepEconomics = {
  dep: Dep;
  revenue: number;
  pax: number;
  fees: number;
  bus: number;
  guide: number;
  other: number;
  cost: number;
  margin: number;
  /** Paying travellers needed to cover the costs at the departure price. */
  breakEven: number | null;
  runs: boolean;
};

/**
 * Money per departure. A departure "runs" (and so costs money) when it is
 * not cancelled and has paying travellers, or when the owner typed a cost
 * for it on purpose.
 */
export function departureEconomics(
  deps: Dep[],
  paid: PaidBooking[],
  costs: CeoCosts,
): DepEconomics[] {
  const byDep = new Map<string, PaidBooking[]>();
  for (const b of paid) byDep.set(b.departure_id, [...(byDep.get(b.departure_id) ?? []), b]);
  return deps.map((dep) => {
    const rows = byDep.get(dep.id) ?? [];
    const revenue = rows.reduce((n, b) => n + b.total_cents, 0);
    const pax = rows.reduce((n, b) => n + b.travellers, 0);
    const fees = rows.reduce((n, b) => n + feeFor(costs, b.provider, b.total_cents), 0);
    const c = departureCost(costs, dep.id);
    const runs = dep.status !== "cancelled" && (pax > 0 || c.custom);
    const cost = runs ? c.total : 0;
    const netPerSeat = revenue && pax ? (revenue - fees) / pax : dep.price_cents;
    return {
      dep,
      revenue,
      pax,
      fees,
      bus: runs ? c.bus : 0,
      guide: runs ? c.guide : 0,
      other: runs ? c.other : 0,
      cost,
      margin: revenue - fees - cost,
      breakEven: c.total > 0 && netPerSeat > 0 ? Math.ceil(c.total / netPerSeat) : null,
      runs,
    };
  });
}

export const TZ = "Europe/Madrid";
export const madridDay = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));
export const monthKey = (iso: string) => madridDay(iso).slice(0, 7);

/** YYYY-MM keys from `from` months ago to `to` months ahead of `now`. */
export function monthRange(now: number, from: number, to: number) {
  const out: string[] = [];
  const base = new Date(`${monthKey(new Date(now).toISOString())}-15T12:00:00Z`);
  for (let i = -from; i <= to; i++) {
    const d = new Date(base);
    d.setUTCMonth(d.getUTCMonth() + i);
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

export const monthLabel = (key: string) =>
  new Intl.DateTimeFormat("es-ES", { month: "short", year: "2-digit", timeZone: "UTC" }).format(
    new Date(`${key}-15T12:00:00Z`),
  );

export type MonthPnl = {
  key: string;
  revenue: number;
  fees: number;
  tripCosts: number;
  fixed: number;
  profit: number;
  departures: number;
  future: boolean;
};

/** Income statement by month of the trip (revenue counts when the trip happens). */
export function monthlyPnl(econ: DepEconomics[], costs: CeoCosts, months: string[], now: number) {
  const current = monthKey(new Date(now).toISOString());
  return months.map<MonthPnl>((key) => {
    const rows = econ.filter((e) => monthKey(e.dep.starts_at) === key);
    const revenue = rows.reduce((n, e) => n + e.revenue, 0);
    const fees = rows.reduce((n, e) => n + e.fees, 0);
    const tripCosts = rows.reduce((n, e) => n + e.cost, 0);
    const fixed = fixedMonthly(costs);
    return {
      key,
      revenue,
      fees,
      tripCosts,
      fixed,
      profit: revenue - fees - tripCosts - fixed,
      departures: rows.filter((e) => e.runs).length,
      future: key > current,
    };
  });
}

type Attr = Record<string, string | undefined> | null;

export type ChannelGroup = "ads" | "seo" | "social" | "direct" | "email" | "other";

/** Groups in the order the dashboard shows them. */
export const CHANNEL_GROUPS: Record<ChannelGroup, string> = {
  ads: "Anuncios (de pago)",
  seo: "SEO (Google y buscadores)",
  social: "Redes sociales (orgánico)",
  direct: "Directo",
  email: "Email",
  other: "Otras webs",
};

const PAID_MEDIUM = /^(paid|cpc|ppc|cpm|ads?|paid[_-]?social|display|retargeting)$/i;
/** Hostname or utm_source (lowercase) → platform name. */
const PLATFORMS: [RegExp, string, ChannelGroup][] = [
  [/(^|\.)instagram\.com$|^ig$|^instagram$/, "Instagram", "social"],
  [/(^|\.)facebook\.com$|^fb$|^facebook$|^meta$/, "Facebook", "social"],
  [/(^|\.)tiktok\.com$|^tiktok$/, "TikTok", "social"],
  [/(^|\.)youtube\.com$|^youtube$/, "YouTube", "social"],
  [/(^|\.)whatsapp\.com$|^whatsapp$|^wa$/, "WhatsApp", "social"],
  [/(^|\.)(t\.co|twitter\.com|x\.com)$|^twitter$|^x$/, "X / Twitter", "social"],
  [/(^|\.)google\.[a-z.]+$|^google$|googlequicksearchbox/, "Google", "seo"],
  [/(^|\.)bing\.com$|^bing$/, "Bing", "seo"],
  [/(^|\.)(duckduckgo\.com|ecosia\.org|search\.yahoo\.com|yahoo\.com)$/, "Otros buscadores", "seo"],
];

const host = (v: string) => {
  try {
    return new URL(v).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return v.toLowerCase().replace(/^www\./, "");
  }
};

/**
 * Where a booking came from: a group (ads, SEO, organic social, direct...)
 * and the platform inside it.
 *
 * - Ads: utm_medium paid/cpc/... (how our Meta ads are tagged), or a Google
 *   (gclid) / TikTok (ttclid) click id. A bare fbclid is NOT enough: Meta adds
 *   it to every link people tap in Facebook/Instagram, also in organic posts.
 * - SEO: arrives from Google, Bing... without ad tags.
 * - Organic social: from Instagram, Facebook, TikTok... without ad tags.
 * - Direct: no source at all (typed URL, bookmark, WhatsApp chat, app that hides it).
 */
export function sourceOf(a: unknown): { group: ChannelGroup; platform: string } {
  const at = a as Attr;
  if (!at) return { group: "direct", platform: "Sin origen" };
  const src = (at.utm_source ?? "").trim();
  const medium = (at.utm_medium ?? "").trim();
  const ref = at.referrer ? host(at.referrer) : "";
  const key = src ? host(src) : ref;
  const known = PLATFORMS.find(([re]) => re.test(key) || (ref && re.test(ref)));
  const platform = known?.[1] ?? (key || "Sin origen");
  if (PAID_MEDIUM.test(medium) || at.gclid || at.ttclid)
    return {
      group: "ads",
      platform: at.gclid ? "Google Ads" : at.ttclid ? "TikTok Ads" : `${platform} Ads`,
    };
  if (/^e-?mail|newsletter$/i.test(medium)) return { group: "email", platform: platform };
  if (known) return { group: known[2], platform };
  if (at.fbclid) return { group: "social", platform: "Facebook / Instagram" };
  if (!key) return { group: "direct", platform: "Sin origen" };
  return { group: "other", platform };
}

/** Where a booking came from, in plain words (shared with Analítica). */
export function channel(a: unknown): string {
  const s = sourceOf(a);
  return s.group === "direct" ? "Directo / desconocido" : s.platform;
}

/** Seats per day still needed to fill a departure by its date. */
export function fillPace(dep: Pick<Dep, "capacity" | "seats_taken" | "starts_at">, now: number) {
  const free = Math.max(0, dep.capacity - dep.seats_taken);
  const days = Math.max(0, Math.ceil((new Date(dep.starts_at).getTime() - now) / 864e5));
  return { free, days, perDay: days > 0 ? Math.round((free / days) * 10) / 10 : free };
}
