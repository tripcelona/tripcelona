"use server";

import { audit } from "@/lib/auth/audit";
import { assertStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { CEO_COSTS_KEY, parseCosts, type DepartureCost } from "./ceo";
import { backWith } from "./redirect";

const BACK = "/admin/ceo?vista=costes";

/** "45,50" / "45.5" / "1.200" → cents; empty → null. */
function cents(v: FormDataEntryValue | null): number | null {
  const s = String(v ?? "")
    .trim()
    .replace(/\s|€/g, "");
  if (!s) return null;
  const norm = /,\d{1,2}$/.test(s)
    ? s.replace(/\./g, "").replace(",", ".")
    : /^-?\d{1,3}(\.\d{3})+$/.test(s)
      ? s.replace(/\./g, "")
      : s.replace(/,/g, "");
  const n = Number(norm);
  return Number.isFinite(n) ? Math.round(n * 100) : null;
}

/** Saves the CEO cost sheet (owner only). Stored staff-only, never public. */
export async function saveCeoCosts(form: FormData) {
  const staff = await assertStaff("owner");

  const fixed: { label: string; cents: number }[] = [];
  const labels = form.getAll("fixed_label");
  const amounts = form.getAll("fixed_amount");
  labels.forEach((l, i) => {
    const label = String(l).trim();
    const c = cents(amounts[i] ?? null);
    if (label && c !== null) fixed.push({ label, cents: c });
  });

  const fees: Record<string, { pct: number; fixed_cents: number }> = {};
  for (const [k, v] of form.entries()) {
    const m = /^fee_pct_(\w+)$/.exec(k);
    if (!m) continue;
    const pct = Number(String(v).replace(",", "."));
    fees[m[1]] = {
      pct: Number.isFinite(pct) ? pct : 0,
      fixed_cents: cents(form.get(`fee_fixed_${m[1]}`)) ?? 0,
    };
  }

  const departures: Record<string, DepartureCost> = {};
  for (const id of form.getAll("dep_id").map(String)) {
    const d: DepartureCost = {};
    const bus = cents(form.get(`dep_bus_${id}`));
    const guide = cents(form.get(`dep_guide_${id}`));
    const other = cents(form.get(`dep_other_${id}`));
    if (bus !== null) d.bus_cents = bus;
    if (guide !== null) d.guide_cents = guide;
    if (other !== null) d.other_cents = other;
    if (Object.keys(d).length) departures[id] = d;
  }

  const db = await createClient();
  // Keep overrides for departures that are not on the form (older ones).
  const { data: prev } = await db
    .from("settings")
    .select("value")
    .eq("key", CEO_COSTS_KEY)
    .maybeSingle();
  const old = parseCosts(prev?.value);
  const shown = new Set(form.getAll("dep_id").map(String));
  for (const [id, d] of Object.entries(old.departures)) if (!shown.has(id)) departures[id] = d;

  const balance = cents(form.get("bank_balance"));
  const value = parseCosts({
    bus_cents: cents(form.get("bus")) ?? 0,
    guide_cents: cents(form.get("guide")) ?? 0,
    other_cents: cents(form.get("other")) ?? 0,
    fixed,
    fees,
    departures,
    bank_balance_cents: balance,
    bank_balance_date:
      balance === null
        ? null
        : balance === old.bank_balance_cents && old.bank_balance_date
          ? old.bank_balance_date
          : new Date().toISOString(),
  });

  const { error } = await db
    .from("settings")
    .upsert({ key: CEO_COSTS_KEY, value: value as never, is_public: false }, { onConflict: "key" });
  if (error) backWith(BACK, { error: `No se pudo guardar: ${error.message}` });
  await audit(staff.id, "ceo_costs.update", "settings", null, {
    fixed: fixed.length,
    departures: Object.keys(departures).length,
  });
  backWith(BACK, { ok: "costes" });
}
