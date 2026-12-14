import type { Metadata } from "next";
import Link from "next/link";
import { TicketRefLink } from "@/components/admin/ticket-links";
import { Download, Plus, Search } from "lucide-react";
import { BookingStatus, EmptyState, PageTitle } from "@/components/admin/ui";
import { ButtonLink } from "@/components/admin/button";
import {
  Card,
  InitialsAvatar,
  KpiStrip,
  LinkTabs,
  ptdCls,
  pthCls,
} from "@/components/admin/dashboard-cards";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { formatDateShort, formatPrice } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Reservas" };

const STATUSES = ["pending", "paid", "cancelled", "refunded"] as const;
type Status = (typeof STATUSES)[number];
const STATUS_LABEL: Record<Status, string> = {
  pending: "Pendientes",
  paid: "Pagadas",
  cancelled: "Canceladas",
  refunded: "Reembolsadas",
};
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function BookingsAdmin({ searchParams }: PageProps<"/admin/reservas">) {
  await requireStaff("owner");
  const params = await searchParams;
  const status = one(params.estado) as Status | "";
  const q = one(params.q).trim();

  const db = await createClient();
  let query = db
    .from("bookings")
    .select(
      "id, reference, customer_name, email, travellers, total_cents, status, created_at, tour_departures(starts_at, tours(title))",
    )
    .order("created_at", { ascending: false })
    .limit(100);
  if (STATUSES.includes(status as Status)) query = query.eq("status", status as Status);
  if (q) {
    const safe = q.replace(/[%,()]/g, "");
    query = query.or(
      `reference.ilike.%${safe}%,email.ilike.%${safe}%,customer_name.ilike.%${safe}%`,
    );
  }
  const { data: bookings } = await query;

  // Counts per status for the tabs, plus paid revenue for the KPI strip.
  const counts = await Promise.all(
    STATUSES.map((st) =>
      db.from("bookings").select("id", { count: "exact", head: true }).eq("status", st),
    ),
  ).then(
    (r) =>
      Object.fromEntries(STATUSES.map((st, i) => [st, r[i].count ?? 0])) as Record<Status, number>,
  );
  const all = STATUSES.reduce((n, st) => n + counts[st], 0);
  const ago30 = new Date(new Date().getTime() - 30 * 864e5).toISOString();
  const { data: paid30 } = await db
    .from("bookings")
    .select("total_cents, travellers")
    .eq("status", "paid")
    .gte("created_at", ago30);
  const revenue30 = (paid30 ?? []).reduce((n, b) => n + b.total_cents, 0);
  const travellers30 = (paid30 ?? []).reduce((n, b) => n + b.travellers, 0);
  const tabHref = (st: string) => {
    const sp = new URLSearchParams();
    if (st) sp.set("estado", st);
    if (q) sp.set("q", q);
    const qs = sp.toString();
    return `/admin/reservas${qs ? `?${qs}` : ""}`;
  };

  return (
    <>
      <PageTitle
        actions={
          <div className="flex gap-2">
            <ButtonLink
              href={`/admin/exportar/reservas${status ? `?estado=${status}` : ""}`}
              variant="secondary"
            >
              <Download aria-hidden />
              Descargar CSV
            </ButtonLink>
            <ButtonLink href="/admin/reservas/nueva">
              <Plus aria-hidden />
              Nueva reserva manual
            </ButtonLink>
          </div>
        }
        description="Todas las reservas de la web y las manuales. Busca por referencia, email o nombre."
      >
        Reservas
      </PageTitle>
      <KpiStrip
        items={[
          { label: "Reservas", value: all, hint: "Desde el principio" },
          { label: "Pagadas", value: counts.paid, hint: `${counts.pending} pendientes de pago` },
          {
            label: "Ingresos 30 días",
            value: formatPrice(revenue30),
            hint: `${paid30?.length ?? 0} reservas pagadas`,
          },
          { label: "Viajeros 30 días", value: travellers30, hint: "En reservas pagadas" },
        ]}
      />
      <Card>
        <div className="-mt-5">
          <LinkTabs
            label="Estado"
            tabs={[
              { href: tabHref(""), label: "Todas", count: all, active: !status },
              ...STATUSES.map((st) => ({
                href: tabHref(st),
                label: STATUS_LABEL[st],
                count: counts[st],
                active: status === st,
              })),
            ]}
          />
        </div>
        <form
          role="search"
          className="flex flex-col gap-3 pt-4 sm:flex-row sm:items-center sm:justify-between"
        >
          {status && <input type="hidden" name="estado" value={status} />}
          <div className="relative w-full sm:max-w-sm">
            <Search
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-quaternary"
            />
            <input
              type="search"
              name="q"
              defaultValue={q}
              aria-label="Buscar"
              placeholder="Referencia, email o nombre"
              className="h-9.5 w-full rounded-lg bg-tertiary py-2 pr-3 pl-9 text-sm text-primary outline-none placeholder:text-quaternary focus:bg-primary focus:ring-2 focus:ring-brand"
            />
          </div>
          <p className="text-sm text-tertiary">
            <span className="font-semibold text-primary">{bookings?.length ?? 0}</span>{" "}
            {bookings?.length === 100 ? "reservas (las 100 más recientes)" : "reservas"}
          </p>
        </form>
        {bookings?.length ? (
          <div
            className="-mx-5 -mb-5 mt-4 overflow-x-auto"
            tabIndex={0}
            role="region"
            aria-label="Reservas"
          >
            <table className="w-full min-w-[860px] border-collapse">
              <thead>
                <tr>
                  <th className={pthCls}>Cliente</th>
                  <th className={pthCls}>Referencia</th>
                  <th className={pthCls}>Excursión</th>
                  <th className={pthCls}>Salida</th>
                  <th className={pthCls}>Pax</th>
                  <th className={pthCls}>Total</th>
                  <th className={pthCls}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-primary_hover [&:last-child>td]:border-b-0">
                    <td className={ptdCls}>
                      <Link
                        href={`/admin/reservas/${b.id}`}
                        className="group flex items-center gap-3"
                      >
                        <InitialsAvatar name={b.customer_name} />
                        <span className="min-w-0">
                          <span className="block font-semibold whitespace-nowrap text-primary group-hover:text-brand-secondary">
                            {b.customer_name}
                          </span>
                          <span className="block truncate text-tertiary">{b.email}</span>
                        </span>
                      </Link>
                    </td>
                    <td className={`${ptdCls} whitespace-nowrap`}>
                      <TicketRefLink id={b.id} reference={b.reference} />
                    </td>
                    <td className={ptdCls}>
                      <span className="inline-block max-w-56 truncate rounded-md bg-tertiary px-2 py-1 text-xs text-secondary">
                        {b.tour_departures.tours.title}
                      </span>
                    </td>
                    <td className={`${ptdCls} whitespace-nowrap`}>
                      {formatDateShort(b.tour_departures.starts_at)}
                    </td>
                    <td className={`${ptdCls} tabular-nums`}>{b.travellers}</td>
                    <td className={`${ptdCls} whitespace-nowrap tabular-nums`}>
                      {formatPrice(b.total_cents)}
                    </td>
                    <td className={ptdCls}>
                      <BookingStatus status={b.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState illustration="tickets" title="No hay reservas con estos filtros">
            Prueba con otro estado o borra la búsqueda.
          </EmptyState>
        )}
      </Card>
    </>
  );
}
