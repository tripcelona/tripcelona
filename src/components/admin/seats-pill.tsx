import { cn } from "@/lib/cn";

/** "4/54" seats sold, green while open, red with "Completo" when full. */
export function SeatsPill({
  taken,
  capacity,
  className,
}: {
  taken: number;
  capacity: number;
  className?: string;
}) {
  const full = capacity > 0 && taken >= capacity;
  return (
    <span className={cn("inline-flex flex-col items-end gap-0.5", className)}>
      <span
        className={cn(
          "rounded-full px-3 py-1 text-sm font-semibold tabular-nums ring-1 ring-inset",
          full
            ? "bg-red-50 text-red-700 ring-red-200"
            : "bg-green-50 text-green-700 ring-green-200",
        )}
      >
        {taken}/{capacity}
      </span>
      {full && <span className="text-xs font-semibold text-red-700">Completo</span>}
    </span>
  );
}
