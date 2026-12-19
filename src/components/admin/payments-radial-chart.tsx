"use client";

/**
 * Payment operations by hour of day as stacked dot columns around a 24-hour
 * clock (radial dot-bar chart). The previous period is ghosted behind as
 * outlined dots. Hover or focus an hour for its breakdown; hover or click the
 * legend to isolate one status.
 */
import { useMemo, useState, type KeyboardEvent } from "react";
import { useAdminLang } from "@/components/admin/admin-language";
import { cn } from "@/lib/cn";

import { PAY_SERIES, type HourBin, type PayStatus } from "@/lib/admin/payment-series";

const SIZE = 400;
const C = SIZE / 2;
const R_IN = 92;
const R_OUT = 170;
const STEP = 8;
const DOT = 3;
const SLOTS = Math.floor((R_OUT - R_IN) / STEP) + 1;
const ARC = 360 / 24;

const polar = (deg: number, r: number) => {
  const a = (deg * Math.PI) / 180;
  return { x: C + r * Math.sin(a), y: C - r * Math.cos(a) };
};
const wedge = (i: number, r0: number, r1: number) => {
  const a0 = i * ARC + 0.6;
  const a1 = (i + 1) * ARC - 0.6;
  const p0 = polar(a0, r0);
  const p1 = polar(a0, r1);
  const p2 = polar(a1, r1);
  const p3 = polar(a1, r0);
  return `M${p0.x},${p0.y} L${p1.x},${p1.y} A${r1},${r1} 0 0 1 ${p2.x},${p2.y} L${p3.x},${p3.y} A${r0},${r0} 0 0 0 ${p0.x},${p0.y} Z`;
};
const hh = (i: number) => `${String(i).padStart(2, "0")}:00`;

