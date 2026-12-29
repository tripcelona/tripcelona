import { cn } from "@/lib/cn";

/** How full a departure is: drives the seat pill colour and the trips order. */
export function fillLevel(taken: number, capacity: number): "open" | "filling" | "almost" | "full" {
  if (capacity <= 0) return "open";
  if (taken >= capacity) return "full";
  const pct = taken / capacity;
  return pct >= 0.9 ? "almost" : pct >= 0.7 ? "filling" : "open";
}

const PILL = {
  open: "bg-gray-50 text-gray-700 ring-gray-300",
  filling: "bg-orange-50 text-orange-700 ring-orange-300",
  almost: "bg-green-50 text-green-700 ring-green-300",
  full: "bg-green-600 text-white ring-green-600",
} as const;

/**
 * "4/54" seats sold: grey while there is room, orange from 70 %, green from
 * 90 %, and solid green with "Completo" once full (owner 2026-12-29: full = good news).
 */
export function SeatsPill({
  taken,
  capacity,
  className,
}: {
  taken: number;
  capacity: number;
  className?: string;
}) {
  const level = fillLevel(taken, capacity);
  return (
    <span className={cn("inline-flex flex-col items-end gap-0.5", className)}>
      <span
        className={cn(
          "rounded-full px-3 py-1 text-sm font-semibold tabular-nums ring-1 ring-inset",
          PILL[level],
        )}
      >
        {taken}/{capacity}
      </span>
      {level === "full" && <span className="text-xs font-semibold text-green-700">Completo</span>}
    </span>
  );
}
