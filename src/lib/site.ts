/**
 * Site-wide shell content. Labels, links and contact data are copied from the
 * live tripcelona.com header/footer (read 2026-11-10). From Sprint 8 (FR-86)
 * contact data moves to the `settings` table so the owner can edit it.
 */

/**
 * Public contact number: WhatsApp messages only, no calls. Change it here only: links, emails,
 * ticket PDFs and the fallback for Admin > Ajustes all derive from it.
 * The production value also lives in the `settings` table (phone/whatsapp).
 */
const PHONE = "+34 672 43 50 80";
const PHONE_DIGITS = PHONE.replace(/[^\d]/g, "");

export const site = {
  name: "Tripcelona",
  tagline: "Excursiones en grupo por Cataluña",
  phoneDisplay: PHONE,
  // WhatsApp only (owner rule 2026-12-05): the number never opens a call.
  phoneHref: `https://wa.me/${PHONE_DIGITS}`,
  whatsappHref: `https://wa.me/${PHONE_DIGITS}`,
  // TODO(PO): branded contact email. The live site shows a personal Gmail,
  // which PRD §5.5 says must be replaced, so no email is published here.
  email: null as string | null,
  // Owner 2026-12-21: trips leave from the bus stop next to Plaça de Catalunya.
  meetingPoint: "Parada al lado de Plaça de Catalunya, Barcelona, metro L1/L3 Catalunya",
  meetingPointMapHref: "https://www.google.com/maps/search/?api=1&query=41.38700,2.17010",
} as const;

export type NavItem = { label: string; href: string; children?: NavItem[] };

export const primaryNav: NavItem[] = [
  { label: "Inicio", href: "/" },
  {
    label: "Ofertas de viajes",
    href: "/ofertas-de-viajes",
    children: [{ label: "Agenda de eventos", href: "/eventos" }],
  },
  { label: "Sobre nosotros", href: "/sobre-nosotros" },
  { label: "Blog", href: "/blog" },
  { label: "FAQ", href: "/preguntas-frecuentes" },
  { label: "Contáctanos", href: "/contactanos" },
];

/** Hero search destinations: live-site labels, mapped to catalog area filters. */
export const destinations = [
  { label: "Andorra la Vella en Navidad", area: "andorra" },
  { label: "Baños termales de Llo y Puigcerdà", area: "cerdanya" },
  { label: "Les Angles: nieve, animales y tobogán", area: "capcir" },
  { label: "La Molina", area: "la-molina" },
] as const;

/** Labels of destinations no longer offered, still used to caption their credited photos. */
export const retiredDestinations = [
  { label: "Fageda d'en Jordà y Castellfollit", area: "la-garrotxa" },
  { label: "Queralbs y Vall de Núria", area: "ripolles" },
  { label: "Aigüestortes y Sant Maurici", area: "pallars" },
  { label: "Rupit y Tavertet", area: "osona" },
  { label: "Alquézar y las Pasarelas del Vero", area: "huesca" },
] as const;

export const footerColumns: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Destinos",
    links: [
      { label: "Andorra", href: "/excursiones/andorra-la-vella-mercado-de-navidad" },
      { label: "Baños de Llo y Puigcerdà", href: "/excursiones/banos-termales-llo-puigcerda" },
      { label: "Les Angles", href: "/excursiones/les-angles-nieve-animales-tobogan" },
      { label: "La Molina", href: "/excursiones/la-molina-nieve-pirineo" },
    ],
  },
  {
    title: "Reservas",
    links: [
      { label: "Todas las excursiones", href: "/ofertas-de-viajes" },
      { label: "Mi reserva", href: "/reservar" },
    ],
  },
  {
    title: "Tripcelona",
    links: [
      { label: "Inicio", href: "/" },
      { label: "Sobre nosotros", href: "/sobre-nosotros" },
      { label: "Blog", href: "/blog" },
    ],
  },
  {
    title: "Ayuda",
    links: [
      { label: "Preguntas frecuentes", href: "/preguntas-frecuentes" },
      { label: "Contáctanos", href: "/contactanos" },
      { label: "Cancelación y devoluciones", href: "/politica-de-devoluciones" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Política de privacidad", href: "/politica-de-privacidad" },
      { label: "Condiciones de contratación", href: "/condiciones-de-contratacion" },
      { label: "Política de cookies", href: "/politica-de-cookies" },
      { label: "Aviso legal", href: "/aviso-legal" },
    ],
  },
];
