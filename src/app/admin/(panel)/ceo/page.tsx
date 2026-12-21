import type { Metadata } from "next";
import { Flash } from "@/components/admin/flash";
import { KpiStrip, LinkTabs } from "@/components/admin/dashboard-cards";
import { PageTitle } from "@/components/admin/ui";
import {
  CEO_COSTS_KEY,
  departureEconomics,
  parseCosts,
  type Dep,
  type PaidBooking,
} from "@/lib/admin/ceo";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { CfoView } from "./cfo-view";
import { CgoView } from "./cgo-view";
import { CooView } from "./coo-view";
import { CostsForm } from "./costs-form";
import { CpoView } from "./cpo-view";
import { Dictionary } from "./dictionary";
import { euro, type CeoData } from "./types";

export const metadata: Metadata = { title: "Tablero CEO" };

const VIEWS = {
  cfo: "Finanzas (CFO)",
  cgo: "Crecimiento (CGO)",
  coo: "Operaciones (COO)",
  cpo: "Producto (CPO)",
  costes: "Costes",
  diccionario: "Diccionario",
} as const;
type View = keyof typeof VIEWS;

/**
 * CEO dashboards: one tab per future C-level role, so each area can later
 * be handed to the person who owns it and measured with the same numbers.
 */
export default async function CeoDashboard({ searchParams }: PageProps<"/admin/ceo">) {
  await requireStaff("owner");
  const sp = await searchParams;
  const view: View = typeof sp.vista === "string" && sp.vista in VIEWS ? (sp.vista as View) : "cfo";
  const now = new Date().getTime();
  const since = new Date(now - 365 * 864e5).toISOString();
  const until = new Date(now + 180 * 864e5).toISOString();
  const db = await createClient();

  const [deps, bookings, payments, reviews, tours, leads, requests, settings] = await Promise.all([
    db
      .from("tour_departures")
      .select("id, starts_at, capacity, seats_taken, price_cents, status, tours(id, title)")
      .gte("starts_at", since)
      .lte("starts_at", until)
      .order("starts_at")
      .limit(2000),
    db
      .from("bookings")
      .select(
        "id, departure_id, status, total_cents, travellers, email, created_at, attribution, passengers_completed_at, booking_travellers(checked_in_at)",
      )
      .gte("created_at", since)
      .limit(10000),
    db
      .from("payments")
      .select("booking_id, provider, status, amount_cents, refunded_cents, created_at")
      .gte("created_at", since)
      .limit(10000),
    db.from("reviews").select("tour_id, rating, status").eq("status", "approved").limit(5000),
    db.from("tours").select("id, title, status, price_from_cents").order("title"),
    db.from("leads").select("source, status, created_at").gte("created_at", since).limit(5000),
    db
      .from("tour_requests")
      .select("status, group_size, created_at")
      .gte("created_at", since)
      .limit(5000),
    db.from("settings").select("value").eq("key", CEO_COSTS_KEY).maybeSingle(),
  ]);

  const costs = parseCosts(settings.data?.value);
  const depList: Dep[] = (deps.data ?? []).map((d) => ({
    id: d.id,
    starts_at: d.starts_at,
    capacity: d.capacity,
    seats_taken: d.seats_taken,
    price_cents: d.price_cents,
    status: d.status,
    tour: d.tours as unknown as Dep["tour"],
  }));
  const pays = payments.data ?? [];
  const providerOf = new Map<string, string>();
  for (const p of pays) if (p.status === "succeeded") providerOf.set(p.booking_id, p.provider);
  const allBookings = bookings.data ?? [];
  const paid: PaidBooking[] = allBookings
    .filter((b) => b.status === "paid")
    .map((b) => ({
      id: b.id,
      departure_id: b.departure_id,
      total_cents: b.total_cents,
      travellers: b.travellers,
      provider: providerOf.get(b.id),
    }));

  const data: CeoData = {
    now,
    costs,
    deps: depList,
    econ: departureEconomics(depList, paid, costs),
    bookings: allBookings.map((b) => ({
      ...b,
      checkedIn: (b.booking_travellers ?? []).filter((t) => t.checked_in_at).length,
      travellerRows: (b.booking_travellers ?? []).length,
    })),
    payments: pays,
    reviews: reviews.data ?? [],
    tours: tours.data ?? [],
    leads: leads.data ?? [],
    requests: requests.data ?? [],
  };

  // One line that answers "am I driving off a cliff?" on every tab.
  const nowIso = new Date(now).toISOString();
  const ago30 = new Date(now - 30 * 864e5).toISOString();
  const cash30 = pays
    .filter((p) => p.created_at >= ago30 && (p.status === "succeeded" || p.status === "refunded"))
    .reduce((n, p) => n + p.amount_cents - p.refunded_cents, 0);
  const future = data.econ.filter((e) => e.dep.starts_at >= nowIso);
  const held = future.reduce((n, e) => n + e.revenue, 0);
  const nextDep = future.find((e) => e.dep.status !== "cancelled");
  const seatsFuture = future.filter((e) => e.dep.status !== "cancelled");
  const cap = seatsFuture.reduce((n, e) => n + e.dep.capacity, 0);
  const taken = seatsFuture.reduce((n, e) => n + e.dep.seats_taken, 0);

  const tabs = (Object.keys(VIEWS) as View[]).map((v) => ({
    href: `/admin/ceo?vista=${v}`,
    label: VIEWS[v],
    active: v === view,
  }));

  return (
    <>
      <PageTitle description="Una pestaña por área de la empresa: dinero, crecimiento, operaciones y producto. Cada número está explicado en el Diccionario.">
        Tablero CEO
      </PageTitle>
      <Flash ok={sp.ok} error={sp.error} />
      <KpiStrip
        items={[
          {
            label: "Cobrado 30 días",
            value: euro(cash30),
            hint: "Pagos aceptados menos reembolsos",
          },
          {
            label: "Cobrado de viajes futuros",
            value: euro(held),
            hint: "Dinero de clientes para salidas que aún no se han hecho",
          },
          {
            label: "Plazas vendidas (próximas salidas)",
            value: `${taken} / ${cap}`,
            hint: cap ? `${Math.round((taken / cap) * 100)} % de ocupación` : undefined,
          },
          {
            label: "Próxima salida",
            value: nextDep
              ? new Intl.DateTimeFormat("es-ES", {
                  day: "numeric",
                  month: "short",
                  timeZone: "Europe/Madrid",
                }).format(new Date(nextDep.dep.starts_at))
              : "–",
            hint: nextDep
              ? `${nextDep.dep.tour.title} · ${nextDep.dep.seats_taken}/${nextDep.dep.capacity}`
              : undefined,
          },
        ]}
      />
      <div className="mb-6 rounded-xl border border-secondary bg-primary px-5">
        <LinkTabs label="Área" tabs={tabs} />
      </div>
      {view === "cfo" && <CfoView data={data} />}
      {view === "cgo" && <CgoView data={data} />}
      {view === "coo" && <CooView data={data} />}
      {view === "cpo" && <CpoView data={data} />}
      {view === "costes" && <CostsForm data={data} />}
      {view === "diccionario" && <Dictionary />}
    </>
  );
}
