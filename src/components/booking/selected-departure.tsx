"use client";

import { useEffect, useState, type ReactNode } from "react";

/**
 * The departure the visitor chose, shared between the trip hero and the date
 * picker. It comes from `?salida=<id>` (set by date cards on home/Ofertas)
 * and follows clicks in the picker, which keep the URL in step. The page stays
 * statically rendered: the server HTML shows the default date and this swaps
 * it right after load.
 */
const EVENT = "tripcelona:salida";

function fromUrl(): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get("salida");
}

export function setSelectedDeparture(id: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("salida", id);
  window.history.replaceState(window.history.state, "", url);
  window.dispatchEvent(new CustomEvent(EVENT, { detail: id }));
}

/** The chosen id when it is one of `allowed`, else `fallback`. */
export function useSelectedDeparture(allowed: string[], fallback: string): string {
  const [id, setId] = useState(fallback);
  const key = allowed.join(",");
  useEffect(() => {
    const ok = new Set(key.split(","));
    const pick = (v: string | null) => setId(v && ok.has(v) ? v : fallback);
    pick(fromUrl());
    const onChange = (e: Event) => pick((e as CustomEvent<string>).detail);
    window.addEventListener(EVENT, onChange);
    return () => window.removeEventListener(EVENT, onChange);
  }, [key, fallback]);
  return id;
}

/** Shows the server-rendered variant for the chosen departure. */
export function ByDeparture({
  variants,
  fallback,
}: {
  variants: Record<string, ReactNode>;
  fallback: string;
}) {
  const id = useSelectedDeparture(Object.keys(variants), fallback);
  return <>{variants[id] ?? variants[fallback]}</>;
}