export function PaymentsRadialChart({
  bins,
  nowHour,
  compareLabel,
}: {
  /** 24 hourly bins, Madrid time. */
  bins: HourBin[];
  /** Today view: the current hour; later hours show the previous day instead. */
  nowHour: number | null;
  /** "ayer" or "periodo anterior". */
  compareLabel: { es: string; en: string };
}) {
  const { lang } = useAdminLang();
  const en = lang === "en";
  const [hover, setHover] = useState<number | null>(null);
  const [focusSeries, setFocusSeries] = useState<PayStatus | null>(null);
  const [pinned, setPinned] = useState<PayStatus | null>(null);
  const isolated = focusSeries ?? pinned;
  const keys = isolated ? [isolated] : PAY_SERIES.map((s) => s.key);

  const binTotal = (b: HourBin, k = keys) => k.reduce((n, key) => n + b[key], 0);
  const maxStack = Math.max(
    1,
    ...bins.map((b) =>
      Math.max(
        binTotal(
          b,
          PAY_SERIES.map((s) => s.key),
        ),
        b.prev,
      ),
    ),
  );
  const unit = Math.max(1, Math.ceil(maxStack / SLOTS));
  const dots = (n: number) => Math.ceil(n / unit);

  const totals = useMemo(() => {
    const t = { succeeded: 0, failed: 0, refunded: 0, pending: 0, prev: 0 };
    bins.forEach((b, i) => {
      if (nowHour !== null && i > nowHour) return;
      t.succeeded += b.succeeded;
      t.failed += b.failed;
      t.refunded += b.refunded;
      t.pending += b.pending;
      t.prev += b.prev;
    });
    return t;
  }, [bins, nowHour]);

  /** The hour with the most failed payments, called out in red. */
  const failPeak = bins.reduce(
    (best, b, i) => (b.failed > (best === -1 ? 0 : bins[best].failed) ? i : best),
    -1,
  );

  const future = hover !== null && nowHour !== null && hover > nowHour;
  const label = (s: (typeof PAY_SERIES)[number]) => (en ? s.en : s.es);
  const isoLabel = isolated ? label(PAY_SERIES.find((s) => s.key === isolated)!) : null;
  let value: number;
  let caption: string;
  let delta: number | null;
  if (hover === null) {
    value = keys.reduce((n, k) => n + totals[k], 0);
    caption = isoLabel
      ? en
        ? `${isoLabel.toLowerCase()} in the period`
        : `${isoLabel.toLowerCase()} en el periodo`
      : nowHour !== null
        ? en
          ? "payments today"
          : "pagos hoy"
        : en
          ? "payments in the period"
          : "pagos en el periodo";
    delta = isolated ? null : value - totals.prev;
  } else if (future) {
    value = bins[hover].prev;
    caption = en
      ? `payments at ${hh(hover)} ${compareLabel.en}`
      : `pagos a las ${hh(hover)} ${compareLabel.es}`;
    delta = null;
  } else {
    value = binTotal(bins[hover]);
    caption = isoLabel
      ? `${isoLabel.toLowerCase()} · ${hh(hover)}–${hh((hover + 1) % 24)}`
      : en
        ? `payments ${hh(hover)}–${hh((hover + 1) % 24)}`
        : `pagos ${hh(hover)}–${hh((hover + 1) % 24)}`;
    delta = isolated ? null : value - bins[hover].prev;
  }
  const deltaText =
    delta === null ? "" : delta === 0 ? "±0" : `${delta < 0 ? "−" : "+"}${Math.abs(delta)}`;
  const deltaColor =
    delta === null || delta === 0
      ? "var(--color-text-tertiary)"
      : delta > 0
        ? "#079455"
        : "#d92d20";

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setHover((h) => (h === null ? 0 : (h + 1) % 24));
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setHover((h) => (h === null ? 23 : (h + 23) % 24));
    } else if (e.key === "Escape") setHover(null);
  };

  const summary = PAY_SERIES.map((s) => `${totals[s.key]} ${label(s).toLowerCase()}`).join(", ");

  return (
    <div className="flex flex-col items-center gap-4" data-no-translate>
      <div className="relative w-full max-w-[30rem] [container-type:inline-size]">
        <svg
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          className="block h-auto w-full touch-none outline-none select-none focus-visible:ring-2 focus-visible:ring-brand rounded-full"
          role="img"
          aria-label={
            en
              ? `Payments by hour of day: ${summary}. Use the arrow keys to read each hour.`
              : `Pagos por hora del día: ${summary}. Usa las flechas para leer cada hora.`
          }
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
          onPointerLeave={() => setHover(null)}
        >
          {/* rings */}
          <circle cx={C} cy={C} r={R_IN - 8} fill="none" stroke="var(--color-border-secondary)" />
          <circle
            cx={C}
            cy={C}
            r={R_OUT + 8}
            fill="none"
            stroke="var(--color-border-secondary)"
            strokeDasharray="2 4"
          />
          {/* hour ticks + labels */}
          {Array.from({ length: 24 }, (_, i) => {
            const a = i * ARC;
            const t0 = polar(a, R_IN - 8);
            const t1 = polar(a, R_IN - (i % 6 === 0 ? 15 : 12));
            const lp = polar(a, R_OUT + 22);
            return (
              <g key={i}>
                <line
                  x1={t0.x}
                  y1={t0.y}
                  x2={t1.x}
                  y2={t1.y}
                  stroke="var(--color-border-primary)"
                  strokeWidth={i % 6 === 0 ? 1.5 : 1}
                />
                {i % 3 === 0 && (
                  <text
                    x={lp.x}
                    y={lp.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={cn(
                      "fill-(--color-text-quaternary) text-[11px] tabular-nums",
                      hover === i && "fill-(--color-text-primary) font-semibold",
                    )}
                  >
                    {String(i).padStart(2, "0")}
                  </text>
                )}
              </g>
            );
          })}
          {/* now marker (today view) */}
          {nowHour !== null && (
            <path
              d={wedge(nowHour, R_IN - 6, R_OUT + 6)}
              fill="var(--color-bg-brand-primary)"
              opacity={0.6}
            />
          )}
          {/* scrubber */}
          {hover !== null && (
            <path d={wedge(hover, R_IN - 6, R_OUT + 6)} fill="var(--color-bg-secondary)" />
          )}
          {bins.map((b, i) => {
            const mid = i * ARC + ARC / 2;
            const isFuture = nowHour !== null && i > nowHour;
            const ghost = dots(b.prev);
            const marks: {
              color: string;
              r: number;
              slot: number;
              series: PayStatus;
              ramp: number;
            }[] = [];
            if (!isFuture) {
              let slot = 0;
              for (const s of PAY_SERIES) {
                const n = dots(b[s.key]);
                for (let k = 0; k < n && slot < SLOTS; k++, slot++) {
                  marks.push({
                    color: s.color,
                    r: s.emphasize ? DOT + 0.7 : DOT,
                    slot,
                    series: s.key,
                    ramp: n > 1 ? 0.55 + (0.45 * k) / (n - 1) : 1,
                  });
                }
              }
            }
            return (
              <g key={i}>
                {Array.from({ length: Math.min(ghost, SLOTS) }, (_, k) => {
                  const p = polar(mid, R_IN + k * STEP);
                  return (
                    <circle
                      key={`g${k}`}
                      cx={p.x}
                      cy={p.y}
                      r={DOT - 0.4}
                      fill="none"
                      stroke="var(--color-border-primary)"
                      strokeWidth={1}
                      opacity={isFuture ? 0.9 : 0.55}
                    />
                  );
                })}
                {marks.map((m) => {
                  const p = polar(mid, R_IN + m.slot * STEP);
                  const dim = isolated !== null && isolated !== m.series;
                  return (
                    <circle
                      key={`d${m.slot}`}
                      cx={p.x}
                      cy={p.y}
                      r={m.r}
                      fill={m.color}
                      opacity={dim ? 0.12 : m.ramp}
                      className="motion-safe:animate-[radial-dot-in_420ms_ease-out_both]"
                      style={{ animationDelay: `${i * 18 + m.slot * 22}ms` }}
                    />
                  );
                })}
                {/* hit area */}
                <path
                  d={wedge(i, R_IN - 10, R_OUT + 12)}
                  fill="transparent"
                  onPointerEnter={() => setHover(i)}
                  onPointerDown={() => setHover(i)}
                />
              </g>
            );
          })}
          {/* failure peak annotation */}
          {failPeak >= 0 &&
            bins[failPeak].failed > 0 &&
            (nowHour === null || failPeak <= nowHour) &&
            (() => {
              const mid = failPeak * ARC + ARC / 2;
              const top = Math.min(
                dots(
                  binTotal(
                    bins[failPeak],
                    PAY_SERIES.map((s) => s.key),
                  ),
                ),
                SLOTS,
              );
              const top0 = R_IN + (top - 1) * STEP;
              const a = polar(mid, top0 + 6);
              const b = polar(mid, top0 + 13);
              const t = polar(mid, top0 + 24);
              return (
                <g pointerEvents="none">
                  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#f04438" strokeWidth={1.2} />
                  <text
                    x={t.x}
                    y={t.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    stroke="var(--color-bg-primary)"
                    strokeWidth={4}
                    paintOrder="stroke"
                    className="fill-[#d92d20] text-[11px] font-semibold tabular-nums"
                  >
                    {hh(failPeak)}
                  </text>
                </g>
              );
            })()}
          <defs>
            <style>{"@keyframes radial-dot-in{from{opacity:0}}"}</style>
          </defs>
        </svg>
        {/* centre */}
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
          aria-live="polite"
        >
          <span className="text-[clamp(1.25rem,10cqw,2.5rem)] leading-none font-bold tracking-tight text-primary tabular-nums">
            {value}
          </span>
          <span className="mt-[1.5cqw] max-w-[34cqw] text-[clamp(0.625rem,3.3cqw,0.875rem)] leading-tight text-tertiary">
            {caption}
          </span>
          <span
            className="mt-[1cqw] max-w-[36cqw] text-[clamp(0.5625rem,2.8cqw,0.8125rem)] leading-tight text-tertiary tabular-nums"
            style={{ visibility: delta === null ? "hidden" : "visible" }}
          >
            <span className="font-semibold" style={{ color: deltaColor }}>
              {deltaText}
            </span>{" "}
            vs {en ? compareLabel.en : compareLabel.es}
          </span>
          {hover !== null && !future && !isolated && (
            <span className="mt-[1.5cqw] flex gap-[2cqw] text-[clamp(0.5625rem,3cqw,0.75rem)] tabular-nums">
              {PAY_SERIES.map((s) => (
                <span key={s.key} className="inline-flex items-center gap-1 text-secondary">
                  <span className="size-2 rounded-full" style={{ background: s.color }} />
                  {bins[hover][s.key]}
                </span>
              ))}
            </span>
          )}
        </div>
      </div>
      {/* legend */}
      <ul className="flex flex-wrap justify-center gap-2">
        {PAY_SERIES.map((s) => {
          const active = isolated === s.key;
          return (
            <li key={s.key}>
              <button
                type="button"
                aria-pressed={pinned === s.key}
                onPointerEnter={() => setFocusSeries(s.key)}
                onPointerLeave={() => setFocusSeries(null)}
                onFocus={() => setFocusSeries(s.key)}
                onBlur={() => setFocusSeries(null)}
                onClick={() => setPinned((p) => (p === s.key ? null : s.key))}
                className={cn(
                  "inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm transition-colors",
                  active
                    ? "border-primary bg-secondary text-primary"
                    : "border-secondary text-secondary hover:bg-secondary",
                  isolated && !active && "opacity-50",
                )}
              >
                <span className="size-2.5 rounded-full" style={{ background: s.color }} />
                {label(s)}
                <span className="font-semibold text-primary tabular-nums">{totals[s.key]}</span>
              </button>
            </li>
          );
        })}
        <li className="inline-flex items-center gap-2 px-2 text-sm text-tertiary">
          <span className="size-2.5 rounded-full border border-primary" />
          {en ? compareLabel.en : compareLabel.es}
        </li>
      </ul>
      {unit > 1 && (
        <p className="text-xs text-tertiary">
          {en ? `Each dot = ${unit} payments` : `Cada punto = ${unit} pagos`}
        </p>
      )}
    </div>
  );
}
