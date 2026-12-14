"use client";

/**
 * Dashboard charts after the Untitled UI line and bar chart examples
 * (MIT, © 2025 Untitled UI; tooltip/legend from the vendored charts-base),
 * drawn with Recharts in the Tripcelona brand scale.
 */
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartLegendContent,
  ChartTooltipContent,
} from "@/components/uui/application/charts/charts-base";

const eur = (cents: number) =>
  new Intl.NumberFormat("es-ES", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(cents / 100);
const day = (iso: string) =>
  new Date(iso).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    timeZone: "Europe/Madrid",
  });

export function SalesChart({
  data,
}: {
  data: { date: string; cents: number; bookings: number }[];
}) {
  return (
    <div
      className="h-64 w-full"
      role="img"
      aria-label="Ventas pagadas por día en los últimos 30 días"
    >
      <ResponsiveContainer>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          className="text-tertiary [&_.recharts-text]:text-xs"
        >
          <defs>
            <linearGradient id="sales-gradient" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor="currentColor"
                className="text-utility-brand-600"
                stopOpacity="0.5"
              />
              <stop
                offset="95%"
                stopColor="currentColor"
                className="text-utility-brand-600"
                stopOpacity="0"
              />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            stroke="currentColor"
            className="text-utility-neutral-100"
          />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tickFormatter={day}
            minTickGap={24}
            fill="currentColor"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={56}
            // With no sales yet every tick read "0 €": keep at least 0–100 €.
            domain={[0, (max: number) => Math.max(max, 10_000)]}
            allowDecimals={false}
            tickFormatter={(v) => eur(Number(v))}
            fill="currentColor"
          />
          <Tooltip
            content={<ChartTooltipContent />}
            formatter={(v) => eur(Number(v))}
            labelFormatter={(v) => day(String(v))}
            cursor={{ className: "stroke-utility-brand-600 stroke-2" }}
          />
          <Area
            isAnimationActive={false}
            dataKey="cents"
            name="Ventas"
            type="monotone"
            stroke="currentColor"
            className="text-utility-brand-600"
            strokeWidth={2}
            fill="url(#sales-gradient)"
            activeDot={{ className: "fill-bg-primary stroke-utility-brand-600 stroke-2" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function OccupancyChart({
  data,
}: {
  data: { label: string; taken: number; free: number }[];
}) {
  return (
    <div
      className="h-64 w-full"
      role="img"
      aria-label="Plazas vendidas y libres en las próximas salidas"
    >
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          className="text-tertiary [&_.recharts-text]:text-xs"
        >
          <CartesianGrid
            vertical={false}
            stroke="currentColor"
            className="text-utility-neutral-100"
          />
          <Legend
            align="right"
            verticalAlign="top"
            content={<ChartLegendContent className="pb-3" />}
          />
          <XAxis dataKey="label" axisLine={false} tickLine={false} fill="currentColor" />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={32}
            allowDecimals={false}
            fill="currentColor"
          />
          <Tooltip
            content={<ChartTooltipContent />}
            cursor={{ className: "fill-utility-neutral-50" }}
          />
          <Bar
            isAnimationActive={false}
            dataKey="taken"
            name="Vendidas"
            stackId="a"
            fill="currentColor"
            className="text-utility-brand-600"
            maxBarSize={28}
          />
          <Bar
            isAnimationActive={false}
            dataKey="free"
            name="Libres"
            stackId="a"
            fill="currentColor"
            className="text-utility-brand-200"
            radius={[6, 6, 0, 0]}
            maxBarSize={28}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

/**
 * Revenue chart in the Preline admin-dashboard layout: this period against
 * the previous one, two filled areas with a legend on top.
 */
export function RevenueCompareChart({
  data,
}: {
  data: { date: string; now: number; prev: number }[];
}) {
  return (
    <div
      className="h-72 w-full"
      role="img"
      aria-label="Ventas cada tres días: últimos 30 días comparados con los 30 anteriores"
    >
      <ResponsiveContainer>
        <AreaChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          className="text-tertiary [&_.recharts-text]:text-xs"
        >
          <defs>
            <linearGradient id="rev-now" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#003882" stopOpacity="0.28" />
              <stop offset="95%" stopColor="#003882" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="rev-prev" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#009fe3" stopOpacity="0.22" />
              <stop offset="95%" stopColor="#009fe3" stopOpacity="0.02" />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke="currentColor"
            className="text-utility-neutral-200"
          />
          <Legend
            align="right"
            verticalAlign="top"
            content={<ChartLegendContent className="pb-3" />}
          />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tickFormatter={day}
            minTickGap={24}
            fill="currentColor"
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={56}
            domain={[0, (max: number) => Math.max(max, 10_000)]}
            allowDecimals={false}
            tickFormatter={(v) => eur(Number(v))}
            fill="currentColor"
          />
          <Tooltip
            content={<ChartTooltipContent />}
            formatter={(v) => eur(Number(v))}
            labelFormatter={(v) => day(String(v))}
          />
          <Area
            isAnimationActive={false}
            dataKey="prev"
            name="30 días anteriores"
            type="monotone"
            stroke="#009fe3"
            strokeWidth={2}
            fill="url(#rev-prev)"
          />
          <Area
            isAnimationActive={false}
            dataKey="now"
            name="Últimos 30 días"
            type="monotone"
            stroke="#003882"
            strokeWidth={2}
            fill="url(#rev-now)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Small two-line chart for the "Ventas" summary card (no axes). */
export function SparkCompare({ data }: { data: { now: number; prev: number }[] }) {
  return (
    <div className="h-28 w-full" aria-hidden>
      <ResponsiveContainer>
        <LineChart
          data={data}
          accessibilityLayer={false}
          margin={{ top: 6, right: 2, left: 2, bottom: 2 }}
        >
          <Line
            isAnimationActive={false}
            dataKey="prev"
            type="monotone"
            stroke="#9fd8f3"
            strokeWidth={2}
            dot={false}
          />
          <Line
            isAnimationActive={false}
            dataKey="now"
            type="monotone"
            stroke="#003882"
            strokeWidth={2}
            dot={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

/** Simple bar chart for the Analytics page (money or counts). */
export function BarsChart({
  data,
  money,
  label,
}: {
  data: { label: string; value: number }[];
  money?: boolean;
  label: string;
}) {
  const fmt = (v: number) => (money ? eur(v) : String(v));
  return (
    <div className="h-64 w-full" role="img" aria-label={label}>
      <ResponsiveContainer>
        <BarChart
          data={data}
          margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          className="text-tertiary [&_.recharts-text]:text-xs"
        >
          <CartesianGrid
            vertical={false}
            strokeDasharray="3 3"
            stroke="currentColor"
            className="text-utility-neutral-200"
          />
          <XAxis dataKey="label" axisLine={false} tickLine={false} fill="currentColor" />
          <YAxis
            axisLine={false}
            tickLine={false}
            width={money ? 56 : 32}
            allowDecimals={false}
            tickFormatter={(v) => fmt(Number(v))}
            fill="currentColor"
          />
          <Tooltip
            content={<ChartTooltipContent />}
            formatter={(v) => fmt(Number(v))}
            cursor={{ className: "fill-utility-neutral-50" }}
          />
          <Bar
            isAnimationActive={false}
            dataKey="value"
            name={label}
            fill="#003882"
            radius={[6, 6, 0, 0]}
            maxBarSize={36}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
