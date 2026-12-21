import Link from "next/link";
import { Alert } from "@/components/admin/alert";
import { Card, KpiStrip, ptdCls, pthCls } from "@/components/admin/dashboard-cards";
import { BarsChart } from "@/components/admin/dashboard-charts";
import {
  FEE_LABELS,
  feeFor,
  fixedMonthly,
  hasTripCosts,
  monthKey,
  monthLabel,
  monthRange,
  monthlyPnl,
} from "@/lib/admin/ceo";
import { cn } from "@/lib/cn";
import { dayFmt, type CeoData, euro } from "./types";

const money = (n: number) => euro(n);
const signed = (n: number) => (
  <span className={cn("tabular-nums", n < 0 ? "text-sc-destructive" : "text-sc-foreground")}>
    {euro(n)}
  </span>
);

/** CFO: income statement by trip month, cash in and out, payment methods, margin per departure. */
export function CfoView({ data }: { data: CeoData }) {
  const { now, costs, econ, payments } = data;
  const nowIso = new Date(now).toISOString();
  const costsSet = hasTripCosts(costs);
  const months = monthRange(now, 5, 3);
  const pnl = monthlyPnl(econ, costs, months, now);
  const ago365 = new Date(now - 365 * 864e5).toISOString();
  const done = econ.filter((e) => e.dep.starts_at < nowIso && e.dep.starts_at >= ago365);
  const rev = done.reduce((n, e) => n + e.revenue, 0);
  const fees = done.reduce((n, e) => n + e.fees, 0);
  const tripCosts = done.reduce((n, e) => n + e.cost, 0);
  const monthsActive = new Set(done.filter((e) => e.runs).map((e) => monthKey(e.dep.starts_at)));
  const fixed = fixedMonthly(costs) * Math.max(1, monthsActive.size);
  const profit = rev - fees - tripCosts - fixed;

  // Cash: money in by the day it was paid (not by trip date).
  const cashMonths = monthRange(now, 5, 0);
  const cashIn = cashMonths.map((key) => ({
    label: monthLabel(key),
    value: payments
      .filter(
        (p) =>
          monthKey(p.created_at) === key && (p.status === "succeeded" || p.status === "refunded"),
      )
      .reduce((n, p) => n + p.amount_cents - p.refunded_cents, 0),
  }));

  // Next 90 days: what will leave the bank for departures already running + fixed costs.
  const in90 = new Date(now + 90 * 864e5).toISOString();
  const upcoming = econ.filter((e) => e.dep.starts_at >= nowIso && e.dep.starts_at <= in90);
  const out90 = upcoming.reduce((n, e) => n + e.cost, 0) + fixedMonthly(costs) * 3;
  const balance = costs.bank_balance_cents;

  // Payment methods (12 months).
  const providers = new Map<
    string,
    { ok: number; cents: number; failed: number; refunded: number; fees: number }
  >();
  for (const p of payments) {
    const r = providers.get(p.provider) ?? { ok: 0, cents: 0, failed: 0, refunded: 0, fees: 0 };
    if (p.status === "succeeded" || p.status === "refunded") {
      r.ok += 1;
      r.cents += p.amount_cents;
      r.refunded += p.refunded_cents;
      r.fees += feeFor(costs, p.provider, p.amount_cents);
    }
    if (p.status === "failed") r.failed += 1;
    providers.set(p.provider, r);
  }
  const provList = [...providers.entries()].sort((a, b) => b[1].cents - a[1].cents);

  const depRows = econ
    .filter(
      (e) =>
        (e.runs || e.pax > 0) &&
        e.dep.starts_at >= new Date(now - 120 * 864e5).toISOString() &&
        e.dep.starts_at <= in90,
    )
    .sort((a, b) => b.dep.starts_at.localeCompare(a.dep.starts_at));

  return (
    <>
      {!costsSet && (
        <Alert
          tone="warning"
          title="Faltan tus costes"
          className="mb-6"
          action={
            <Link href="/admin/ceo?vista=costes" className="font-semibold underline">
              Poner costes
            </Link>
          }
        >
          Sin el precio del autocar y del guía, el beneficio y el margen salen inflados. Escríbelos
          una vez en la pestaña Costes.
        </Alert>
      )}
      <KpiStrip
        items={[
          { label: "Ingresos 12 meses", value: money(rev), hint: "Salidas ya realizadas" },
          {
            label: "Beneficio estimado 12 meses",
            value: signed(profit),
            hint: "Ingresos − comisiones − salidas − fijos",
          },
          {
            label: "Margen",
            value: rev ? `${Math.round((profit / rev) * 100)} %` : "–",
            hint: costsSet ? "Beneficio ÷ ingresos" : "Sin costes: no es real",
          },
          {
            label: "Costes fijos al mes",
            value: money(fixedMonthly(costs)),
            hint: `${costs.fixed.length} conceptos`,
          },
        ]}
      />

      <Card title="Cuenta de resultados por mes (según la fecha del viaje)" className="mb-6">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Resultados"
        >
          <table className="w-full min-w-[720px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Mes</th>
                <th className={pthCls}>Salidas</th>
                <th className={pthCls}>Ingresos</th>
                <th className={pthCls}>Comisiones</th>
                <th className={pthCls}>Costes salidas</th>
                <th className={pthCls}>Costes fijos</th>
                <th className={pthCls}>Beneficio</th>
              </tr>
            </thead>
            <tbody>
              {pnl.map((m) => (
                <tr key={m.key} className={cn(m.future && "bg-sc-muted/40")}>
                  <td className={`${ptdCls} font-semibold whitespace-nowrap`}>
                    {monthLabel(m.key)}
                    {m.future && (
                      <span className="ml-2 text-xs font-normal text-sc-muted-foreground">
                        previsto
                      </span>
                    )}
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>{m.departures}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(m.revenue)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(m.fees)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(m.tripCosts)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(m.fixed)}</td>
                  <td className={`${ptdCls} font-semibold`}>{signed(m.profit)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card title="Dinero cobrado por mes (fecha de pago)">
          <BarsChart data={cashIn} money label="Dinero cobrado por mes" />
        </Card>
        <Card title="Caja: próximos 90 días">
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">Saldo en el banco</dt>
              <dd className="font-semibold tabular-nums">
                {balance === null ? (
                  <Link href="/admin/ceo?vista=costes" className="underline">
                    Añadir
                  </Link>
                ) : (
                  money(balance)
                )}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">
                {`Salidas que van a salir (${upcoming.filter((e) => e.runs).length})`}
              </dt>
              <dd className="tabular-nums">−{money(upcoming.reduce((n, e) => n + e.cost, 0))}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">Costes fijos (3 meses)</dt>
              <dd className="tabular-nums">−{money(fixedMonthly(costs) * 3)}</dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-sc-border pt-3">
              <dt className="font-semibold">Caja prevista sin nuevas ventas</dt>
              <dd className="font-semibold">{balance === null ? "–" : signed(balance - out90)}</dd>
            </div>
            {costs.bank_balance_date && (
              <p className="text-xs text-sc-muted-foreground">
                {`Saldo escrito el ${dayFmt(costs.bank_balance_date)}. El dinero de los viajes ya cobrados ya está dentro del saldo.`}
              </p>
            )}
          </dl>
        </Card>
      </div>

      <Card title="Cobros por método de pago (12 meses)" className="mb-6">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Métodos de pago"
        >
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Método</th>
                <th className={pthCls}>Pagos aceptados</th>
                <th className={pthCls}>Importe</th>
                <th className={pthCls}>Comisión estimada</th>
                <th className={pthCls}>Reembolsado</th>
                <th className={pthCls}>Fallidos</th>
              </tr>
            </thead>
            <tbody>
              {provList.map(([k, r]) => (
                <tr key={k} className="[&:last-child>td]:border-b-0">
                  <td className={`${ptdCls} font-semibold`}>{FEE_LABELS[k] ?? k}</td>
                  <td className={`${ptdCls} tabular-nums`}>{r.ok}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(r.cents)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(r.fees)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(r.refunded)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{r.failed}</td>
                </tr>
              ))}
              {provList.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={6}>
                    Aún no hay pagos.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Margen por salida (últimos 4 meses y próximos 3)">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Margen por salida"
        >
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Salida</th>
                <th className={pthCls}>Viajeros</th>
                <th className={pthCls}>Ingresos</th>
                <th className={pthCls}>Autocar + guía + otros</th>
                <th className={pthCls}>Comisiones</th>
                <th className={pthCls}>Margen</th>
                <th className={pthCls}>Punto de equilibrio</th>
              </tr>
            </thead>
            <tbody>
              {depRows.map((e) => (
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
                      {e.dep.starts_at >= nowIso ? " · próxima" : ""}
                    </span>
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>
                    {e.pax} / {e.dep.capacity}
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>{money(e.revenue)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(e.cost)}</td>
                  <td className={`${ptdCls} tabular-nums`}>{money(e.fees)}</td>
                  <td className={`${ptdCls} font-semibold`}>{signed(e.margin)}</td>
                  <td className={`${ptdCls} text-sm`}>
                    {e.breakEven === null ? (
                      <span className="text-sc-muted-foreground">Sin coste</span>
                    ) : e.pax >= e.breakEven ? (
                      <span className="text-sc-success">{`Cubierto (${e.breakEven} pax)`}</span>
                    ) : (
                      <span className="text-sc-destructive">
                        {`Faltan ${e.breakEven - e.pax} de ${e.breakEven} pax`}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
              {depRows.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={7}>
                    No hay salidas con viajeros en este periodo.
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
