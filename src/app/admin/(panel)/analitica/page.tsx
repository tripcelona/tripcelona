import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/ui";
import {
  Card,
  KpiStrip,
  LinkTabs,
  MiniProgress,
  ShareCard,
  ptdCls,
  pthCls,
} from "@/components/admin/dashboard-cards";
import { BarsChart, RevenueCompareChart } from "@/components/admin/dashboard-charts";
import { PaymentsView, parsePeriod } from "./payments-view";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Analítica" };

const VIEWS = {
  ventas: "Ventas",
  excursiones: "Excursiones",
  origen: "Origen",
  pagos: "Pagos",
} as const;
type View = keyof typeof VIEWS;
const TZ = "Europe/Madrid";
const madridDay = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso));
const pct = (a: number, b: number) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);

type Attr = Record<string, string | undefined> | null;
/** Where a booking came from, in plain words. */
function channel(a: Attr): string {
  if (!a) return "Directo / desconocido";
  if (a.utm_source) return a.utm_source.toLowerCase();
  if (a.fbclid) return "facebook / instagram";
  if (a.gclid) return "google ads";
  if (a.ttclid) return "tiktok";
  if (a.referrer) {
    try {
      return new URL(a.referrer).hostname.replace(/^www\./, "");
    } catch {
      /* not a URL */
    }
  }
  return "Directo / desconocido";
}

/** Analytics (Preline "Analytics Dashboard" layout): KPIs, then one tab per question. */
export default async function Analytics({ searchParams }: PageProps<"/admin/analitica">) {
  await requireStaff("owner");
  const sp = await searchParams;
  const view: View =
    typeof sp.vista === "string" && sp.vista in VIEWS ? (sp.vista as View) : "ventas";
  const db = await createClient();
  const now = new Date().getTime();
  const since = new Date(now - 365 * 864e5).toISOString();
  const { data } = await db
    .from("bookings")
    .select(
      "total_cents, travellers, status, created_at, attribution, tour_departures(starts_at, capacity, seats_taken, tours(id, title))",
    )
    .gte("created_at", since)
    .limit(10000);
  const rows = data ?? [];
  const paid = rows.filter((b) => b.status === "paid");
  const ago30 = new Date(now - 30 * 864e5).toISOString();
  const ago60 = new Date(now - 60 * 864e5).toISOString();
  const p30 = paid.filter((b) => b.created_at >= ago30);
  const p60 = paid.filter((b) => b.created_at >= ago60 && b.created_at < ago30);
  const sum = (r: { total_cents: number }[]) => r.reduce((n, b) => n + b.total_cents, 0);
  const pax = (r: { travellers: number }[]) => r.reduce((n, b) => n + b.travellers, 0);
  const started30 = rows.filter((b) => b.created_at >= ago30).length;
  const conv = started30 ? Math.round((p30.length / started30) * 100) : null;

  const tabs = (Object.keys(VIEWS) as View[]).map((v) => ({
    href: `/admin/analitica?vista=${v}`,
    label: VIEWS[v],
    active: v === view,
  }));

  return (
    <>
      <PageTitle description="Cómo van las ventas, qué excursiones funcionan, de dónde llegan los clientes y cómo van los pagos. Últimos 12 meses.">
        Analítica
      </PageTitle>
      <KpiStrip
        items={[
          {
            label: "Ingresos 30 días",
            value: formatPrice(sum(p30)),
            trend: pct(sum(p30), sum(p60)),
          },
          { label: "Reservas pagadas", value: p30.length, trend: pct(p30.length, p60.length) },
          { label: "Viajeros", value: pax(p30), trend: pct(pax(p30), pax(p60)) },
          {
            label: "Conversión",
            value: conv === null ? "–" : `${conv} %`,
            hint: `${p30.length} pagadas de ${started30} iniciadas`,
          },
        ]}
      />
      <div className="mb-6 rounded-xl border border-secondary bg-primary px-5">
        <LinkTabs label="Vista" tabs={tabs} />
      </div>
      {view === "ventas" && <SalesView paid={paid} now={now} />}
      {view === "excursiones" && <ToursView paid={paid} />}
      {view === "origen" && <OriginView rows={rows} />}
      {view === "pagos" && <PaymentsView period={parsePeriod(sp.periodo)} />}
    </>
  );
}

type Row = {
  total_cents: number;
  travellers: number;
  status: string;
  created_at: string;
  attribution: unknown;
  tour_departures: {
    starts_at: string;
    capacity: number;
    seats_taken: number;
    tours: { id: string; title: string };
  };
};

function SalesView({ paid, now }: { paid: Row[]; now: number }) {
  const months = Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now);
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() - (11 - i));
    const key = madridDay(d.toISOString()).slice(0, 7);
    return {
      label: new Intl.DateTimeFormat("es-ES", { month: "short", timeZone: TZ }).format(d),
      value: paid
        .filter((b) => madridDay(b.created_at).startsWith(key))
        .reduce((n, b) => n + b.total_cents, 0),
    };
  });
  const days = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"];
  const weekday = days.map((label, i) => ({
    label,
    value: paid.filter((b) => {
      const w = new Date(`${madridDay(b.created_at)}T12:00:00Z`).getUTCDay();
      return (w + 6) % 7 === i;
    }).length,
  }));
  const buckets = Array.from({ length: 10 }, (_, i) => {
    const end = now - (29 - (i * 3 + 2)) * 864e5;
    const start = end - 3 * 864e5;
    const inRange = (b: Row, off: number) => {
      const t = new Date(b.created_at).getTime() + off;
      return t > start && t <= end;
    };
    return {
      date: new Date(end).toISOString(),
      now: paid.filter((b) => inRange(b, 0)).reduce((n, b) => n + b.total_cents, 0),
      prev: paid.filter((b) => inRange(b, 30 * 864e5)).reduce((n, b) => n + b.total_cents, 0),
    };
  });
  return (
    <>
      <Card title="Ingresos: últimos 30 días frente a los 30 anteriores" className="mb-6">
        <RevenueCompareChart data={buckets} />
      </Card>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Ingresos por mes">
          <BarsChart data={months} money label="Ingresos por mes, últimos 12 meses" />
        </Card>
        <Card title="Reservas por día de la semana">
          <BarsChart data={weekday} label="Reservas pagadas por día de la semana" />
        </Card>
      </div>
    </>
  );
}

