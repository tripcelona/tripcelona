import Link from "next/link";
import { Card, MiniProgress, ptdCls, pthCls } from "@/components/admin/dashboard-cards";
import { PaymentsRadialChart } from "@/components/admin/payments-radial-chart";
import { PAY_SERIES, type HourBin, type PayStatus } from "@/lib/admin/payment-series";
import { createClient } from "@/lib/supabase/server";
import { formatPrice } from "@/lib/tours/format";
import { cn } from "@/lib/cn";

const TZ = "Europe/Madrid";
const PERIODS = { hoy: "Hoy", "7": "7 días", "30": "30 días", "90": "90 días" } as const;
export type Period = keyof typeof PERIODS;
export const parsePeriod = (v: unknown): Period =>
  typeof v === "string" && v in PERIODS ? (v as Period) : "30";

/** Payment providers by their stored key; unknown ones (e.g. a new PayPal) show as typed. */
const PROVIDER_LABELS: Record<string, string> = {
  redsys: "Redsys (tarjeta)",
  stripe: "Stripe",
  paycomet: "PAYCOMET",
  paypal: "PayPal",
  manual: "Manual (admin)",
};

const parts = (d: Date) => {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(d);
  const get = (t: string) => f.find((p) => p.type === t)?.value ?? "00";
  return { day: `${get("year")}-${get("month")}-${get("day")}`, hour: Number(get("hour")) };
};

export type Pay = {
  provider: string;
  status: PayStatus;
  amount_cents: number;
  created_at: string;
  updated_at: string;
};

/** Payment operations: radial clock of accepted / failed / refunded / pending, plus totals and providers. */
export async function PaymentsView({ period }: { period: Period }) {
  const db = await createClient();
  const days = period === "hoy" ? 1 : Number(period);
  const now = new Date();
  const fetchFrom = new Date(now.getTime() - (2 * days + 2) * 864e5).toISOString();
  const { data } = await db
    .from("payments")
    .select("provider, status, amount_cents, created_at, updated_at")
    .gte("created_at", fetchFrom)
    .order("created_at", { ascending: false })
    .limit(20000);
  return <PaymentsPanel rows={(data ?? []) as Pay[]} period={period} now={now} />;
}

