/**
 * Admin building blocks on the shadcn-solid components (MIT, © hngngn,
 * https://github.com/hngngn/shadcn-solid; React ports in
 * src/components/shadcn): Breadcrumb, Card, Badge, Table and Progress.
 * Server-rendered, same API as before so every admin page keeps working.
 */
import { ArrowUpRight, HomeLine } from "@untitledui/icons";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { isValidElement, type ComponentProps, type ReactNode } from "react";
import { Badge } from "@/components/shadcn/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Progress,
} from "@/components/shadcn/misc";
import { tableCellClass, tableHeadClass } from "@/components/shadcn/table";
import { cn } from "@/lib/cn";
export { EmptyState } from "./empty-state";

export type Crumb = { href?: string; label: string };

/** Breadcrumbs: home icon, chevrons, current page last (not a link). */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <Breadcrumb className="mb-4">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/admin" className="flex">
            <HomeLine aria-hidden className="size-4" />
            <span className="sr-only">Panel</span>
          </BreadcrumbLink>
        </BreadcrumbItem>
        {items.map((c, i) => {
          const last = i === items.length - 1;
          return [
            <BreadcrumbSeparator key={`s-${i}`} />,
            <BreadcrumbItem key={`${c.label}-${i}`}>
              {c.href && !last ? (
                <BreadcrumbLink href={c.href}>{c.label}</BreadcrumbLink>
              ) : (
                <BreadcrumbPage>{c.label}</BreadcrumbPage>
              )}
            </BreadcrumbItem>,
          ];
        })}
      </BreadcrumbList>
    </Breadcrumb>
  );
}

/**
 * Page header: breadcrumbs, title, supporting text and actions over a
 * divider (Untitled UI "page header" / section header pattern).
 */
/**
 * The readable text of a title, for its breadcrumb. String(children) turned
 * titles with a link inside ("Reserva <ref link>") into "[object Object]".
 */
function plainText(node: ReactNode): string {
  if (node == null || typeof node === "boolean") return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(plainText).join("").replace(/\s+/g, " ").trim();
  if (isValidElement<{ children?: ReactNode; reference?: string; label?: string }>(node)) {
    const { children, reference, label } = node.props;
    return children != null ? plainText(children) : (reference ?? label ?? "");
  }
  return "";
}

export function PageTitle({
  children,
  actions,
  description,
  back,
  crumbs,
}: {
  children: ReactNode;
  actions?: ReactNode;
  description?: ReactNode;
  back?: { href: string; label: string };
  crumbs?: Crumb[];
}) {
  const trail = crumbs ?? (back ? [back, { label: plainText(children) }] : undefined);
  return (
    <header className="mb-8">
      {trail && <Breadcrumbs items={trail} />}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-sc-foreground">{children}</h1>
          {description && (
            <div className="mt-1 text-sm text-sc-muted-foreground">{description}</div>
          )}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
      </div>
    </header>
  );
}

