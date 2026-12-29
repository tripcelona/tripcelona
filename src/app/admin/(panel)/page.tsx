import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/admin/flash";
import { ArrowRight, Download, Inbox, ListFilter, Plus } from "lucide-react";
import { BookingStatus, EmptyState, Panel, StatusBadge } from "@/components/admin/ui";
import {
  OccupancyChart,
  RevenueCompareChart,
  SparkCompare,
} from "@/components/admin/dashboard-charts";
import {
  Card,
  OccupancyCard,
  Pill,
  SalesCard,
  ShareCard,
  TableSearch,
  Trend,
  ptdCls,
  pthCls,
} from "@/components/admin/dashboard-cards";
import { cn } from "@/lib/cn";
import { Alert } from "@/components/admin/alert";
import { ButtonLink } from "@/components/admin/button";
import { DeparturesCalendar, type CalendarDeparture } from "@/components/admin/departures-calendar";
import { fillLevel } from "@/components/admin/seats-pill";
import { TripsList, type TripRow } from "@/components/admin/trips-list";
import { TourPerformance, type TourPerf } from "@/components/admin/tour-performance";
import { canAccess } from "@/lib/auth/access";
import { requireStaff } from "@/lib/auth/staff";
import { firingRules, loadAlertData, loadAlertRules } from "@/lib/ops/alert-data";
import { ruleSentence, type AlertEvaluation, type AlertRule } from "@/lib/ops/alert-rules";
import { assessHealth, loadHealthInput, type HealthReport } from "@/lib/ops/health";
import { pendingMigrations } from "@/lib/ops/schema-check";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { formatDateShort, formatPrice } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Panel" };

type Fired = { rule: AlertRule; ev: AlertEvaluation }[];

