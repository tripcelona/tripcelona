import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/admin/print-button";
import { ButtonLink } from "@/components/admin/button";
import { Download, FileText } from "lucide-react";
import { CountBadge, EmptyState, PageTitle, Panel } from "@/components/admin/ui";
import { SeatsPill } from "@/components/admin/seats-pill";
import { loadSeatRows } from "@/lib/admin/departure-passengers";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { CopyButton } from "@/components/admin/copy-button";
import { WhatsappTicketLink } from "@/components/admin/ticket-links";
import { driverUrl } from "@/lib/tickets/driver";
import { formatDateLong, formatDateShort } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Lista de pasajeros" };

/** Who is on a departure: every paid passenger, numbered in payment order, printable. */
export default async function PassengerList({ params }: PageProps<"/admin/salidas/[id]">) {
  await requireStaff("reservas");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const db = await createClient();
  const { data: departure } = await db
    .from("tour_departures")
    .select("id, starts_at, capacity, seats_taken, status, tour_id, tours(title)")
    .eq("id", id)
    .maybeSingle();
  if (!departure) notFound();
  const [seats, { data: pendingRows }] = await Promise.all([
    loadSeatRows(db, id),
    db.from("bookings").select("travellers").eq("departure_id", id).eq("status", "pending"),
  ]);
  const pending = pendingRows ?? [];
  const pax = seats.length;
  const boarded = seats.filter((s) => s.boarded).length;
  const driver = driverUrl(id);

  return (
    <>
      <PageTitle
        crumbs={[
          { label: "Excursiones", href: "/admin/excursiones" },
          { label: departure.tours.title, href: `/admin/excursiones/${departure.tour_id}` },
        ]}
        description={
          <span className="flex flex-wrap items-center gap-2">
            <span className="inline-block first-letter:uppercase">
              {formatDateLong(departure.starts_at)}
            </span>
            <SeatsPill
              taken={departure.seats_taken}
              capacity={departure.capacity}
              className="flex-row items-center gap-2"
            />
          </span>
        }
        actions={
          <div className="flex gap-2 print:hidden">
            <PrintButton />
            <ButtonLink href={`/admin/exportar/pasajeros/${id}`} variant="secondary">
              Descargar CSV
            </ButtonLink>
          </div>
        }
      >
        {departure.tours.title}
      </PageTitle>
      <Panel
        title="Pasajeros"
        badge={<CountBadge>{seats.length}</CountBadge>}
        description="En el orden en que pagaron: el primero que pagó arriba, los nuevos se añaden al final."
      >
        {seats.length ? (
          <div data-table className="-mx-4 md:-mx-6">
            <ol className="divide-y divide-sc-border">
              {seats.map((s) => (
                <li
                  key={`${s.bookingId}-${s.seat}`}
                  className="flex items-center gap-3 px-4 py-3 md:px-6"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-sm font-semibold text-secondary tabular-nums">
                    {s.n}
                  </span>
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/admin/reservas/${s.bookingId}`}
                      className={`block truncate font-semibold hover:text-brand-secondary hover:underline print:no-underline ${s.placeholder ? "text-tertiary" : "text-primary"}`}
                    >
                      {s.name}
                    </Link>
                    <p className="flex flex-wrap gap-x-3 text-sm text-tertiary">
                      {s.phone && (
                        <span className="whitespace-nowrap">
                          <span className="print:hidden">
                            <WhatsappTicketLink
                              phone={s.phone}
                              booking={{
                                id: s.bookingId,
                                reference: s.reference,
                                customerName: s.customer,
                                title: departure.tours.title,
                                startsAt: departure.starts_at,
                              }}
                            />
                          </span>
                          <span className="hidden print:inline">{s.phone}</span>
                        </span>
                      )}
                      {s.email && (
                        <a
                          href={`mailto:${s.email}`}
                          title="Escribir un email"
                          className="min-w-0 truncate hover:text-brand-secondary hover:underline"
                        >
                          {s.email}
                        </a>
                      )}
                      {s.boarded && <span className="text-success-primary">✓ embarcado</span>}
                    </p>
                  </div>
                  <a
                    href={`/admin/exportar/ticket/${s.bookingId}?asiento=${s.seat}`}
                    target="_blank"
                    rel="noopener"
                    title={`Ticket de ${s.name} (${s.reference})`}
                    className="flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold text-brand-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover print:hidden"
                  >
                    <FileText aria-hidden className="size-4" />
                    PDF
                  </a>
                </li>
              ))}
            </ol>
          </div>
        ) : (
          <EmptyState illustration="tickets" title="Todavía no hay reservas pagadas">
            Cuando alguien pague esta salida aparecerá aquí.
          </EmptyState>
        )}
      </Panel>
      <a
        href={`/admin/exportar/pasajeros/${id}/pdf`}
        className="mb-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-4 text-base font-semibold text-white shadow-sm hover:bg-blue-700 print:hidden"
      >
        <Download aria-hidden className="size-5" />
        Lista completa del viaje (PDF)
      </a>
      <Panel
        title="Embarque"
        description="Envía este enlace al conductor: abre la cámara del móvil, escanea el QR de cada ticket y marca a los pasajeros a bordo. No necesita cuenta."
      >
        <div className="px-4 pb-5 md:px-5">
          <dl className="grid grid-cols-3 gap-3 text-center sm:max-w-md">
            <div className="rounded-xl bg-secondary p-3">
              <dt className="text-xs text-tertiary">Tickets vendidos</dt>
              <dd className="text-2xl font-semibold">{pax}</dd>
            </div>
            <div className="rounded-xl bg-secondary p-3">
              <dt className="text-xs text-tertiary">A bordo</dt>
              <dd className="text-2xl font-semibold text-success-primary">{boarded}</dd>
            </div>
            <div className="rounded-xl bg-secondary p-3">
              <dt className="text-xs text-tertiary">Faltan</dt>
              <dd className="text-2xl font-semibold">{pax - boarded}</dd>
            </div>
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-2 print:hidden">
            <code className="max-w-full truncate rounded-lg bg-secondary px-3 py-2 text-xs">
              {driver}
            </code>
            <CopyButton value={driver} label="Copiar enlace" />
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`Enlace de embarque ${departure.tours.title} (${formatDateShort(departure.starts_at)}): ${driver}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-lg px-3 py-2 text-sm font-semibold text-secondary ring-1 ring-primary ring-inset hover:bg-primary_hover"
            >
              Enviar por WhatsApp
            </a>
            <a
              href={driver}
              target="_blank"
              rel="noopener"
              className="rounded-lg bg-brand-solid px-3 py-2 text-sm font-semibold text-white hover:bg-brand-solid_hover"
            >
              Abrir escáner
            </a>
          </div>
        </div>
      </Panel>
      {pending.length > 0 && (
        <p className="mt-4 text-sm text-tertiary print:hidden">
          Hay {pending.length} {pending.length === 1 ? "reserva pendiente" : "reservas pendientes"}{" "}
          de pago ({pending.reduce((n, b) => n + b.travellers, 0)} personas) que no se incluyen.
        </p>
      )}
    </>
  );
}
