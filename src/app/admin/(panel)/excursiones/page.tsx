import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/admin/button";
import { Flash } from "@/components/admin/flash";
import { Plus } from "lucide-react";
import { EmptyState, PageTitle, TourStatus } from "@/components/admin/ui";
import {
  Card,
  KpiStrip,
  LinkTabs,
  MiniProgress,
  ptdCls,
  pthCls,
} from "@/components/admin/dashboard-cards";
import { mediaUrl } from "@/lib/tours/media";
import { createTour } from "@/lib/admin/tour-actions";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { formatDateShort, formatPrice } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Excursiones" };

const STATUSES = ["published", "draft", "archived"] as const;
type Status = (typeof STATUSES)[number];
const TAB_LABEL: Record<Status, string> = {
  published: "Publicadas",
  draft: "Borradores",
  archived: "Archivadas",
};

export default async function ToursAdmin({ searchParams }: PageProps<"/admin/excursiones">) {
  await requireStaff("excursiones");
  const { error, estado } = await searchParams;
  const tab = STATUSES.includes(estado as Status) ? (estado as Status) : null;
  const db = await createClient();
  const now = new Date().toISOString();
  const in30 = new Date(new Date().getTime() + 30 * 864e5).toISOString();
  const { data: rows } = await db
    .from("tours")
    .select(
      "id, title, area, status, price_from_cents, tour_departures(starts_at, status, capacity, seats_taken), tour_images(sort_order, media(bucket, path, source_url))",
    )
    .order("title");
  const all = rows ?? [];
  const tours = tab ? all.filter((t) => t.status === tab) : all;
  const count = (st: Status) => all.filter((t) => t.status === st).length;
  const upcoming = all.flatMap((t) =>
    t.tour_departures.filter((d) => d.starts_at > now && d.status !== "cancelled"),
  );
  const soon = upcoming.filter((d) => d.starts_at <= in30);
  const seats = soon.reduce(
    (a, d) => ({ taken: a.taken + d.seats_taken, total: a.total + d.capacity }),
    { taken: 0, total: 0 },
  );
  const noDates = all.filter(
    (t) =>
      t.status === "published" &&
      !t.tour_departures.some((d) => d.starts_at > now && d.status !== "cancelled"),
  ).length;

  return (
    <>
      <PageTitle
        description="Fichas, fechas y plazas de cada excursión."
        actions={
          <form action={createTour}>
            <Button type="submit">
              <Plus aria-hidden />
              Nueva excursión
            </Button>
          </form>
        }
      >
        Excursiones
      </PageTitle>
      <Flash error={error} />
      <KpiStrip
        items={[
          { label: "Publicadas", value: count("published"), hint: `${count("draft")} borradores` },
          { label: "Próximas salidas", value: upcoming.length, hint: `${soon.length} en 30 días` },
          {
            label: "Ocupación 30 días",
            value: seats.total ? `${Math.round((seats.taken / seats.total) * 100)} %` : "–",
            hint: `${seats.taken} de ${seats.total} plazas`,
          },
          {
            label: "Sin fechas",
            value: noDates,
            hint: noDates ? "Publicadas sin próxima salida" : "Todas tienen fechas",
          },
        ]}
      />
      <Card>
        <div className="-mt-5">
          <LinkTabs
            label="Estado"
            tabs={[
              { href: "/admin/excursiones", label: "Todas", count: all.length, active: !tab },
              ...STATUSES.map((st) => ({
                href: `/admin/excursiones?estado=${st}`,
                label: TAB_LABEL[st],
                count: count(st),
                active: tab === st,
              })),
            ]}
          />
        </div>
        {tours.length ? (
          <div
            className="-mx-5 -mb-5 overflow-x-auto"
            tabIndex={0}
            role="region"
            aria-label="Excursiones"
          >
            <table className="w-full min-w-[820px] border-collapse">
              <thead>
                <tr>
                  <th className={pthCls}>Excursión</th>
                  <th className={pthCls}>Desde</th>
                  <th className={pthCls}>Próxima salida</th>
                  <th className={pthCls}>Ocupación</th>
                  <th className={pthCls}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {tours.map((t) => {
                  const next = t.tour_departures
                    .filter((d) => d.starts_at > now && d.status !== "cancelled")
                    .sort((a, b) => a.starts_at.localeCompare(b.starts_at))[0];
                  const cover = [...t.tour_images].sort((a, b) => a.sort_order - b.sort_order)[0];
                  const src = cover ? mediaUrl(cover.media) : null;
                  return (
                    <tr key={t.id} className="hover:bg-primary_hover [&:last-child>td]:border-b-0">
                      <td className={ptdCls}>
                        <Link
                          href={`/admin/excursiones/${t.id}`}
                          className="group flex items-center gap-3"
                        >
                          <span className="relative size-12 shrink-0 overflow-hidden rounded-lg bg-tertiary">
                            {src && (
                              // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                              <img
                                src={src}
                                alt=""
                                loading="lazy"
                                className="size-full object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-semibold text-primary group-hover:text-brand-secondary">
                              {t.title}
                            </span>
                            <span className="block text-tertiary">{t.area ?? "—"}</span>
                          </span>
                        </Link>
                      </td>
                      <td className={`${ptdCls} whitespace-nowrap tabular-nums`}>
                        {t.price_from_cents ? formatPrice(t.price_from_cents) : "—"}
                      </td>
                      <td className={`${ptdCls} whitespace-nowrap`}>
                        {next ? (
                          formatDateShort(next.starts_at)
                        ) : (
                          <span className="text-error-primary">Sin fechas</span>
                        )}
                      </td>
                      <td className={ptdCls}>
                        {next ? (
                          <MiniProgress
                            value={
                              next.capacity
                                ? Math.round((next.seats_taken / next.capacity) * 100)
                                : 0
                            }
                          />
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className={ptdCls}>
                        <TourStatus status={t.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState illustration="route" title="No hay excursiones aquí">
            Crea una con «Nueva excursión» o mira otra pestaña.
          </EmptyState>
        )}
      </Card>
    </>
  );
}
