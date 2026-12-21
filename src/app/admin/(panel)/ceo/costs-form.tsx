import { Button } from "@/components/admin/button";
import { Card, ptdCls, pthCls } from "@/components/admin/dashboard-cards";
import { inputClass } from "@/components/shadcn/form";
import { FEE_LABELS } from "@/lib/admin/ceo";
import { saveCeoCosts } from "@/lib/admin/ceo-actions";
import { cn } from "@/lib/cn";
import { dayFmt, type CeoData } from "./types";

/** "4500" cents → "45" / "45,50" for an input value. */
const eur = (c: number | null | undefined) =>
  c == null
    ? ""
    : (c / 100).toLocaleString("es-ES", { maximumFractionDigits: 2, useGrouping: false });

const money = cn(inputClass, "w-28 text-right tabular-nums");

function Money({
  name,
  label,
  value,
  placeholder,
}: {
  name: string;
  label: string;
  value?: number | null;
  placeholder?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">{label}</span>
      <span className="flex items-center gap-2">
        <input
          name={name}
          inputMode="decimal"
          defaultValue={eur(value)}
          placeholder={placeholder ?? "0"}
          className={money}
        />
        <span className="text-sc-muted-foreground">€</span>
      </span>
    </label>
  );
}

/** One sheet with every cost the booking data can't know. Saved staff-only. */
export function CostsForm({ data }: { data: CeoData }) {
  const { costs, econ, now } = data;
  const fixedRows = [...costs.fixed, ...Array.from({ length: 3 }, () => ({ label: "", cents: 0 }))];
  const from = new Date(now - 60 * 864e5).toISOString();
  const to = new Date(now + 120 * 864e5).toISOString();
  const nowIso = new Date(now).toISOString();
  const deps = econ.filter(
    (e) =>
      e.dep.status !== "cancelled" &&
      e.dep.starts_at >= from &&
      e.dep.starts_at <= to &&
      (e.dep.starts_at >= nowIso || e.pax > 0),
  );

  return (
    <form action={saveCeoCosts} className="flex flex-col gap-6 pb-24">
      <Card title="Coste normal de una salida">
        <p className="mb-4 text-sm text-sc-muted-foreground">
          Lo que pagas cada vez que sale un autocar. Se usa para todas las salidas, salvo las que
          cambies abajo.
        </p>
        <div className="flex flex-wrap gap-6">
          <Money name="bus" label="Autocar con conductor" value={costs.bus_cents || null} />
          <Money name="guide" label="Guía" value={costs.guide_cents || null} />
          <Money
            name="other"
            label="Otros (peajes, parking, entradas)"
            value={costs.other_cents || null}
          />
        </div>
      </Card>

      <Card title="Costes fijos al mes">
        <p className="mb-4 text-sm text-sc-muted-foreground">
          Lo que pagas cada mes aunque no salga ningún autocar: gestoría, seguro, software,
          anuncios, teléfono. Una cifra redonda vale; deja la fila vacía para borrarla.
        </p>
        <div className="flex flex-col gap-3">
          {fixedRows.map((f, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3">
              <input
                name="fixed_label"
                defaultValue={f.label}
                placeholder="Concepto (p. ej. Seguro)"
                aria-label="Concepto"
                maxLength={80}
                className={cn(inputClass, "w-64")}
              />
              <input
                name="fixed_amount"
                inputMode="decimal"
                defaultValue={f.label ? eur(f.cents) : ""}
                placeholder="0"
                aria-label="Importe al mes"
                className={money}
              />
              <span className="text-sm text-sc-muted-foreground">€ / mes</span>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Comisión de cada método de pago">
        <p className="mb-4 text-sm text-sc-muted-foreground">
          Valores típicos ya puestos. Cámbialos si tu banco o tu cuenta te cobra otra cosa.
        </p>
        <div className="-mx-6 -mb-6 overflow-x-auto">
          <table className="w-full min-w-[480px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Método</th>
                <th className={pthCls}>% del importe</th>
                <th className={pthCls}>Fijo por pago</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(costs.fees).map(([k, f]) => (
                <tr key={k} className="[&:last-child>td]:border-b-0">
                  <td className={`${ptdCls} font-semibold`}>{FEE_LABELS[k] ?? k}</td>
                  <td className={ptdCls}>
                    <span className="flex items-center gap-2">
                      <input
                        name={`fee_pct_${k}`}
                        inputMode="decimal"
                        defaultValue={String(f.pct).replace(".", ",")}
                        aria-label={`% ${FEE_LABELS[k] ?? k}`}
                        className={cn(inputClass, "w-20 text-right")}
                      />
                      %
                    </span>
                  </td>
                  <td className={ptdCls}>
                    <span className="flex items-center gap-2">
                      <input
                        name={`fee_fixed_${k}`}
                        inputMode="decimal"
                        defaultValue={eur(f.fixed_cents)}
                        aria-label={`Fijo ${FEE_LABELS[k] ?? k}`}
                        className={cn(inputClass, "w-20 text-right")}
                      />
                      €
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Saldo en el banco">
        <p className="mb-4 text-sm text-sc-muted-foreground">
          Opcional. Escribe lo que ves hoy en la cuenta para calcular la caja de los próximos 90
          días.
        </p>
        <Money
          name="bank_balance"
          label="Saldo hoy"
          value={costs.bank_balance_cents}
          placeholder=""
        />
      </Card>

      <Card title="Salidas con un coste distinto">
        <p className="mb-4 text-sm text-sc-muted-foreground">
          Solo si una salida cuesta otra cosa (autocar más grande, viaje más largo). Vacío = coste
          normal.
        </p>
        <div className="-mx-6 -mb-6 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Salida</th>
                <th className={pthCls}>Autocar</th>
                <th className={pthCls}>Guía</th>
                <th className={pthCls}>Otros</th>
              </tr>
            </thead>
            <tbody>
              {deps.map((e) => {
                const o = costs.departures[e.dep.id] ?? {};
                return (
                  <tr key={e.dep.id} className="[&:last-child>td]:border-b-0">
                    <td className={`${ptdCls} min-w-56`}>
                      <input type="hidden" name="dep_id" value={e.dep.id} />
                      <span className="font-semibold">{e.dep.tour.title}</span>
                      <span className="block text-xs text-sc-muted-foreground">
                        {dayFmt(e.dep.starts_at)} · {e.pax} viajeros
                      </span>
                    </td>
                    {(["bus", "guide", "other"] as const).map((k) => (
                      <td key={k} className={ptdCls}>
                        <input
                          name={`dep_${k}_${e.dep.id}`}
                          inputMode="decimal"
                          defaultValue={eur(o[`${k}_cents`])}
                          placeholder={eur(costs[`${k}_cents`]) || "0"}
                          aria-label={`${k} ${e.dep.tour.title}`}
                          className={cn(inputClass, "w-24 text-right")}
                        />
                      </td>
                    ))}
                  </tr>
                );
              })}
              {deps.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={4}>
                    No hay salidas cercanas.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="fixed inset-x-0 bottom-0 z-20 flex justify-end gap-3 border-t border-sc-border bg-sc-card/95 px-6 py-3 backdrop-blur lg:left-(--sidebar-offset)">
        <Button type="submit">Guardar costes</Button>
      </div>
    </form>
  );
}
