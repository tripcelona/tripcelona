import { BusFront, MountainSnow, Sun } from "lucide-react";
import { Caveat } from "next/font/google";

/*
 * Branded title above the home trip cards (owner, 2026-12-06): Tripcelona
 * eyebrow with travel icons, the title in a hand-written face, and a small
 * drawn bus route (pin -> dashed road -> pin) in navy and yellow.
 * Caveat is loaded only here.
 */
const hand = Caveat({ subsets: ["latin"], weight: ["700"], display: "swap" });

export function DeparturesTitle({ id, title }: { id: string; title: string }) {
  return (
    <div className="mx-auto mb-10 max-w-3xl text-center md:mb-14">
      <p className="inline-flex items-center gap-3 text-sm font-bold tracking-[0.2em] text-brand-secondary uppercase">
        <span className="flex gap-1.5" aria-hidden>
          <IconChip>
            <MountainSnow className="size-4" />
          </IconChip>
          <IconChip>
            <Sun className="size-4" />
          </IconChip>
        </span>
        Tripcelona
        <IconChip>
          <BusFront aria-hidden className="size-4" />
        </IconChip>
      </p>
      <h2
        id={id}
        className={`${hand.className} mt-3 scroll-mt-24 text-[3.25rem] leading-none text-blue md:text-[4.5rem]`}
      >
        {title}
      </h2>
      <RouteDoodle />
    </div>
  );
}

function IconChip({ children }: { children: React.ReactNode }) {
  return (
    <span className="flex size-8 items-center justify-center rounded-full bg-yellow/20 text-blue ring-1 ring-yellow/60 ring-inset">
      {children}
    </span>
  );
}

/** Pin, winding dashed road with a little bus, pin. Decorative. */
function RouteDoodle() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 320 44"
      className="mx-auto mt-3 h-9 w-64 md:h-11 md:w-80"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path
        d="M22 30 C 70 6, 110 40, 160 22 S 250 6, 298 30"
        stroke="#fcb92c"
        strokeWidth="4"
        strokeDasharray="2 10"
      />
      {/* start pin */}
      <path d="M22 34c-6-7-9-11-9-15a9 9 0 0 1 18 0c0 4-3 8-9 15Z" fill="#003882" />
      <circle cx="22" cy="19" r="3.2" fill="#fff" />
      {/* end pin */}
      <path d="M298 34c-6-7-9-11-9-15a9 9 0 0 1 18 0c0 4-3 8-9 15Z" fill="#003882" />
      <circle cx="298" cy="19" r="3.2" fill="#fff" />
      {/* bus */}
      <g transform="translate(146 9)">
        <rect x="0" y="0" width="28" height="18" rx="5" fill="#003882" />
        <rect x="4" y="4" width="8" height="6" rx="1.5" fill="#fff" />
        <rect x="15" y="4" width="9" height="6" rx="1.5" fill="#fff" />
        <circle cx="7" cy="19" r="3" fill="#fcb92c" stroke="#003882" strokeWidth="1.5" />
        <circle cx="21" cy="19" r="3" fill="#fcb92c" stroke="#003882" strokeWidth="1.5" />
      </g>
    </svg>
  );
}