export default async function AdminHome({ searchParams }: PageProps<"/admin">) {
  const staff = await requireStaff();
  const { aviso, mes } = await searchParams;
  const db = await createClient();
  const seesSales = canAccess(staff, "reservas") || canAccess(staff, "analitica");
  const now = new Date();
  const in30 = new Date(now.getTime() + 30 * 864e5).toISOString();
  const ago30 = new Date(now.getTime() - 30 * 864e5).toISOString();
  const ago60 = new Date(now.getTime() - 60 * 864e5).toISOString();
  const isOwner = staff.role === "owner";

  // Every block's data in one parallel round (they used to load one after the other).
  const [
    calendar,
    performance,
    { data: departures },
    trips,
    { data: soon },
    { count: publishedTours },
    sales,
    bookings,
    inbox,
    health,
    alerts,
    pendingSql,
  ] = await Promise.all([
    loadCalendar(db, typeof mes === "string" ? mes : undefined),
    seesSales ? loadPerformance(db) : null,
    db
      .from("tour_departures")
      .select("id, starts_at, capacity, seats_taken, status, tours(id, title)")
      .gte("starts_at", now.toISOString())
      .order("starts_at")
      .limit(12),
    canAccess(staff, "reservas") ? loadTrips(db, now) : null,
    db
      .from("tour_departures")
      .select("id, starts_at, capacity, seats_taken, tours(id, title)")
      .neq("status", "cancelled")
      .gte("starts_at", now.toISOString())
      .lte("starts_at", in30)
      .order("starts_at"),
    db.from("tours").select("id", { count: "exact", head: true }).eq("status", "published"),
    seesSales
      ? db
          .from("bookings")
          .select("total_cents, travellers, created_at")
          .eq("status", "paid")
          .gte("created_at", ago60)
          .then((r) => r.data)
      : null,
    canAccess(staff, "reservas")
      ? db
          .from("bookings")
          .select(
            "id, reference, customer_name, travellers, total_cents, status, created_at, tour_departures(starts_at, tours(title))",
          )
          .order("created_at", { ascending: false })
          .limit(8)
          .then((r) => r.data)
      : null,
    canAccess(staff, "solicitudes")
      ? Promise.all([
          db.from("tour_requests").select("id", { count: "exact", head: true }).eq("status", "new"),
          db
            .from("leads")
            .select("id", { count: "exact", head: true })
            .eq("source", "contact")
            .eq("status", "new"),
        ]).then(([q, m]) => ({ quotes: q.count ?? 0, messages: m.count ?? 0 }))
      : null,
    // Owner only: the report reads payments and emails with the service role.
    isOwner
      ? loadHealthInput(createAdminClient(), 24)
          .then(assessHealth)
          .catch(() => null)
      : undefined,
    // Owner only: the "Avisos" rules that match something right now.
    canAccess(staff, "avisos")
      ? (async () => {
          const admin = createAdminClient();
          const [rules, data] = await Promise.all([loadAlertRules(admin), loadAlertData(admin)]);
          return firingRules(rules, data);
        })().catch(() => [] as Fired)
      : ([] as Fired),
    // Owner only: SQL files the code expects but nobody has run in Supabase yet.
    isOwner ? pendingMigrations(createAdminClient()).catch(() => []) : [],
  ]);

  const seats = (soon ?? []).reduce(
    (acc, d) => ({ taken: acc.taken + d.seats_taken, total: acc.total + d.capacity }),
    { taken: 0, total: 0 },
  );
  const salesNow = sales?.filter((b) => b.created_at >= ago30) ?? null;
  const salesPrev = sales?.filter((b) => b.created_at < ago30) ?? [];
  const sum = (rows: { total_cents: number }[]) => rows.reduce((a, b) => a + b.total_cents, 0);
  const salesTrend =
    salesNow && sum(salesPrev) > 0
      ? Math.round(((sum(salesNow) - sum(salesPrev)) / sum(salesPrev)) * 100)
      : null;
  const madridDay = (iso: string) =>
    new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date(iso));
  const salesByDay = salesNow
    ? Array.from({ length: 30 }, (_, i) => {
        const date = new Date(now.getTime() - (29 - i) * 864e5).toISOString();
        const key = madridDay(date);
        const rows = salesNow.filter((b) => madridDay(b.created_at) === key);
        const prevKey = madridDay(new Date(now.getTime() - (59 - i) * 864e5).toISOString());
        const prevRows = salesPrev.filter((b) => madridDay(b.created_at) === prevKey);
        return { date, cents: sum(rows), bookings: rows.length, prev: sum(prevRows) };
      })
    : null;

  const occupancy = seats.total ? Math.round((seats.taken / seats.total) * 100) : null;
  const short = (iso: string) =>
    new Intl.DateTimeFormat("es-ES", {
      day: "numeric",
      month: "short",
      timeZone: "Europe/Madrid",
    }).format(new Date(iso));
  const nextDeps = (soon ?? []).slice(0, 3).map((d) => ({
    id: d.id,
    title: d.tours?.title ?? "",
    date: short(d.starts_at),
    pct: d.capacity ? Math.round((d.seats_taken / d.capacity) * 100) : 0,
  }));
  const seatsByTour = [
    ...(soon ?? [])
      .reduce((m, d) => {
        const key = d.tours?.id ?? "";
        const row = m.get(key) ?? {
          label: d.tours?.title ?? "",
          value: 0,
          href: `/admin/excursiones/${key}`,
        };
        row.value += d.seats_taken;
        return m.set(key, row);
      }, new Map<string, { label: string; value: number; href: string }>())
      .values(),
  ]
    .filter((r) => r.value > 0)
    .sort((x, y) => y.value - x.value);
  const shareRows =
    seatsByTour.length > 5
      ? [
          ...seatsByTour.slice(0, 4),
          { label: "Otras", value: seatsByTour.slice(4).reduce((n, r) => n + r.value, 0) },
        ]
      : seatsByTour;
  /** Three-day buckets read better than 30 spiky daily points. */
  const buckets = salesByDay
    ? Array.from({ length: 10 }, (_, i) => {
        const part = salesByDay.slice(i * 3, i * 3 + 3);
        return {
          date: part.at(-1)!.date,
          now: part.reduce((n, d) => n + d.cents, 0),
          prev: part.reduce((n, d) => n + d.prev, 0),
        };
      })
    : null;
  const travellersNow = salesNow?.reduce((n, b) => n + b.travellers, 0) ?? 0;
  const travellersPrev = salesPrev.reduce((n, b) => n + b.travellers, 0);
  const pctChange = (a: number, b: number) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);

  return (
    <>
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold text-primary md:text-3xl">
            Hola{staff.name ? `, ${staff.name}` : ""}
          </h1>
          <p className="mt-1 text-sm text-tertiary">
            <span className="first-letter:uppercase">
              {new Intl.DateTimeFormat("es-ES", {
                weekday: "long",
                day: "numeric",
                month: "long",
                timeZone: "Europe/Madrid",
              }).format(now)}
            </span>
            {" · "}Resumen de las próximas salidas, las ventas y lo que tienes pendiente.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ButtonLink href="/admin/excursiones" variant="secondary">
            Ver excursiones
          </ButtonLink>
          {canAccess(staff, "reservas") && (
            <ButtonLink href="/admin/reservas/nueva">
              <Plus aria-hidden />
              Nueva reserva manual
            </ButtonLink>
          )}
        </div>
      </div>
      <Flash ok={aviso} />
      {trips && <TripsList upcoming={trips.upcoming} past={trips.past} />}
      {pendingSql.length > 0 && (
        <Alert tone="error" title="Falta ejecutar SQL en Supabase" className="mb-6">
          La web ya usa estos cambios de base de datos, pero aún no están en Supabase. Ábrelos en la
          carpeta <code>supabase/migrations</code> del repositorio y ejecútalos, en este orden, en
          Supabase → SQL Editor:
          <ul className="mt-2 list-disc pl-5">
            {pendingSql.map((m) => (
              <li key={m.file}>
                <code>{m.file}</code> ({m.what})
              </li>
            ))}
          </ul>
        </Alert>
      )}
      {inbox && inbox.quotes + inbox.messages > 0 && (
        <Link
          href="/admin/solicitudes?estado=new"
          className="mb-6 flex items-center gap-3 rounded-xl border border-secondary bg-primary px-4 py-3 text-sm text-secondary hover:bg-primary_hover"
        >
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-brand-solid text-white">
            <Inbox aria-hidden className="size-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="font-medium text-primary">Pendiente de responder: </span>
            {`${inbox.quotes} ${inbox.quotes === 1 ? "presupuesto" : "presupuestos"} · ${inbox.messages} ${inbox.messages === 1 ? "mensaje" : "mensajes"}`}
          </span>
          <ArrowRight aria-hidden className="size-4 text-fg-quaternary" />
        </Link>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <OccupancyCard
          pct={occupancy}
          taken={seats.taken}
          total={seats.total}
          published={publishedTours ?? 0}
          next={nextDeps}
        />
        <ShareCard
          title="Plazas por excursión"
          rows={shareRows}
          unit={(n) => `${n} ${n === 1 ? "plaza" : "plazas"}`}
          footerHref="/admin/excursiones"
          footerLabel="Ver todas las salidas"
          empty="Aún no hay plazas vendidas para los próximos 30 días."
        />
        {salesNow && salesByDay && (
          <SalesCard
            cents={sum(salesNow)}
            rows={[
              {
                label: "Reservas pagadas",
                value: String(salesNow.length),
                trend: pctChange(salesNow.length, salesPrev.length),
                color: "#2563eb",
                href: "/admin/reservas?estado=paid",
              },
              {
                label: "Viajeros",
                value: String(travellersNow),
                trend: pctChange(travellersNow, travellersPrev),
                color: "#93c5fd",
              },
              {
                label: "Importe medio",
                value: salesNow.length
                  ? formatPrice(Math.round(sum(salesNow) / salesNow.length))
                  : "–",
                trend:
                  salesNow.length && salesPrev.length
                    ? pctChange(sum(salesNow) / salesNow.length, sum(salesPrev) / salesPrev.length)
                    : null,
                color: "#d5d7da",
              },
            ]}
            chart={<SparkCompare data={buckets ?? []} />}
          />
        )}
      </div>

      {salesByDay && (
        <Card className="mb-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-secondary">Ingresos</p>
              <p className="mt-1 flex items-center gap-2 text-2xl font-semibold text-primary tabular-nums">
                {formatPrice(sum(salesNow ?? []))}
                <Trend value={salesTrend} />
              </p>
              <p
                className={cn(
                  "mt-0.5 text-sm",
                  salesTrend === null
                    ? "text-tertiary"
                    : salesTrend >= 0
                      ? "text-success-primary"
                      : "text-error-primary",
                )}
              >
                {salesTrend === null
                  ? "Sin datos del periodo anterior."
                  : `${Math.abs(salesTrend)} % ${salesTrend >= 0 ? "más" : "menos"} que los 30 días anteriores.`}
              </p>
            </div>
            <Pill>Últimos 30 días</Pill>
          </div>
          <div className="mt-4">
            <RevenueCompareChart data={buckets ?? []} />
          </div>
        </Card>
      )}

      {bookings && (
        <Card className="mb-6">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-primary">Últimas reservas</h2>
              <ButtonLink href="/admin/reservas/nueva" size="sm">
                <Plus aria-hidden />
                Nueva reserva
              </ButtonLink>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <TableSearch action="/admin/reservas" placeholder="Buscar reservas" />
              <div className="flex items-center gap-2">
                <ButtonLink href="/admin/reservas?estado=paid" variant="secondary" size="sm">
                  <ListFilter aria-hidden />
                  Solo pagadas
                </ButtonLink>
                <ButtonLink href="/admin/exportar/reservas" variant="secondary" size="sm">
                  <Download aria-hidden />
                  Exportar
                </ButtonLink>
              </div>
            </div>
          </div>
          {bookings.length ? (
            <div
              className="-mx-5 mt-4 overflow-x-auto"
              tabIndex={0}
              role="region"
              aria-label="Últimas reservas"
            >
              <table className="w-full min-w-[720px] border-collapse">
                <thead>
                  <tr>
                    <th className={pthCls}>Cliente</th>
                    <th className={pthCls}>Excursión</th>
                    <th className={pthCls}>Viajeros</th>
                    <th className={pthCls}>Total</th>
                    <th className={pthCls}>Fecha</th>
                    <th className={pthCls}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="hover:bg-primary_hover">
                      <td className={ptdCls}>
                        <Link href={`/admin/reservas/${b.id}`} className="group block">
                          <span className="block font-semibold whitespace-nowrap text-primary group-hover:text-brand-secondary">
                            {b.customer_name}
                          </span>
                          <span className="block whitespace-nowrap text-tertiary">
                            {b.reference}
                          </span>
                        </Link>
                      </td>
                      <td className={ptdCls}>
                        {b.tour_departures?.tours?.title ? (
                          <span className="inline-block max-w-56 truncate rounded-md bg-tertiary px-2 py-1 text-xs text-secondary">
                            {b.tour_departures.tours.title}
                          </span>
                        ) : (
                          "–"
                        )}
                      </td>
                      <td className={`${ptdCls} tabular-nums`}>{b.travellers}</td>
                      <td className={`${ptdCls} whitespace-nowrap tabular-nums`}>
                        {formatPrice(b.total_cents)}
                      </td>
                      <td className={`${ptdCls} whitespace-nowrap`}>{short(b.created_at)}</td>
                      <td className={ptdCls}>
                        <BookingStatus status={b.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState illustration="tickets" title="Todavía no hay reservas">
              Las reservas pagadas aparecerán aquí en cuanto entren.
            </EmptyState>
          )}
          <div className="-mx-5 -mb-5 flex items-center justify-between gap-3 px-5 py-4">
            <p className="text-sm text-tertiary">
              <span className="font-semibold text-primary">{bookings.length}</span> últimas reservas
            </p>
            <Link
              href="/admin/reservas"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-secondary hover:underline"
            >
              Ver todas
              <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
        </Card>
      )}

      {alerts.length > 0 && <AlertsPanel alerts={alerts} />}
      {health !== undefined && <HealthPanel report={health} />}
      <DeparturesCalendar
        departures={calendar.departures}
        year={calendar.year}
        month={calendar.month}
        canSeePassengers={canAccess(staff, "reservas")}
      />
      {performance && performance.length > 0 && <TourPerformance tours={performance} days={30} />}
      {!salesByDay && departures && departures.length > 0 && (
        <Panel title="Ocupación" description="Plazas vendidas y libres en las próximas salidas.">
          <OccupancyChart
            data={departures
              .filter((d) => d.status !== "cancelled")
              .slice(0, 8)
              .map((d) => ({
                label: formatDateShort(d.starts_at).replace(/^\w+,\s*/, ""),
                taken: d.seats_taken,
                free: Math.max(d.capacity - d.seats_taken, 0),
              }))}
          />
        </Panel>
      )}
    </>
  );
}

type Db = Awaited<ReturnType<typeof createClient>>;
const TZ_DAY = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Madrid" }).format(new Date(iso));

/** Departures of one month (`?mes=YYYY-MM`, default: this month in Madrid). */
async function loadCalendar(db: Db, mes?: string) {
  const [cy, cm] = TZ_DAY(new Date().toISOString()).split("-").map(Number);
  const m = /^(\d{4})-(\d{2})$/.exec(mes ?? "");
  const year = m ? Number(m[1]) : cy;
  const month = m && Number(m[2]) >= 1 && Number(m[2]) <= 12 ? Number(m[2]) : cm;
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  // One day of margin each side, then keep the ones that fall in the month in Madrid.
  const from = new Date(Date.UTC(year, month - 1, 0)).toISOString();
  const to = new Date(Date.UTC(year, month, 2)).toISOString();
  const { data } = await db
    .from("tour_departures")
    .select("id, starts_at, capacity, seats_taken, status, price_cents, tours(id, title)")
    .gte("starts_at", from)
    .lt("starts_at", to)
    .order("starts_at")
    .limit(500);
  const departures: CalendarDeparture[] = (data ?? [])
    .filter((d) => TZ_DAY(d.starts_at).startsWith(prefix))
    .map((d) => ({
      id: d.id,
      startsAt: d.starts_at,
      capacity: d.capacity,
      seatsTaken: d.seats_taken,
      status: d.status,
      priceCents: d.price_cents,
      tourId: d.tours.id,
      tourTitle: d.tours.title,
    }));
  return { year, month, departures };
}

/** Owner only: paid sales per tour in the last 30 days, with their departures. */
async function loadPerformance(db: Db): Promise<TourPerf[]> {
  const now = Date.now();
  const { data: sold } = await db
    .from("bookings")
    .select("total_cents, travellers, tour_departures(tours(id, title))")
    .eq("status", "paid")
    .gte("created_at", new Date(now - 30 * 864e5).toISOString())
    .limit(5000);
  const map = new Map<string, TourPerf>();
  for (const b of sold ?? []) {
    const tour = b.tour_departures?.tours;
    if (!tour) continue;
    const row = map.get(tour.id) ?? {
      id: tour.id,
      title: tour.title,
      revenueCents: 0,
      bookings: 0,
      travellers: 0,
      departures: [],
    };
    row.revenueCents += b.total_cents;
    row.bookings += 1;
    row.travellers += b.travellers;
    map.set(tour.id, row);
  }
  const tours = [...map.values()].sort((a, b) => b.revenueCents - a.revenueCents).slice(0, 10);
  if (!tours.length) return [];
  const { data: deps } = await db
    .from("tour_departures")
    .select("id, tour_id, starts_at, capacity, seats_taken, status")
    .in(
      "tour_id",
      tours.map((t) => t.id),
    )
    .gte("starts_at", new Date(now - 90 * 864e5).toISOString())
    .lte("starts_at", new Date(now + 180 * 864e5).toISOString())
    .order("starts_at")
    .limit(1000);
  for (const d of deps ?? []) {
    map.get(d.tour_id)?.departures.push({
      id: d.id,
      startsAt: d.starts_at,
      capacity: d.capacity,
      seatsTaken: d.seats_taken,
      status: d.status,
    });
  }
  return tours;
}

const STATUS_TEXT: Record<
  HealthReport["status"],
  { label: string; tone: "success" | "accent" | "danger" }
> = {
  ok: { label: "Todo en orden", tone: "success" },
  warning: { label: "Revisa los avisos", tone: "accent" },
  critical: { label: "Hay un problema importante", tone: "danger" },
};

/** Last 24 h at a glance (US-41). Same checks as `pnpm ops health`. */
function AlertsPanel({ alerts }: { alerts: { rule: AlertRule; ev: AlertEvaluation }[] }) {
  const total = alerts.reduce((n, a) => n + a.ev.hits.length, 0);
  return (
    <Panel
      title="Avisos activos"
      badge={<StatusBadge tone="accent">{total}</StatusBadge>}
      description="Lo que coincide ahora mismo con tus avisos."
      actions={
        <ButtonLink href="/admin/avisos" variant="secondary" size="sm">
          Cambiar avisos
        </ButtonLink>
      }
    >
      <ul className="space-y-5">
        {alerts.map(({ rule, ev }) => (
          <li key={rule.id}>
            <p className="text-sm font-medium text-secondary">{ruleSentence(rule)}</p>
            <ul className="mt-2 divide-y divide-secondary rounded-lg ring-1 ring-secondary">
              {ev.hits.slice(0, 5).map((h) => (
                <li key={h.key}>
                  <Link
                    href={h.href}
                    className="block px-3 py-2.5 text-sm text-tertiary outline-focus-ring hover:bg-primary_hover focus-visible:outline-2"
                  >
                    {h.text}
                  </Link>
                </li>
              ))}
            </ul>
            {ev.hits.length > 5 && (
              <p className="mt-1.5 text-xs text-tertiary">Y {ev.hits.length - 5} más.</p>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function HealthPanel({ report }: { report: HealthReport | null }) {
  if (!report) {
    return (
      <Panel title="Estado de la web (24 h)">
        <Alert tone="error" title="No se pudo calcular el estado">
          Revisa los registros de Vercel.
        </Alert>
      </Panel>
    );
  }
  const s = STATUS_TEXT[report.status];
  const { started, paid, abandoned, conversion } = report.funnel;
  return (
    <Panel
      title="Estado de la web (24 h)"
      actions={
        <span role="status">
          <StatusBadge tone={s.tone}>{s.label}</StatusBadge>
        </span>
      }
    >
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-5">
        {[
          ["Reservas iniciadas", started],
          ["Pagadas", paid],
          ["Conversión", conversion === null ? "–" : `${Math.round(conversion * 100)} %`],
          ["Abandonadas", abandoned],
          ["Emails enviados", report.emailsSent],
        ].map(([label, value]) => (
          <div key={label as string}>
            <dt className="text-sm font-medium text-tertiary">{label}</dt>
            <dd className="mt-1 text-2xl leading-8 font-semibold text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      {report.alerts.length > 0 && (
        <ul className="mt-5 space-y-3">
          {report.alerts.map((a) => (
            <li key={a.title}>
              <Alert
                tone={a.severity === "P0" ? "error" : "warning"}
                title={`${a.severity} · ${a.title}`}
              >
                {a.detail}
                {a.refs.length > 0 && <span className="mt-1 block">{a.refs.join(", ")}</span>}
              </Alert>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

/**
 * Trips for the home list: departures still to come (nearest first; a trip
 * that left today stays here until the evening), then past departures that
 * sold seats (most recent first). Full upcoming trips go below the open ones. Cancelled dates and empty drafts are left out.
 */
async function loadTrips(
  db: Awaited<ReturnType<typeof createClient>>,
  now: Date,
): Promise<{ upcoming: TripRow[]; past: TripRow[] }> {
  const { data } = await db
    .from("tour_departures")
    .select("id, starts_at, capacity, seats_taken, status, tours(title, status)")
    .neq("status", "cancelled")
    .order("starts_at");
  const cut = new Date(now.getTime() - 18 * 3600e3).toISOString();
  const row = (d: NonNullable<typeof data>[number]): TripRow => ({
    id: d.id,
    title: d.tours?.title ?? "",
    startsAt: d.starts_at,
    capacity: d.capacity,
    taken: d.seats_taken,
  });
  const all = data ?? [];
  return {
    // Full trips drop below the ones that still have seats (each group by date).
    upcoming: all
      .filter((d) => d.starts_at >= cut && (d.tours?.status === "published" || d.seats_taken > 0))
      .map(row)
      .sort(
        (x, y) =>
          Number(fillLevel(x.taken, x.capacity) === "full") -
            Number(fillLevel(y.taken, y.capacity) === "full") ||
          x.startsAt.localeCompare(y.startsAt),
      ),
    past: all
      .filter((d) => d.starts_at < cut && d.seats_taken > 0)
      .reverse()
      .slice(0, 10)
      .map(row),
  };
}
