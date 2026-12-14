/** Lucide icons behind the reason icon names the owner picks in the admin. */
import {
  Bus,
  CalendarCheck,
  Camera,
  Clock,
  CreditCard,
  Heart,
  MapPin,
  Mountain,
  ShieldCheck,
  Snowflake,
  Star,
  Sun,
  Ticket,
  UserCheck,
  Users,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import { DEFAULT_REASON_ICONS, type ReasonIconKey } from "@/lib/site-content-shared";

export const REASON_ICONS: Record<ReasonIconKey, { Icon: LucideIcon; label: string }> = {
  bus: { Icon: Bus, label: "Autocar" },
  guide: { Icon: UserCheck, label: "Guía" },
  pin: { Icon: MapPin, label: "Lugar" },
  calendar: { Icon: CalendarCheck, label: "Fecha" },
  card: { Icon: CreditCard, label: "Pago" },
  users: { Icon: Users, label: "Grupo" },
  shield: { Icon: ShieldCheck, label: "Seguridad" },
  clock: { Icon: Clock, label: "Horario" },
  mountain: { Icon: Mountain, label: "Montaña" },
  snow: { Icon: Snowflake, label: "Nieve" },
  sun: { Icon: Sun, label: "Sol" },
  camera: { Icon: Camera, label: "Fotos" },
  ticket: { Icon: Ticket, label: "Entrada" },
  star: { Icon: Star, label: "Estrella" },
  heart: { Icon: Heart, label: "Favorito" },
  food: { Icon: UtensilsCrossed, label: "Comida" },
};

/** The icon a reason shows: the one picked, else the launch order. */
export const reasonIconKey = (icon: ReasonIconKey | undefined, i: number): ReasonIconKey =>
  icon ?? DEFAULT_REASON_ICONS[i % DEFAULT_REASON_ICONS.length];
