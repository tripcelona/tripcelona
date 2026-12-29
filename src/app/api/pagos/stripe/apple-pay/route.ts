import { NextResponse } from "next/server";
import { appSecret } from "@/lib/email/config";
import { stripeConfig } from "@/lib/payments/config";

/**
 * Apple Pay on Stripe Checkout. GET reports whether Apple Pay is on in the
 * account's payment method configurations and which domains are registered;
 * POST turns Apple Pay on and registers tripcelona.com + www (only needed for
 * embedded payment forms; hosted Checkout works without it). Needs
 * `Authorization: Bearer <CRON_SECRET>`. Never returns the key itself.
 */
const DOMAINS = ["tripcelona.com", "www.tripcelona.com"];

async function stripe(method: "GET" | "POST", path: string, body?: URLSearchParams) {
  const cfg = await stripeConfig();
  if (!cfg) throw new Error("Stripe keys missing");
  const res = await fetch(`${cfg.baseUrl}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${cfg.secretKey}`,
      ...(body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { ok: res.ok, status: res.status, json };
}

type Config = {
  id: string;
  name?: string;
  active?: boolean;
  is_default?: boolean;
  livemode?: boolean;
  apple_pay?: { available?: boolean; display_preference?: { preference?: string; value?: string } };
  card?: { available?: boolean };
};

const errorOf = (r: { status: number; json: Record<string, unknown> }) => ({
  error: r.status,
  detail: (r.json.error as { message?: string } | undefined)?.message,
});

async function status() {
  const cfgs = await stripe("GET", "/v1/payment_method_configurations?limit=20");
  const domains = await stripe("GET", "/v1/payment_method_domains?limit=20");
  const data = (cfgs.json.data as Config[] | undefined) ?? [];
  return {
    configurations: cfgs.ok
      ? data.map((c) => ({
          id: c.id,
          name: c.name,
          active: c.active,
          is_default: c.is_default,
          livemode: c.livemode,
          card: c.card?.available,
          apple_pay: c.apple_pay?.available,
          apple_pay_preference: c.apple_pay?.display_preference,
        }))
      : errorOf(cfgs),
    domains: domains.ok
      ? ((domains.json.data as Record<string, unknown>[] | undefined) ?? []).map((d) => ({
          domain: d.domain_name,
          enabled: d.enabled,
          apple_pay: (d.apple_pay as { status?: string } | undefined)?.status,
        }))
      : errorOf(domains),
  };
}

async function authorized(req: Request) {
  const secret = await appSecret("CRON_SECRET");
  return !!secret && req.headers.get("authorization") === `Bearer ${secret}`;
}

export async function GET(req: Request) {
  if (!(await authorized(req)))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    return NextResponse.json(await status());
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}

export async function POST(req: Request) {
  if (!(await authorized(req)))
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  try {
    const actions: Record<string, unknown>[] = [];
    const cfgs = await stripe("GET", "/v1/payment_method_configurations?limit=20");
    for (const c of (cfgs.json.data as Config[] | undefined) ?? []) {
      if (!c.active || c.apple_pay?.display_preference?.preference === "on") continue;
      const r = await stripe(
        "POST",
        `/v1/payment_method_configurations/${c.id}`,
        new URLSearchParams({ "apple_pay[display_preference][preference]": "on" }),
      );
      actions.push({ config: c.id, ok: r.ok, ...(r.ok ? {} : errorOf(r)) });
    }
    const existing = await stripe("GET", "/v1/payment_method_domains?limit=20");
    const have = new Set(
      ((existing.json.data as { domain_name?: string }[] | undefined) ?? []).map(
        (d) => d.domain_name,
      ),
    );
    for (const domain of DOMAINS) {
      if (have.has(domain)) continue;
      const r = await stripe(
        "POST",
        "/v1/payment_method_domains",
        new URLSearchParams({ domain_name: domain, enabled: "true" }),
      );
      actions.push({ domain, ok: r.ok, ...(r.ok ? {} : errorOf(r)) });
    }
    return NextResponse.json({ actions, ...(await status()) });
  } catch (e) {
    return NextResponse.json({ error: String(e) }, { status: 500 });
  }
}
