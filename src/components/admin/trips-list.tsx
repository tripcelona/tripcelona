import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SeatsPill } from "@/components/admin/seats-pill";
import { formatDateLong } from "@/lib/tours/format";

export type TripRow = {
  id: string;
  title: string;
  startsAt: string;
  capacity: number;
  taken: number;
};

function Rows({ rows }: { rows: TripRow[] }) {
  return (
    <ul className="divide-y divide-sc-border overflow-hidden rounded-2xl border border-sc-border bg-sc-card shadow-sm">
      {rows.map((t) => (
        <li key={t.id}>
          <Link
            href={`/admin/salidas/${t.id}`}
            className="flex items-center gap-3 px-4 py-4 hover:bg-primary_hover md:px-6"
          >
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-tertiary uppercase">
                Excursión
              </p>
              <p className="mt-0.5 font-semibold text-primary">{t.title}</p>
              <p className="mt-0.5 text-sm text-tertiary first-letter:uppercase">
                {formatDateLong(t.startsAt)}
              </p>
            </div>
            <SeatsPill taken={t.taken} capacity={t.capacity} />
            <ChevronRight aria-hidden className="size-5 shrink-0 text-fg-quaternary" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * Admin home, first block: Tripcelona's trips. Upcoming departures first,
 * nearest date on top; then the trips already done, most recent first.
 * Each row opens the passenger list of that departure.
 */
export function TripsList({ upcoming, past }: { upcoming: TripRow[]; past: TripRow[] }) {
  return (
    <section className="mb-8">
      <div className="mb-4 flex items-center gap-3">
        <span className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-sc-border bg-white p-1.5">
          <Image
            src="/brand/tripcelona-logo.png"
            alt=""
            width={600}
            height={483}
            className="h-auto w-full"
          />
        </span>
        <h2 className="text-xl font-semibold text-primary md:text-2xl">
          Excursiones de Tripcelona
        </h2>
      </div>
      {upcoming.length ? (
        <Rows rows={upcoming} />
      ) : (
        <p className="rounded-2xl border border-sc-border bg-sc-card px-4 py-5 text-sm text-tertiary">
          No hay salidas programadas.
        </p>
      )}
      {past.length > 0 && (
        <>
          <h3 className="mt-6 mb-3 text-sm font-semibold text-secondary">Excursiones realizadas</h3>
          <Rows rows={past} />
        </>
      )}
    </section>
  );
}
