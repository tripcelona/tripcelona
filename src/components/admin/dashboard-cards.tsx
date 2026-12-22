/**
 * Panel cards laid out after the Preline "Admin Dashboard" template
 * (https://preline.co/templates/dashboards/admin-dashboard/): white cards
 * with a thin border, a big headline number, colour-coded lists and a
 * table card with search, actions and a results footer. Our own code and
 * data; only the visual pattern follows the template.
 */
import { badgeVariants } from "@/components/shadcn/badge";
import { LinkTabsList } from "@/components/shadcn/tabs";
import { inputClass } from "@/components/shadcn/form";
import { ArrowRight, Search, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { formatPrice } from "@/lib/tours/format";

/** Palette cycled over list items and the stacked bar (brand first). */
/** shadcn-solid chart ramp (Tailwind blue) + a neutral for "other". */
export const SHARE_COLORS = ["#2563eb", "#93c5fd", "#1e40af", "#60a5fa", "#1d4ed8", "#a3a3a3"];

export function Card({
  title,
  actions,
  footer,
  children,
  className,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-sc-border bg-sc-card text-sc-card-foreground shadow-sm",
        className,
      )}
    >
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 px-6 pt-6">
          {title && <h2 className="leading-none font-semibold">{title}</h2>}
          {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="flex flex-1 flex-col p-6">{children}</div>
      {footer && <div className="border-t border-sc-border">{footer}</div>}
    </section>
  );
}

const pill = badgeVariants({ variant: "outline" });

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn(pill, className)}>{children}</span>;
}

export function Trend({ value }: { value: number | null }) {
  if (value === null) return <span className="text-sm text-sc-muted-foreground">–</span>;
  const up = value >= 0;
  const Icon = up ? TrendingUp : TrendingDown;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 text-sm whitespace-nowrap",
        up ? "text-sc-success" : "text-sc-destructive",
      )}
    >
      <Icon aria-hidden className="size-4" />
      {Math.abs(value)} %
    </span>
  );
}

