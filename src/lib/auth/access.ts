/**
 * Who sees which admin page. The owner sees everything. Every other team
 * member has a list of "areas" (one per sidebar page) that the owner ticks in
 * Ajustes > Equipo, usually by picking a ready-made job (Marketing, Atención
 * al cliente...). Pages check it on the server and the database checks it
 * again for customer data (public.has_admin_access).
 *
 * Shared by server and client code: keep it free of server-only imports.
 */

export const AREAS = [
  { key: "excursiones", label: "Excursiones", hint: "Textos, fotos, itinerario y FAQ" },
  { key: "salidas", label: "Fechas, plazas y precios", hint: "Crear, cambiar o cancelar salidas" },
  { key: "reservas", label: "Reservas y pasajeros", hint: "Datos de clientes, billetes, check-in" },
  { key: "solicitudes", label: "Solicitudes y mensajes", hint: "Grupos y formulario de contacto" },
  { key: "analitica", label: "Analítica", hint: "Ventas, origen y conversión" },
  { key: "integraciones", label: "Integraciones", hint: "Píxeles, Google, TikTok, UTM" },
  { key: "landings", label: "Landings", hint: "Páginas de anuncios" },
  { key: "inicio", label: "Página de inicio", hint: "Textos de la portada" },
  { key: "navegacion", label: "Menú y pie", hint: "Enlaces del menú y del pie" },
  { key: "blog", label: "Blog", hint: "Artículos" },
  { key: "paginas", label: "Páginas", hint: "Sobre nosotros, legales..." },
  { key: "faqs", label: "Preguntas frecuentes", hint: "FAQ general" },
  { key: "opiniones", label: "Opiniones", hint: "Reseñas de clientes" },
  { key: "medios", label: "Medios", hint: "Fotos y vídeos" },
  { key: "traducciones", label: "Traducciones", hint: "Inglés, francés, catalán, italiano" },
  { key: "actividad", label: "Actividad", hint: "Quién cambió qué" },
  { key: "redirecciones", label: "Redirecciones", hint: "Enlaces antiguos" },
  { key: "avisos", label: "Avisos", hint: "Reglas de alertas por email" },
] as const;

export type Area = (typeof AREAS)[number]["key"];

/** Pages nobody but an owner opens: money, keys and who has access. */
export const OWNER_ONLY_PAGES = ["ceo", "pagos", "equipo", "ajustes"] as const;

const AREA_KEYS = new Set<string>(AREAS.map((a) => a.key));
export const isArea = (v: string): v is Area => AREA_KEYS.has(v);

const CONTENT: Area[] = [
  "excursiones",
  "inicio",
  "navegacion",
  "blog",
  "paginas",
  "faqs",
  "opiniones",
  "medios",
  "traducciones",
];

/** Ready-made jobs. Picking one ticks its areas; "personalizado" keeps the ticks as they are. */
export const TEAM_ROLES = [
  {
    key: "marketing",
    label: "Marketing / anuncios",
    description: "Píxeles, landings, analítica de ventas y textos que venden.",
    areas: [
      "analitica",
      "integraciones",
      "landings",
      "inicio",
      "blog",
      "opiniones",
      "medios",
      "traducciones",
    ],
  },
  {
    key: "atencion",
    label: "Atención al cliente",
    description: "Reservas, pasajeros, billetes y mensajes de clientes.",
    areas: ["excursiones", "reservas", "solicitudes"],
  },
  {
    key: "operaciones",
    label: "Operaciones / salidas",
    description: "Fechas, plazas, precios, listas de pasajeros y avisos.",
    areas: ["excursiones", "salidas", "reservas", "solicitudes", "avisos"],
  },
  {
    key: "contenido",
    label: "Contenido / redactor",
    description: "Textos de excursiones, blog, páginas, fotos y traducciones.",
    areas: CONTENT,
  },
  {
    key: "personalizado",
    label: "Personalizado",
    description: "Tú eliges cada pestaña.",
    areas: [],
  },
] as const satisfies readonly {
  key: string;
  label: string;
  description: string;
  areas: readonly Area[];
}[];

export type TeamRoleKey = (typeof TEAM_ROLES)[number]["key"];

/** Before tabs existed an editor could open the content pages + marketing. */
export const LEGACY_EDITOR_AREAS: Area[] = [...CONTENT, "integraciones", "landings"];

export type AccessHolder = { role: "owner" | "editor"; access: readonly Area[] };

/** Clean the stored list: unknown keys dropped, null = what editors had before. */
export function normaliseAccess(stored: readonly string[] | null | undefined): Area[] {
  if (stored == null) return [...LEGACY_EDITOR_AREAS];
  return [...new Set(stored.filter(isArea))];
}

export function canAccess(staff: AccessHolder, area: Area): boolean {
  return staff.role === "owner" || staff.access.includes(area);
}

export function teamRoleLabel(role: "owner" | "editor", title: string | null | undefined): string {
  if (role === "owner") return "Propietario";
  return TEAM_ROLES.find((r) => r.key === title)?.label ?? "Editor";
}

/**
 * Which area guards an admin path ("/admin/reservas/123" -> "reservas").
 * "owner" for owner-only pages, null for pages every member opens (Panel, Mi cuenta).
 */
export function areaForPath(path: string): Area | "owner" | null {
  const seg = path.replace(/^\/admin\/?/, "").split(/[/?#]/)[0] ?? "";
  if (!seg || seg === "cuenta" || seg === "componentes") return null;
  if ((OWNER_ONLY_PAGES as readonly string[]).includes(seg)) return "owner";
  // Ticket pages and a departure's passenger list are customer data.
  if (seg === "billetes" || seg === "salidas") return "reservas";
  if (seg === "vista-previa") return null;
  return isArea(seg) ? seg : "owner";
}