/** Section header inside a page: title + supporting text + actions. */
export function SectionHeader({
  title,
  description,
  actions,
  badge,
  className,
}: {
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
  badge?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 border-b border-sc-border pb-4 md:flex-row md:items-start md:justify-between",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-lg font-semibold tracking-tight text-sc-foreground">
          {title}
          {badge}
        </h2>
        {description && <p className="mt-1 text-sm text-sc-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

/** Section footer: supporting text left, actions right, over a divider. */
export function SectionFooter({
  children,
  actions,
}: {
  children?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 border-t border-sc-border pt-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="text-sm text-sc-muted-foreground">{children}</div>
      {actions && <div className="flex flex-wrap items-center gap-3">{actions}</div>}
    </div>
  );
}

/**
 * Card (Untitled UI "table card" / content card): header with title, badge,
 * supporting text and actions; body; optional footer. Tables inside run
 * edge to edge.
 */
export function Panel({
  title,
  description,
  actions,
  badge,
  footer,
  children,
  className,
  id,
}: {
  title?: string;
  description?: ReactNode;
  actions?: ReactNode;
  badge?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  const hasHeader = Boolean(title || actions);
  return (
    <section
      id={id}
      className={cn(
        "mb-6 flex flex-col overflow-hidden rounded-xl border border-sc-border bg-sc-card text-sc-card-foreground shadow-sm",
        className,
      )}
    >
      {hasHeader && (
        <div className="flex flex-col gap-3 border-b border-sc-border px-4 py-4 md:flex-row md:items-center md:justify-between md:px-6">
          <div className="min-w-0">
            {title && (
              <h2 className="flex items-center gap-2 leading-none font-semibold">
                {title}
                {badge}
              </h2>
            )}
            {description && (
              <p className="mt-1.5 text-sm text-sc-muted-foreground">{description}</p>
            )}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="px-4 py-5 md:px-6 [&>div[data-table]:first-child]:-mt-5 [&>div[data-table]:last-child]:-mb-5">
        {children}
      </div>
      {footer && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sc-border px-4 py-3 text-sm text-sc-muted-foreground md:px-6">
          {footer}
        </div>
      )}
    </section>
  );
}

/** Count badge for card headers ("12 reservas"). */
export function CountBadge({ children }: { children: ReactNode }) {
  return (
    <Badge variant="secondary" className="rounded-full">
      {children}
    </Badge>
  );
}

/** Table inside a card (Untitled UI table styles): edge to edge, scrolls on phones. */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div
      data-table
      // Focusable so the table can be scrolled sideways with the keyboard (axe).
      tabIndex={0}
      role="region"
      aria-label={props["aria-label"] ?? "Tabla"}
      className="-mx-4 overflow-x-auto outline-none focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 md:-mx-6"
    >
      <table
        className={cn(
          "w-full min-w-[560px] caption-bottom border-collapse text-left text-sm [&_tbody_tr]:transition-colors [&_tbody_tr:hover]:bg-sc-muted/50 [&_tbody_tr:last-child>td]:border-b-0",
          className,
        )}
        {...props}
      />
    </div>
  );
}

export const th = cn(
  tableHeadClass,
  "border-b border-sc-border px-4 text-sc-muted-foreground md:px-6",
);
export const td = cn(
  tableCellClass,
  "border-b border-sc-border px-4 py-3 whitespace-normal md:px-6",
);

/** Footer line under a list: "12 reservas". */
export function ResultCount({ count, one, many }: { count: number; one: string; many: string }) {
  return (
    <p role="status" className="text-sm text-sc-muted-foreground">
      <span className="font-medium text-sc-foreground">{count}</span> {count === 1 ? one : many}
    </p>
  );
}

/** Untitled UI metric card: featured icon, label, big number, optional trend and link. */
export function StatCard({
  icon: Icon,
  label,
  value,
  hint,
  href,
  trend,
}: {
  icon: LucideIcon;
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  href?: string;
  trend?: { value: string; up: boolean };
}) {
  const body = (
    <>
      <div className="flex items-start gap-2.5 sm:items-center sm:gap-3">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-sc-border text-sc-muted-foreground sm:size-8">
          <Icon aria-hidden className="size-4" />
        </span>
        <span className="text-xs leading-5 text-sc-muted-foreground sm:text-sm">{label}</span>
        {href && (
          <ArrowUpRight
            aria-hidden
            className="ml-auto hidden size-4 shrink-0 text-sc-muted-foreground transition-colors group-hover:text-sc-foreground sm:block"
          />
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2 sm:mt-5">
        <span className="text-2xl font-semibold tracking-tight text-sc-foreground tabular-nums @[250px]/card:text-3xl sm:text-3xl">
          {value}
        </span>
        {trend && (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-md border border-sc-border px-2 py-0.5 text-xs font-medium",
              trend.up ? "text-sc-success" : "text-sc-destructive",
            )}
          >
            {trend.up ? "↑" : "↓"} {trend.value}
          </span>
        )}
      </div>
      {hint && <p className="mt-1 text-xs text-sc-muted-foreground sm:mt-2 sm:text-sm">{hint}</p>}
    </>
  );
  const cls =
    "group @container/card flex flex-col rounded-xl border border-sc-border bg-sc-card p-4 text-sc-card-foreground shadow-sm sm:p-6";
  return href ? (
    <Link
      href={href}
      className={cn(
        cls,
        "transition-[background-color,box-shadow] outline-none hover:bg-sc-accent/50 focus-visible:ring-[3px] focus-visible:ring-sc-ring/50",
      )}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function StatGrid({ children }: { children: ReactNode }) {
  return <div className="mb-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">{children}</div>;
}

type Tone = "neutral" | "brand" | "accent" | "success" | "danger";
const DOT = {
  neutral: "bg-sc-muted-foreground",
  brand: "bg-sc-info",
  accent: "bg-sc-warning",
  success: "bg-sc-success",
  danger: "bg-sc-destructive",
} as const;

/** shadcn-solid outline Badge with a status dot. */
export function StatusBadge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <Badge variant="outline" className="gap-1.5 text-sc-foreground">
      <span aria-hidden className={cn("size-1.5 rounded-full", DOT[tone])} />
      {children}
    </Badge>
  );
}

const BOOKING_TONES = {
  pending: "accent",
  paid: "success",
  cancelled: "neutral",
  refunded: "danger",
} as const;
const BOOKING_LABELS = {
  pending: "Pendiente",
  paid: "Pagada",
  cancelled: "Cancelada",
  refunded: "Reembolsada",
};
export function BookingStatus({ status }: { status: keyof typeof BOOKING_TONES }) {
  return <StatusBadge tone={BOOKING_TONES[status]}>{BOOKING_LABELS[status]}</StatusBadge>;
}

const DEP_TONES = { open: "success", sold_out: "accent", cancelled: "danger" } as const;
const DEP_LABELS = { open: "Abierta", sold_out: "Completa", cancelled: "Cancelada" };
export function DepartureStatus({ status }: { status: keyof typeof DEP_TONES }) {
  return <StatusBadge tone={DEP_TONES[status]}>{DEP_LABELS[status]}</StatusBadge>;
}

const TOUR_TONES = { draft: "neutral", published: "success", archived: "danger" } as const;
export const TOUR_LABELS = { draft: "Borrador", published: "Publicada", archived: "Archivada" };
export function TourStatus({ status }: { status: keyof typeof TOUR_TONES }) {
  return <StatusBadge tone={TOUR_TONES[status]}>{TOUR_LABELS[status]}</StatusBadge>;
}

const REQ_TONES = { new: "accent", quoted: "brand", won: "success", lost: "neutral" } as const;
export const REQUEST_LABELS = {
  new: "Nueva",
  quoted: "Presupuestada",
  won: "Ganada",
  lost: "Perdida",
};
export function RequestStatus({ status }: { status: keyof typeof REQ_TONES }) {
  return <StatusBadge tone={REQ_TONES[status]}>{REQUEST_LABELS[status]}</StatusBadge>;
}

/** Untitled UI progress bar (label + percentage). */
export function ProgressBar({ value, label }: { value: number; label?: string }) {
  const pct = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div className="flex items-center gap-3">
      <Progress value={pct} label={label ?? "Ocupación"} className="min-w-16" />
      <span className="shrink-0 text-sm font-medium text-sc-foreground tabular-nums">{pct}%</span>
    </div>
  );
}

/**
 * Vertical progress steps (recreated after Untitled UI "progress steps"):
 * numbered circles joined by a line, title and short help per step. Here
 * each step links to its section of a single-page form.
 */
export function ProgressSteps({
  steps,
}: {
  steps: { id: string; title: string; description: string }[];
}) {
  return (
    <ol className="flex flex-col">
      {steps.map((s, i) => (
        <li key={s.id} className="relative flex gap-3 pb-6 last:pb-0">
          {i < steps.length - 1 && (
            <span aria-hidden className="absolute top-9 bottom-1 left-4 w-px bg-sc-border" />
          )}
          <a
            href={`#${s.id}`}
            className="flex size-8 shrink-0 items-center justify-center rounded-full bg-sc-primary text-sm font-medium text-sc-primary-foreground"
          >
            {i + 1}
          </a>
          <div className="pt-1">
            <p className="text-sm font-medium text-sc-foreground">{s.title}</p>
            <p className="text-sm text-sc-muted-foreground">{s.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
