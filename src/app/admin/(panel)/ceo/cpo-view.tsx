import Link from "next/link";
import { Card, KpiStrip, MiniProgress, ptdCls, pthCls } from "@/components/admin/dashboard-cards";
import { TourStatus } from "@/components/admin/ui";
import { hasTripCosts } from "@/lib/admin/ceo";
import { type CeoData, euro } from "./types";

/**
 * CPO: the product is the catalogue of excursions. Product owns "once
 * people see a trip, do they buy it, fill it and love it"; Growth owns
 * "how many people get to see it".
 */
export function CpoView({ data }: { data: CeoData }) {
  const { now, tours, econ, bookings, reviews, costs } = data;
  const nowIso = new Date(now).toISOString();
  const depTour = new Map(econ.map((e) => [e.dep.id, e.dep.tour.id]));
  const costsSet = hasTripCosts(costs);

  const rows = tours
    .map((t) => {
      const ran = econ.filter((e) => e.dep.tour.id === t.id && e.runs && e.dep.starts_at < nowIso);
      const all = econ.filter((e) => e.dep.tour.id === t.id);
      const started = bookings.filter((b) => depTour.get(b.departure_id) === t.id);
      const paid = started.filter((b) => b.status === "paid");
      const rs = reviews.filter((r) => r.tour_id === t.id && r.rating);
      const cap = ran.reduce((n, e) => n + e.dep.capacity, 0);
      const pax = ran.reduce((n, e) => n + e.pax, 0);
      const margin = all.reduce((n, e) => n + e.margin, 0);
      const allPax = all.reduce((n, e) => n + e.pax, 0);
      return {
        t,
        ran: ran.length,
        occupancy: cap ? Math.round((pax / cap) * 100) : null,
        conv: started.length ? Math.round((paid.length / started.length) * 100) : null,
        revenue: all.reduce((n, e) => n + e.revenue, 0),
        marginPerPax: allPax ? Math.round(margin / allPax) : null,
        rating: rs.length ? rs.reduce((n, r) => n + (r.rating ?? 0), 0) / rs.length : null,
        reviews: rs.length,
      };
    })
    .filter((r) => r.t.status === "published" || r.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue);

  const rated = reviews.filter((r) => r.rating);
  const avgRating = rated.length
    ? rated.reduce((n, r) => n + (r.rating ?? 0), 0) / rated.length
    : null;
  const live = tours.filter((t) => t.status === "published").length;
  const best = rows.find((r) => r.revenue > 0);

  return (
    <>
      <KpiStrip
        items={[
          { label: "Excursiones publicadas", value: live, hint: `${tours.length} en total` },
          {
            label: "Nota media",
            value:
              avgRating === null
                ? "–"
                : `${avgRating.toLocaleString("es-ES", { maximumFractionDigits: 1 })} / 5`,
            hint: `${rated.length} opiniones aprobadas`,
          },
          {
            label: "Excursión que más vende",
            value: best ? euro(best.revenue) : "–",
            hint: best?.t.title,
          },
          {
            label: "Salidas realizadas (12 meses)",
            value: rows.reduce((n, r) => n + r.ran, 0),
          },
        ]}
      />

      <Card title="Cada excursión como producto (12 meses)" className="mb-6">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Excursiones"
        >
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Excursión</th>
                <th className={pthCls}>Estado</th>
                <th className={pthCls}>Salidas hechas</th>
                <th className={pthCls}>Ocupación media</th>
                <th className={pthCls}>Conversión</th>
                <th className={pthCls}>Nota</th>
                <th className={pthCls}>Ingresos</th>
                <th className={pthCls}>Margen por viajero</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.t.id} className="[&:last-child>td]:border-b-0">
                  <td className={`${ptdCls} min-w-56`}>
                    <Link
                      href={`/admin/excursiones/${r.t.id}`}
                      className="font-semibold hover:underline"
                    >
                      {r.t.title}
                    </Link>
                    {r.t.price_from_cents != null && (
                      <span className="block text-xs text-sc-muted-foreground">
                        desde {euro(r.t.price_from_cents)}
                      </span>
                    )}
                  </td>
                  <td className={ptdCls}>
                    <TourStatus status={r.t.status as "draft" | "published" | "archived"} />
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>{r.ran}</td>
                  <td className={ptdCls}>
                    {r.occupancy === null ? "–" : <MiniProgress value={r.occupancy} />}
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>
                    {r.conv === null ? "–" : `${r.conv} %`}
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>
                    {r.rating === null
                      ? "–"
                      : `${r.rating.toLocaleString("es-ES", { maximumFractionDigits: 1 })} (${r.reviews})`}
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>{euro(r.revenue)}</td>
                  <td className={`${ptdCls} tabular-nums`}>
                    {r.marginPerPax === null ? "–" : euro(r.marginPerPax)}
                    {!costsSet && r.marginPerPax !== null && (
                      <span className="block text-xs text-sc-muted-foreground">sin costes</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Quién mide qué">
        <div className="grid gap-6 text-sm md:grid-cols-3">
          <div>
            <h3 className="mb-1 font-semibold">Producto (CPO)</h3>
            <p className="text-sc-muted-foreground">
              Cuando alguien ve una excursión, ¿la compra, se llena y le gusta? Mide ocupación,
              conversión, nota y margen por viajero. Decide qué destinos, precios y fechas ofrecer.
            </p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold">Crecimiento (CGO)</h3>
            <p className="text-sc-muted-foreground">
              ¿Cuánta gente llega a ver las excursiones y desde dónde? Mide reservas iniciadas,
              origen, coste de anuncios y clientes que repiten.
            </p>
          </div>
          <div>
            <h3 className="mb-1 font-semibold">Tecnología (CTO)</h3>
            <p className="text-sc-muted-foreground">
              Que la web y los pagos funcionen. Producto dice qué hay que lanzar; Tecnología dice
              cómo y cuándo. Se ve en Analítica &gt; Pagos (pagos fallidos) y en Avisos.
            </p>
          </div>
        </div>
      </Card>
    </>
  );
}
