import { Card, ptdCls, pthCls } from "@/components/admin/dashboard-cards";

/** Every number on the CEO dashboards, what it means and where it comes from. */
const METRICS: { area: string; name: string; meaning: string; source: string }[] = [
  {
    area: "CFO",
    name: "Ingresos",
    meaning: "Total de las reservas pagadas, contado en el mes en que sale el viaje.",
    source: "bookings.total_cents (estado pagada)",
  },
  {
    area: "CFO",
    name: "Dinero cobrado",
    meaning: "Pagos aceptados menos reembolsos, contado el día en que se pagó.",
    source: "payments.amount_cents − refunded_cents",
  },
  {
    area: "CFO",
    name: "Cobrado de viajes futuros",
    meaning:
      "Dinero de clientes para salidas que aún no se han hecho. Si se cancela, hay que devolverlo.",
    source: "Reservas pagadas con salida futura",
  },
  {
    area: "CFO",
    name: "Comisiones",
    meaning: "Lo que se queda cada método de pago. Estimado con el % de la pestaña Costes.",
    source: "payments.provider × Costes",
  },
  {
    area: "CFO",
    name: "Costes de salida",
    meaning:
      "Autocar + guía + otros de cada salida que sale de verdad (con viajeros y no cancelada).",
    source: "Pestaña Costes",
  },
  {
    area: "CFO",
    name: "Beneficio estimado",
    meaning: "Ingresos − comisiones − costes de salida − costes fijos del mes.",
    source: "Calculado",
  },
  {
    area: "CFO",
    name: "Margen",
    meaning: "Beneficio ÷ ingresos. Sin costes escritos sale inflado.",
    source: "Calculado",
  },
  {
    area: "CFO",
    name: "Punto de equilibrio",
    meaning:
      "Viajeros que hacen falta para pagar el autocar, el guía y los otros costes de una salida.",
    source: "Coste de la salida ÷ precio neto por plaza",
  },
  {
    area: "CFO",
    name: "Caja prevista",
    meaning:
      "Saldo del banco − costes de las salidas de los próximos 90 días − 3 meses de fijos, sin contar ventas nuevas.",
    source: "Saldo escrito a mano + Costes",
  },
  {
    area: "CGO",
    name: "Reservas iniciadas",
    meaning: "Personas que rellenaron el formulario de reserva, paguen o no.",
    source: "bookings (todas)",
  },
  {
    area: "CGO",
    name: "Conversión",
    meaning: "Reservas pagadas ÷ reservas iniciadas.",
    source: "bookings.status",
  },
  {
    area: "CGO",
    name: "Ticket medio",
    meaning: "Importe medio de una reserva pagada.",
    source: "bookings.total_cents",
  },
  {
    area: "CGO",
    name: "Origen",
    meaning:
      "De dónde llegó la reserva: utm_source, clic de anuncio (Meta, Google, TikTok) o web de procedencia.",
    source: "bookings.attribution",
  },
  {
    area: "CGO",
    name: "Clientes que no terminaron",
    meaning: "Reservas sin pagar cuyo email no pagó luego esa misma salida.",
    source: "bookings pendientes o canceladas",
  },
  {
    area: "CGO",
    name: "Clientes que repiten",
    meaning: "Emails con 2 o más reservas pagadas en 12 meses.",
    source: "bookings.email",
  },
  {
    area: "CGO",
    name: "Plazas a vender por día",
    meaning:
      "Plazas libres ÷ días que quedan para la salida. El ritmo que hace falta para llenarla.",
    source: "tour_departures.capacity − seats_taken",
  },
  {
    area: "COO",
    name: "Ocupación",
    meaning: "Plazas vendidas ÷ plazas de la salida.",
    source: "tour_departures.seats_taken ÷ capacity",
  },
  {
    area: "COO",
    name: "Datos de pasajeros",
    meaning: "Reservas pagadas que ya rellenaron nombres y documentos de todos los viajeros.",
    source: "bookings.passengers_completed_at",
  },
  {
    area: "COO",
    name: "Check-in",
    meaning: "Viajeros cuyo billete se escaneó al subir al autocar.",
    source: "booking_travellers.checked_in_at",
  },
  {
    area: "CPO",
    name: "Salidas hechas",
    meaning: "Salidas pasadas con viajeros y no canceladas.",
    source: "tour_departures + bookings",
  },
  {
    area: "CPO",
    name: "Nota",
    meaning: "Media de las opiniones aprobadas de esa excursión.",
    source: "reviews.rating (aprobadas)",
  },
  {
    area: "CPO",
    name: "Margen por viajero",
    meaning: "Margen de todas las salidas de la excursión ÷ viajeros.",
    source: "Calculado",
  },
];

export function Dictionary() {
  return (
    <Card title="Diccionario de datos">
      <p className="mb-4 text-sm text-sc-muted-foreground">
        Qué significa cada número del tablero y de dónde sale. Cuando contrates a alguien para un
        área, esta es la lista con la que se le medirá.
      </p>
      <div
        className="-mx-6 -mb-6 overflow-x-auto"
        tabIndex={0}
        role="region"
        aria-label="Diccionario"
      >
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr>
              <th className={pthCls}>Área</th>
              <th className={pthCls}>Dato</th>
              <th className={pthCls}>Qué significa</th>
              <th className={pthCls}>De dónde sale</th>
            </tr>
          </thead>
          <tbody>
            {METRICS.map((m) => (
              <tr key={m.area + m.name} className="[&:last-child>td]:border-b-0">
                <td className={`${ptdCls} font-semibold`}>{m.area}</td>
                <td className={`${ptdCls} font-semibold whitespace-nowrap`}>{m.name}</td>
                <td className={`${ptdCls} text-sc-muted-foreground`}>{m.meaning}</td>
                <td className={`${ptdCls} font-mono text-xs`}>{m.source}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
