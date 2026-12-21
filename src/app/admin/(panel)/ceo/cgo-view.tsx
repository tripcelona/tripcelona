import Link from "next/link";
import { Fragment } from "react";
import {
  Card,
  KpiStrip,
  MiniProgress,
  ShareCard,
  ptdCls,
  pthCls,
} from "@/components/admin/dashboard-cards";
import { BarsChart } from "@/components/admin/dashboard-charts";
import { CHANNEL_GROUPS, fillPace, sourceOf, type ChannelGroup } from "@/lib/admin/ceo";
import { dayFmt, type CeoData, euro } from "./types";

const pct = (a: number, b: number) => (b > 0 ? Math.round(((a - b) / b) * 100) : null);

/** CGO: demand coming in, where it comes from, how much of it pays, and the seats still to sell. */
export function CgoView({ data }: { data: CeoData }) {
  const { now, bookings, deps, leads, requests } = data;
  const ago30 = new Date(now - 30 * 864e5).toISOString();
  const ago60 = new Date(now - 60 * 864e5).toISOString();
  const b30 = bookings.filter((b) => b.created_at >= ago30);
  const b60 = bookings.filter((b) => b.created_at >= ago60 && b.created_at < ago30);
  const paid30 = b30.filter((b) => b.status === "paid");
  const paid60 = b60.filter((b) => b.status === "paid");
  const conv = b30.length ? Math.round((paid30.length / b30.length) * 100) : null;
  const avg = paid30.length
    ? Math.round(paid30.reduce((n, b) => n + b.total_cents, 0) / paid30.length)
    : 0;

  // Abandoned: started, never paid, and the same email did not pay that departure later.
  const paidKey = new Set(
    bookings
      .filter((b) => b.status === "paid")
      .map((b) => `${b.email.toLowerCase()}|${b.departure_id}`),
  );
  const abandoned = b30.filter(
    (b) =>
      (b.status === "pending" || b.status === "cancelled") &&
      !paidKey.has(`${b.email.toLowerCase()}|${b.departure_id}`),
  );
  const abandonedEmails = new Set(abandoned.map((b) => b.email.toLowerCase()));

  // Repeat customers over 12 months.
  const paidByEmail = new Map<string, number>();
  for (const b of bookings.filter((x) => x.status === "paid"))
    paidByEmail.set(b.email.toLowerCase(), (paidByEmail.get(b.email.toLowerCase()) ?? 0) + 1);
  const repeat = [...paidByEmail.values()].filter((n) => n > 1).length;

  // Channels (30 days): grouped (ads, SEO, organic social...), each with its platforms.
  type Tally = { started: number; paid: number; cents: number };
  const add = (r: Tally, b: (typeof b30)[number]) => {
    r.started += 1;
    if (b.status === "paid") {
      r.paid += 1;
      r.cents += b.total_cents;
    }
  };
  const groups = new Map<ChannelGroup, Tally & { platforms: Map<string, Tally> }>();
  for (const b of b30) {
    const s = sourceOf(b.attribution);
    const g = groups.get(s.group) ?? { started: 0, paid: 0, cents: 0, platforms: new Map() };
    add(g, b);
    const p = g.platforms.get(s.platform) ?? { started: 0, paid: 0, cents: 0 };
    add(p, b);
    g.platforms.set(s.platform, p);
    groups.set(s.group, g);
  }
  const byMoney = <T extends Tally>(a: [string, T], b: [string, T]) =>
    b[1].cents - a[1].cents || b[1].started - a[1].started;
  const chList = (
    [...groups.entries()] as [ChannelGroup, Tally & { platforms: Map<string, Tally> }][]
  ).sort(byMoney);

  // Paid bookings per week, last 12 weeks.
  const weeks = Array.from({ length: 12 }, (_, i) => {
    const end = now - (11 - i) * 7 * 864e5;
    const start = end - 7 * 864e5;
    return {
      label: new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "short",
        timeZone: "Europe/Madrid",
      }).format(new Date(start)),
      value: bookings.filter((b) => {
        const t = new Date(b.created_at).getTime();
        return b.status === "paid" && t > start && t <= end;
      }).length,
    };
  });

  const nowIso = new Date(now).toISOString();
  const toFill = deps
    .filter((d) => d.starts_at >= nowIso && d.status === "open")
    .slice(0, 6)
    .map((d) => ({ d, ...fillPace(d, now) }));

  const leads30 = leads.filter((l) => l.created_at >= ago30);
  const req30 = requests.filter((r) => r.created_at >= ago30);

  return (
    <>
      <KpiStrip
        items={[
          {
            label: "Reservas iniciadas 30 días",
            value: b30.length,
            trend: pct(b30.length, b60.length),
          },
          {
            label: "Reservas pagadas 30 días",
            value: paid30.length,
            trend: pct(paid30.length, paid60.length),
          },
          {
            label: "Conversión",
            value: conv === null ? "–" : `${conv} %`,
            hint: "Pagadas ÷ iniciadas",
          },
          { label: "Ticket medio", value: euro(avg), hint: "Por reserva pagada" },
        ]}
      />

      <Card title="Objetivo: llenar las próximas salidas" className="mb-6">
        <div
          className="-mx-6 -mb-6 overflow-x-auto"
          tabIndex={0}
          role="region"
          aria-label="Llenado"
        >
          <table className="w-full min-w-[640px] border-collapse">
            <thead>
              <tr>
                <th className={pthCls}>Salida</th>
                <th className={pthCls}>Ocupación</th>
                <th className={pthCls}>Plazas libres</th>
                <th className={pthCls}>Días que quedan</th>
                <th className={pthCls}>Plazas a vender por día</th>
              </tr>
            </thead>
            <tbody>
              {toFill.map(({ d, free, days, perDay }) => (
                <tr key={d.id} className="[&:last-child>td]:border-b-0">
                  <td className={`${ptdCls} min-w-56`}>
                    <Link href={`/admin/salidas/${d.id}`} className="font-semibold hover:underline">
                      {d.tour.title}
                    </Link>
                    <span className="block text-xs text-sc-muted-foreground">
                      {dayFmt(d.starts_at)}
                    </span>
                  </td>
                  <td className={ptdCls}>
                    <MiniProgress
                      value={d.capacity ? Math.round((d.seats_taken / d.capacity) * 100) : 0}
                    />
                  </td>
                  <td className={`${ptdCls} tabular-nums`}>{free}</td>
                  <td className={`${ptdCls} tabular-nums`}>{days}</td>
                  <td className={`${ptdCls} font-semibold tabular-nums`}>
                    {perDay.toLocaleString("es-ES")}
                  </td>
                </tr>
              ))}
              {toFill.length === 0 && (
                <tr>
                  <td className={ptdCls} colSpan={5}>
                    No hay salidas abiertas a la venta.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="mb-6 grid gap-4 xl:grid-cols-[2fr_1fr]">
        <Card title="Reservas pagadas por semana (12 semanas)">
          <BarsChart data={weeks} label="Reservas pagadas por semana" />
        </Card>
        <Card title="Clientes que no terminaron (30 días)">
          <dl className="flex flex-col gap-3 text-sm">
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">Reservas sin pagar</dt>
              <dd className="font-semibold tabular-nums">{abandoned.length}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">Personas distintas</dt>
              <dd className="tabular-nums">{abandonedEmails.size}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">Dinero que se quedó por el camino</dt>
              <dd className="tabular-nums">
                {euro(abandoned.reduce((n, b) => n + b.total_cents, 0))}
              </dd>
            </div>
            <div className="flex justify-between gap-3 border-t border-sc-border pt-3">
              <dt className="text-sc-muted-foreground">Clientes que repiten (12 meses)</dt>
              <dd className="tabular-nums">
                {repeat} de {paidByEmail.size}
              </dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-sc-muted-foreground">
                Contactos y presupuestos de grupo (30 días)
              </dt>
              <dd className="tabular-nums">
                {leads30.length} · {req30.length}
              </dd>
            </div>
          </dl>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-[1fr_2fr]">
        <ShareCard
          title="Ingresos por origen (30 días)"
          rows={chList.map(([g, r]) => ({ label: CHANNEL_GROUPS[g], value: r.cents }))}
          unit={(n) => euro(n)}
          footerHref="/admin/integraciones"
          footerLabel="Ver integraciones"
          empty="Aún no hay ventas con origen en 30 días."
        />
        <Card title="Origen de las reservas (30 días)">
          <p className="mb-4 text-xs text-sc-muted-foreground">
            Anuncios = enlaces de anuncio (utm_medium=paid) o clic de Google Ads / TikTok Ads. El
            fbclid solo no cuenta como anuncio: Meta lo pone también en las publicaciones normales.
            Directo = sin origen (escribió la web, WhatsApp, o la app no dice de dónde viene).
          </p>
          <div
            className="-mx-6 -mb-6 overflow-x-auto"
            tabIndex={0}
            role="region"
            aria-label="Origen"
          >
            <table className="w-full min-w-[560px] border-collapse">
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
                {chList.map(([g, r]) => (
                  <Fragment key={g}>
                    <tr className="bg-sc-muted/40">
                      <td className={`${ptdCls} font-semibold`}>{CHANNEL_GROUPS[g]}</td>
                      <td className={`${ptdCls} font-semibold tabular-nums`}>{r.started}</td>
                      <td className={`${ptdCls} font-semibold tabular-nums`}>{r.paid}</td>
                      <td className={ptdCls}>
                        <MiniProgress
                          value={r.started ? Math.round((r.paid / r.started) * 100) : 0}
                        />
                      </td>
                      <td className={`${ptdCls} font-semibold tabular-nums`}>{euro(r.cents)}</td>
                    </tr>
                    {(g === "direct" ? [] : [...r.platforms.entries()].sort(byMoney)).map(
                      ([p, x]) => (
                        <tr key={p}>
                          <td className={`${ptdCls} pl-10 text-sc-muted-foreground`}>{p}</td>
                          <td className={`${ptdCls} tabular-nums`}>{x.started}</td>
                          <td className={`${ptdCls} tabular-nums`}>{x.paid}</td>
                          <td className={ptdCls}>
                            <MiniProgress
                              value={x.started ? Math.round((x.paid / x.started) * 100) : 0}
                            />
                          </td>
                          <td className={`${ptdCls} tabular-nums`}>{euro(x.cents)}</td>
                        </tr>
                      ),
                    )}
                  </Fragment>
                ))}
                {chList.length === 0 && (
                  <tr>
                    <td className={ptdCls} colSpan={5}>
                      Aún no hay reservas en 30 días.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </>
  );
}
