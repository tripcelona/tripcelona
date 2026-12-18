/**
 * Tabs: the shadcn-solid tabs look (MIT, © hngngn, registry/ui/tabs.tsx) as
 * link tabs. Admin tabs change the URL (?tab=, other pages), so each trigger
 * is a <Link>; the list and trigger classes are shadcn's.
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const tabsListClass =
  "inline-flex h-9 w-fit items-center justify-center rounded-lg bg-sc-muted p-[3px] text-sc-muted-foreground";
export const tabsTriggerClass =
  "inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-sm font-medium whitespace-nowrap text-sc-foreground/70 transition-[color,box-shadow] hover:text-sc-foreground focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 focus-visible:outline-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 aria-[current=page]:bg-sc-background aria-[current=page]:text-sc-foreground aria-[current=page]:shadow-sm";

export function LinkTabsList({
  label,
  tabs,
  className,
}: {
  label: string;
  tabs: { href: string; label: ReactNode; count?: number; active: boolean }[];
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn("max-w-full overflow-x-auto", className)}>
      <ul className={tabsListClass}>
        {tabs.map((t) => (
          <li key={t.href} className="flex h-full">
            <Link
              href={t.href}
              aria-current={t.active ? "page" : undefined}
              className={tabsTriggerClass}
            >
              {t.label}
              {t.count !== undefined && (
                <span className="rounded-sm bg-sc-muted px-1 text-xs text-sc-muted-foreground tabular-nums">
                  {t.count}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