function ToursView({ paid }: { paid: Row[] }) {
  const map = new Map<
    string,
    {
      title: string;
      cents: number;
      bookings: number;
      pax: number;
      deps: Map<string, Row["tour_departures"]>;
    }
  >();
  for (const b of paid) {
    const t = b.tour_departures.tours;
    const row = map.get(t.id) ?? { title: t.title, cents: 0, bookings: 0, pax: 0, deps: new Map() };
    row.cents += b.total_cents;
    row.bookings += 1;
    row.pax += b.travellers;
    row.deps.set(b.tour_departures.starts_at, b.tour_departures);
    map.set(t.id, row);
  }
  const list = [...map.entries()].sort((a, b) => b[1].cents - a[1].cents);
  const top = list.slice(0, 5).map(([id, r]) => ({
    label: r.title,
    value: r.cents,
    href: `/admin/excursiones/${id}`,
  }));
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
      <ShareCard
        title="Ingresos por excursión"
        rows={top}
        unit={(n) => formatPrice(n)}
        footerHref="/admin/excursiones"
        footerLabel="Ver excursiones"
        empty="Aún no hay ventas en los últimos 12 meses."
      />
      <Card title="Rendimiento por excursión">
        <div
          className="-mx-5 -mb-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Rendimiento"
        >
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Excursión</th>
                <th className={pthCls}>Ingresos</th>
                <th className={pthCls}>Reservas</th>
                <th className={pthCls}>Viajeros</th>
                <th className={pthCls}>Ocupación media</th>
              </tr>
            </thead>
            <tbody>
              {list.map(([id, r]) => {
                const deps = [...r.deps.values()];
                const cap = deps.reduce((n, d) => n + d.capacity, 0);
                const taken = deps.reduce((n, d) => n + d.seats_taken, 0);
                return (
                  <tr key={id} className="hover:bg-primary_hover [&:last-child>td]:border-b-0">
                    <td className={`${ptdCls} font-semibold text-primary`}>{r.title}</td>
                    <td className={`${ptdCls} whitespace-nowrap tabular-nums`}>
                      {formatPrice(r.cents)}
                    </td>
                    <td className={`${ptdCls} tabular-nums`}>{r.bookings}</td>
                    <td className={`${ptdCls} tabular-nums`}>{r.pax}</td>
                    <td className={ptdCls}>
                      <MiniProgress value={cap ? Math.round((taken / cap) * 100) : 0} />
                    </td>
                  </tr>
                );
              })}
              {list.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={5}>
                    Aún no hay ventas en los últimos 12 meses.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function OriginView({ rows }: { rows: Row[] }) {
  const map = new Map<string, { started: number; paid: number; cents: number }>();
  for (const b of rows) {
    const c = channel(b.attribution as Attr);
    const r = map.get(c) ?? { started: 0, paid: 0, cents: 0 };
    r.started += 1;
    if (b.status === "paid") {
      r.paid += 1;
      r.cents += b.total_cents;
    }
    map.set(c, r);
  }
  const list = [...map.entries()].sort(
    (a, b) => b[1].cents - a[1].cents || b[1].started - a[1].started,
  );
  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
      <ShareCard
        title="Reservas pagadas por origen"
        rows={list.slice(0, 5).map(([label, r]) => ({ label, value: r.paid }))}
        unit={(n) => `${n} ${n === 1 ? "reserva" : "reservas"}`}
        footerHref="/admin/integraciones"
        footerLabel="Ver integraciones"
        empty="Aún no hay reservas con origen."
      />
      <Card title="Origen de los clientes">
        <div className="-mx-5 -mb-5 overflow-x-auto" tabIndex={0} role="region" aria-label="Origen">
          <table className="w-full min-w-[600px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Origen</th>
                <th className={pthCls}>Iniciadas</th>
                <th className={pthCls}>Pagadas</th>
                <th className={pthCls}>Conversión</th>
                <th className={pthCls}>Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {list.map(([label, r]) => (
                <tr key={label} className="hover:bg-primary_hover [&:last-child>td]:border-b-0">
                  <td className={`${ptdCls} font-semibold text-primary`}>{label}</td>
                  <td className={`${ptdCls} tabular-nums`}>{r.started}</td>
                  <td className={`${ptdCls} tabular-nums`}>{r.paid}</td>
                  <td className={ptdCls}>
                    <MiniProgress value={r.started ? Math.round((r.paid / r.started) * 100) : 0} />
                  </td>
                  <td className={`${ptdCls} whitespace-nowrap tabular-nums`}>
                    {formatPrice(r.cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