/** "Browsers" card: one big percentage, a sentence and three mini tiles. */
export function OccupancyCard({
  pct,
  taken,
  total,
  published,
  next,
}: {
  pct: number | null;
  taken: number;
  total: number;
  published: number;
  next: { id: string; title: string; date: string; pct: number }[];
}) {
  const tone = pct === null ? null : pct >= 70 ? "Muy buena" : pct >= 40 ? "Buena" : "Baja";
  return (
    <Card
      title="Ocupación"
      actions={tone && <Pill>{tone}</Pill>}
      footer={
        <Link
          href="/admin/excursiones"
          className="flex items-center justify-center gap-1 px-5 py-3 text-sm font-medium text-brand-secondary hover:underline"
        >
          Ver excursiones
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      }
    >
      <p className="text-5xl leading-none font-semibold tracking-tight text-brand-secondary tabular-nums md:text-6xl">
        {pct === null ? "–" : `${pct} %`}
      </p>
      <p className="mt-4 text-sm text-tertiary">
        {total
          ? `${taken} de ${total} plazas vendidas en las salidas de los próximos 30 días.`
          : "No hay salidas en los próximos 30 días."}{" "}
        {`${published} ${published === 1 ? "excursión publicada" : "excursiones publicadas"}.`}
      </p>
      {next.length > 0 && (
        <ul className="mt-5 grid grid-cols-3 gap-3">
          {next.map((d) => (
            <li key={d.id}>
              <Link
                href={`/admin/salidas/${d.id}`}
                className="flex h-full flex-col rounded-lg bg-tertiary p-3 transition-colors hover:bg-quaternary"
              >
                <span className="text-xs text-tertiary">{d.date}</span>
                <span className="mt-1 line-clamp-2 text-sm text-secondary">{d.title}</span>
                <span className="mt-auto pt-1 text-lg font-semibold text-primary tabular-nums">
                  {d.pct} %
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** "Referral traffic" card: stacked bar + colour list. */
export function ShareCard({
  title,
  rows,
  unit,
  footerHref,
  footerLabel,
  empty,
}: {
  title: string;
  rows: { label: string; value: number; href?: string }[];
  unit: (n: number) => string;
  footerHref: string;
  footerLabel: string;
  empty: string;
}) {
  const total = rows.reduce((a, r) => a + r.value, 0);
  return (
    <Card
      title={title}
      footer={
        <Link
          href={footerHref}
          className="flex items-center justify-center gap-1 px-5 py-3 text-sm font-medium text-brand-secondary hover:underline"
        >
          {footerLabel}
          <ArrowRight aria-hidden className="size-4" />
        </Link>
      }
    >
      {rows.length && total ? (
        <>
          <div className="flex h-2.5 w-full gap-1 overflow-hidden" aria-hidden>
            {rows.map((r, i) => (
              <span
                key={r.label}
                className="h-full rounded-full first:rounded-l-full"
                style={{
                  width: `${(r.value / total) * 100}%`,
                  backgroundColor: SHARE_COLORS[i % SHARE_COLORS.length],
                }}
              />
            ))}
          </div>
          <ul className="mt-5 flex flex-col gap-3.5">
            {rows.map((r, i) => (
              <li key={r.label} className="flex items-center justify-between gap-3 text-sm">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span
                    aria-hidden
                    className="size-2.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: SHARE_COLORS[i % SHARE_COLORS.length] }}
                  />
                  {r.href ? (
                    <Link href={r.href} className="truncate text-secondary hover:underline">
                      {r.label}
                    </Link>
                  ) : (
                    <span className="truncate text-secondary">{r.label}</span>
                  )}
                </span>
                <span className="shrink-0 text-tertiary tabular-nums">{unit(r.value)}</span>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <p className="text-sm text-tertiary">{empty}</p>
      )}
    </Card>
  );
}

/** "Total sales" card: big amount, three lines with trend, small chart under it. */
export function SalesCard({
  cents,
  rows,
  chart,
}: {
  cents: number;
  rows: { label: string; value: string; trend?: number | null; color: string; href?: string }[];
  chart: ReactNode;
}) {
  return (
    <Card title="Ventas" actions={<Pill>Últimos 30 días</Pill>}>
      <p className="text-4xl leading-none font-semibold tracking-tight text-primary tabular-nums">
        {formatPrice(cents)}
      </p>
      <ul className="mt-5 flex flex-col gap-2.5">
        {rows.map((r) => (
          <li key={r.label} className="flex items-center gap-2.5 text-sm">
            <span
              aria-hidden
              className="size-2.5 shrink-0 rounded-sm"
              style={{ backgroundColor: r.color }}
            />
            {r.href ? (
              <Link
                href={r.href}
                className="min-w-0 flex-1 truncate text-secondary hover:underline"
              >
                {r.label}
              </Link>
            ) : (
              <span className="min-w-0 flex-1 truncate text-secondary">{r.label}</span>
            )}
            <span className="font-medium text-primary tabular-nums">{r.value}</span>
            {r.trend !== undefined && (
              <span className="w-16 text-right">
                <Trend value={r.trend} />
              </span>
            )}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-4">{chart}</div>
    </Card>
  );
}

/** Search field that sends to the bookings list (GET ?q=). */
export function TableSearch({ action, placeholder }: { action: string; placeholder: string }) {
  return (
    <form action={action} role="search" className="relative w-full sm:max-w-sm">
      <Search
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-quaternary"
      />
      <input
        type="search"
        name="q"
        aria-label={placeholder}
        placeholder={placeholder}
        className={cn(inputClass, "pl-9")}
      />
    </form>
  );
}

export const pthCls =
  "h-10 border-b border-sc-border px-5 text-left align-middle text-sm font-medium whitespace-nowrap text-sc-muted-foreground";
export const ptdCls = "border-b border-sc-border px-5 py-3 align-middle text-sm";

/** CRM-style KPI strip: one card split into equal cells. */
export function KpiStrip({
  items,
}: {
  items: { label: string; value: ReactNode; hint?: ReactNode; trend?: number | null }[];
}) {
  return (
    <div className="mb-6 grid grid-cols-2 overflow-hidden rounded-xl border border-sc-border bg-sc-card shadow-sm lg:grid-cols-4">
      {items.map((k, i) => (
        <div
          key={k.label}
          className={cn(
            "flex flex-col gap-1 p-4 md:p-6",
            i % 2 === 1 && "border-l border-sc-border",
            i >= 2 && "border-t border-sc-border lg:border-t-0",
            i === 2 && "lg:border-l",
          )}
        >
          <p className="text-sm text-sc-muted-foreground">{k.label}</p>
          <p className="flex flex-wrap items-center gap-2 text-2xl font-semibold tracking-tight tabular-nums">
            {k.value}
            {k.trend !== undefined && <Trend value={k.trend} />}
          </p>
          {k.hint && <p className="text-sm text-sc-muted-foreground">{k.hint}</p>}
        </div>
      ))}
    </div>
  );
}

/** Link tabs with a count (shadcn-solid tabs look). */
export function LinkTabs({
  label,
  tabs,
}: {
  label: string;
  tabs: { href: string; label: string; count?: number; active: boolean }[];
}) {
  return <LinkTabsList label={label} tabs={tabs} className="py-1" />;
}

/** Initials in a coloured circle (customers have no photo). */
/** Dark enough for white initials (WCAG AA 4.5:1). */
const AVATAR_COLORS = ["#171717", "#1e40af", "#404040", "#1d4ed8", "#262626", "#2563eb", "#525252"];

export function InitialsAvatar({ name }: { name: string }) {
  const parts = name
    .trim()
    .split(/\s+/)
    .map((p) => p.replace(/^[^\p{L}\p{N}]+/u, ""))
    .filter(Boolean);
  const ini = ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
  const hue = [...name].reduce((n, c) => n + c.charCodeAt(0), 0) % AVATAR_COLORS.length;
  return (
    <span
      aria-hidden
      className="flex size-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white"
      style={{ backgroundColor: AVATAR_COLORS[hue] }}
    >
      {ini}
    </span>
  );
}

/** Thin progress bar with its number (CRM "Progress" column). */
export function MiniProgress({ value }: { value: number }) {
  const v = Math.max(0, Math.min(100, value));
  return (
    <span className="flex items-center gap-2">
      <span className="w-10 text-sm text-secondary tabular-nums">{v} %</span>
      <span className="h-2 w-20 overflow-hidden rounded-full bg-sc-primary/20" aria-hidden>
        <span className="block h-full rounded-full bg-sc-primary" style={{ width: `${v}%` }} />
      </span>
    </span>
  );
}
