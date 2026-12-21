import Link from "next/link";
import { Card, KpiStrip, MiniProgress, ptdCls, pthCls } from "@/components/admin/dashboard-cards";
import { DepartureStatus } from "@/components/admin/ui";
import { dayFmt, type CeoData, euro } from "./types";

/** COO: is every coming departure ready (seats, passenger data, cost covered) and how boarding went. */
export function CooView({ data }: { data: CeoData }) {
  const { now, econ, bookings } = data;
  const nowIso = new Date(now).toISOString();
  const in90 = new Date(now + 90 * 864e5).toISOString();
  const ago90 = new Date(now - 90 * 864e5).toISOString();
  const paidByDep = new Map<string, typeof bookings>();
  for (const b of bookings.filter((x) => x.status === "paid"))
    paidByDep.set(b.departure_id, [...(paidByDep.get(b.departure_id) ?? []), b]);

  const coming = econ.filter(
    (e) => e.dep.starts_at >= nowIso && e.dep.starts_at <= in90 && e.dep.status !== "cancelled",
  );
  const past = econ
    .filter((e) => e.dep.starts_at < nowIso && e.dep.starts_at >= ago90 && e.pax > 0)
    .sort((a, b) => b.dep.starts_at.localeCompare(a.dep.starts_at));

  const missingData = coming.reduce(
    (n, e) => n + (paidByDep.get(e.dep.id) ?? []).filter((b) => !b.passengers_completed_at).length,
    0,
  );
  const cap = coming.reduce((n, e) => n + e.dep.capacity, 0);
  const taken = coming.reduce((n, e) => n + e.dep.seats_taken, 0);
  const below = coming.filter((e) => e.breakEven !== null && e.pax < e.breakEven).length;
  const pastPax = past.reduce((n, e) => n + e.pax, 0);
  const pastChecked = past.reduce(
    (n, e) => n + (paidByDep.get(e.dep.id) ?? []).reduce((m, b) => m + b.checkedIn, 0),
    0,
  );

  return (
    <>
      <KpiStrip
        items={[
          { label: "Salidas en 90 días", value: coming.length },
          {
            label: "Plazas vendidas",
            value: `${taken} / ${cap}`,
            hint: cap ? `${Math.round((taken / cap) * 100)} % de ocupación` : undefined,
          },
          {
            label: "Reservas sin datos de pasajeros",
            value: missingData,
            hint: "Nombres y DNI que faltan antes de salir",
          },
          {
            label: "Check-in al subir (90 días)",
            value: pastPax ? `${Math.round((pastChecked / pastPax) * 100)} %` : "–",
            hint: `${pastChecked} de ${pastPax} viajeros escaneados · ${below} salidas sin cubrir costes`,
          },
        ]}
      />

      <Card title="Próximas salidas (90 días)" className="mb-6">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Próximas salidas"
        >
          <table className="w-full min-w-[780px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Salida</th>
                <th className={pthCls}>Estado</th>
                <th className={pthCls}>Ocupación</th>
                <th className={pthCls}>Datos de pasajeros</th>
                <th className={pthCls}>Costes cubiertos</th>
                <th className={pthCls}>Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {coming.map((e) => {
                const bs = paidByDep.get(e.dep.id) ?? [];
                const done = bs.filter((b) => b.passengers_completed_at).length;
                return (
                  <tr key={e.dep.id} className="[&:last-child>td]:border-b-0">
                    <td className={`${ptdCls} min-w-56`}>
                      <Link
                        href={`/admin/salidas/${e.dep.id}`}
                        className="font-semibold hover:underline"
                      >
                        {e.dep.tour.title}
                      </Link>
                      <span className="block text-xs text-sc-muted-foreground">
                        {dayFmt(e.dep.starts_at)}
                      </span>
                    </td>
                    <td className={ptdCls}>
                      <DepartureStatus status={e.dep.status} />
                    </td>
                    <td className={ptdCls}>
                      <MiniProgress
                        value={
                          e.dep.capacity
                            ? Math.round((e.dep.seats_taken / e.dep.capacity) * 100)
                            : 0
                        }
                      />
                      <span className="text-xs text-sc-muted-foreground tabular-nums">
                        {e.dep.seats_taken} / {e.dep.capacity}
                      </span>
                    </td>
                    <td className={`${ptdCls} tabular-nums`}>
                      {bs.length ? `${done} de ${bs.length} reservas` : "–"}
                    </td>
                    <td className={ptdCls}>
                      {e.breakEven === null ? (
                        <span className="text-sc-muted-foreground">Sin coste</span>
                      ) : e.pax >= e.breakEven ? (
                        <span className="text-sc-success">Sí</span>
                      ) : (
                        <span className="text-sc-destructive">{`Faltan ${e.breakEven - e.pax} pax`}</span>
                      )}
                    </td>
                    <td className={`${ptdCls} tabular-nums`}>{euro(e.revenue)}</td>
                  </tr>
                );
              })}
              {coming.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={6}>
                    No hay salidas en los próximos 90 días.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Salidas realizadas (90 días): embarque">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Embarque"
        >
          <table className="w-full min-w-[560px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Salida</th>
                <th className={pthCls}>Viajeros</th>
                <th className={pthCls}>Escaneados al subir</th>
                <th className={pthCls}>Check-in</th>
              </tr>
            </thead>
            <tbody>
              {past.map((e) => {
                const checked = (paidByDep.get(e.dep.id) ?? []).reduce(
                  (n, b) => n + b.checkedIn,
                  0,
                );
                return (
                  <tr key={e.dep.id} className="[&:last-child>td]:border-b-0">
                    <td className={`${ptdCls} min-w-56`}>
                      <Link
                        href={`/admin/salidas/${e.dep.id}`}
                        className="font-semibold hover:underline"
                      >
                        {e.dep.tour.title}
                      </Link>
                      <span className="block text-xs text-sc-muted-foreground">
                        {dayFmt(e.dep.starts_at)}
                      </span>
                    </td>
                    <td className={`${ptdCls} tabular-nums`}>{e.pax}</td>
                    <td className={`${ptdCls} tabular-nums`}>{checked}</td>
                    <td className={ptdCls}>
                      <MiniProgress value={e.pax ? Math.round((checked / e.pax) * 100) : 0} />
                    </td>
                  </tr>
                );
              })}
              {past.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={4}>
                    Aún no hay salidas realizadas en 90 días.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