/** The view itself, without the query (also used for screenshots with sample data). */
export function PaymentsPanel({ rows, period, now }: { rows: Pay[]; period: Period; now: Date }) {
  const today = parts(now);
  const days = period === "hoy" ? 1 : Number(period);
  // Start of the current window (Madrid days) and of the previous one.
  const dayMs = 864e5;
  const windowStartDay = new Date(now.getTime() - (days - 1) * dayMs);
  const startKey = parts(windowStartDay).day;
  const prevStartKey = parts(new Date(windowStartDay.getTime() - days * dayMs)).day;

  // A refund happens later than the payment: place it at its update time.
  const when = (p: Pay) => parts(new Date(p.status === "refunded" ? p.updated_at : p.created_at));
  const inCur = (k: string) => k >= startKey && k <= today.day;
  const inPrev = (k: string) => k >= prevStartKey && k < startKey;

  const bins: HourBin[] = Array.from({ length: 24 }, () => ({
    succeeded: 0,
    failed: 0,
    refunded: 0,
    pending: 0,
    prev: 0,
  }));
  const cur: Pay[] = [];
  const prev: Pay[] = [];
  for (const p of rows) {
    const w = when(p);
    if (inCur(w.day)) {
      bins[w.hour][p.status] += 1;
      cur.push(p);
    } else if (inPrev(w.day)) {
      bins[w.hour].prev += 1;
      prev.push(p);
    }
  }

  const stat = (list: Pay[], s: PayStatus) => {
    const l = list.filter((p) => p.status === s);
    return { n: l.length, cents: l.reduce((n, p) => n + p.amount_cents, 0) };
  };
  const rate = (list: Pay[]) => {
    const ok = stat(list, "succeeded").n + stat(list, "refunded").n;
    const ko = stat(list, "failed").n;
    return ok + ko ? Math.round((ok / (ok + ko)) * 100) : null;
  };
  const curRate = rate(cur);
  const prevRate = rate(prev);

  const providers = new Map<string, Record<PayStatus, number> & { cents: number }>();
  for (const p of cur) {
    const r = providers.get(p.provider) ?? {
      succeeded: 0,
      failed: 0,
      refunded: 0,
      pending: 0,
      cents: 0,
    };
    r[p.status] += 1;
    if (p.status === "succeeded") r.cents += p.amount_cents;
    providers.set(p.provider, r);
  }
  const providerList = [...providers.entries()].sort(
    (a, b) => b[1].cents - a[1].cents || b[1].succeeded - a[1].succeeded,
  );

  const failByHour = bins.map((b, h) => ({ h, n: b.failed })).sort((a, b) => b.n - a.n)[0];
  const compareLabel =
    period === "hoy"
      ? { es: "ayer", en: "yesterday" }
      : { es: "periodo anterior", en: "previous period" };

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Periodo">
        {(["hoy", "7", "30", "90"] as Period[]).map((k) => (
          <Link
            key={k}
            href={`/admin/analitica?vista=pagos&periodo=${k}`}
            aria-current={k === period ? "true" : undefined}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-sm",
              k === period
                ? "border-brand bg-brand-primary font-semibold text-brand-secondary"
                : "border-secondary bg-primary text-secondary hover:bg-primary_hover",
            )}
          >
            {PERIODS[k]}
          </Link>
        ))}
      </div>
      <div className="mb-6 grid gap-4 xl:grid-cols-[3fr_2fr]">
        <Card
          title="Operaciones de pago por hora"
          footer={
            <div className="flex flex-col gap-1 px-5 py-4 text-sm">
              <p className="font-medium text-primary">
                {curRate === null
                  ? "Aún no hay pagos cerrados en este periodo."
                  : prevRate === null
                    ? `Tasa de aceptación: ${curRate} %`
                    : `Tasa de aceptación: ${curRate} % (antes ${prevRate} %)`}
              </p>
              {failByHour.n > 0 && (
                <p className="text-tertiary">
                  {`Más fallos a las ${String(failByHour.h).padStart(2, "0")}:00 (${failByHour.n}).`}
                </p>
              )}
              <p className="text-tertiary">
                Pasa el ratón por una hora o por la leyenda para aislar un estado.
              </p>
            </div>
          }
        >
          <p className="-mt-1 mb-4 text-sm text-tertiary">
            {period === "hoy"
              ? "Cada punto es un pago, por hora del día (hora de Madrid). Los círculos vacíos son ayer."
              : "Cada punto es un pago, por hora del día (hora de Madrid). Los círculos vacíos son el periodo anterior."}
          </p>
          <PaymentsRadialChart
            bins={bins}
            nowHour={period === "hoy" ? today.hour : null}
            compareLabel={compareLabel}
          />
        </Card>
        <div className="grid grid-cols-2 content-start gap-3 sm:gap-4 xl:grid-cols-1 2xl:grid-cols-2">
          {PAY_SERIES.map((s) => {
            const c = stat(cur, s.key);
            const pv = stat(prev, s.key);
            return (
              <div key={s.key} className="rounded-xl border border-secondary bg-primary p-5">
                <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-tertiary uppercase">
                  <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                  {s.es}
                </p>
                <p className="mt-1 text-2xl font-semibold text-primary tabular-nums">{c.n}</p>
                <p className="text-sm text-tertiary tabular-nums">
                  {`${formatPrice(c.cents)} · antes ${pv.n}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
      <Card title="Por método de pago">
        <div
          className="-mx-5 -mb-5 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Por método de pago"
        >
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Método</th>
                <th className={pthCls}>Cobrados</th>
                <th className={pthCls}>Fallidos</th>
                <th className={pthCls}>Reembolsados</th>
                <th className={pthCls}>Pendientes</th>
                <th className={pthCls}>Aceptación</th>
                <th className={pthCls}>Cobrado</th>
              </tr>
            </thead>
            <tbody>
              {providerList.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={7}>
                    No hay pagos en este periodo.
                  </td>
                </tr>
              )}
              {providerList.map(([key, r]) => {
                const closed = r.succeeded + r.refunded + r.failed;
                return (
                  <tr key={key} className="hover:bg-primary_hover [&:last-child>td]:border-b-0">
                    <td className={`${ptdCls} font-semibold text-primary`}>
                      {PROVIDER_LABELS[key] ?? key}
                    </td>
                    <td className={`${ptdCls} tabular-nums`}>{r.succeeded}</td>
                    <td className={`${ptdCls} tabular-nums`}>{r.failed}</td>
                    <td className={`${ptdCls} tabular-nums`}>{r.refunded}</td>
                    <td className={`${ptdCls} tabular-nums`}>{r.pending}</td>
                    <td className={ptdCls}>
                      {closed ? (
                        <MiniProgress
                          value={Math.round(((r.succeeded + r.refunded) / closed) * 100)}
                        />
                      ) : (
                        "–"
                      )}
                    </td>
                    <td className={`${ptdCls} whitespace-nowrap tabular-nums`}>
                      {formatPrice(r.cents)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </>
  );
}
