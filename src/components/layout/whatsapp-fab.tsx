"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useT } from "@/components/i18n/provider";
import { WhatsAppBadgeIcon } from "@/components/ui/icons";
import { useSiteChrome } from "./site-chrome";

const GAP = 16;

/** Pulse style behind the button: "suave" (one slow ring) or "latido" (double beat). */
const PULSE: "suave" | "latido" = "suave";

const noSubscribe = () => () => {};

/** False while the page is rendered on the server, true in the browser. */
const useMounted = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );

/**
 * Reports the current path once the page is in the browser. The path is a
 * browser value: reading it during prerender would turn every static page into
 * a dynamic one (Next 16 throws `CLIENT_HOOK_DYNAMIC`), so the button reads it
 * only after mount.
 */
function PathWatcher({ onChange }: { onChange: (path: string) => void }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) onChange(pathname);
  }, [pathname, onChange]);
  return null;
}

/**
 * Floating WhatsApp button (owner brief 2026-12-10): fixed bottom-right, a
 * 56×56 square with 16px corners, the WhatsApp badge icon in its real brand
 * colors (owner icon, 2026-12-11) and a light shadow. The button itself
 * never moves; a soft green ring pulses behind it (owner, 2026-12-23).
 * The message is already written for the page and the language. On wide
 * screens it is a smaller 48px square (owner, 2026-12-18).
 */
export function WhatsAppFab({ href }: { href: string }) {
  const t = useT();
  const locale = useLocale();
  const { overlayId, topic } = useSiteChrome();
  const [lift, setLift] = useState(GAP);
  const [pathname, setPathname] = useState<string | null>(null);
  const mounted = useMounted();

  // Stay above a fixed page bar (the "Reservar" bar on the trip page).
  useEffect(() => {
    const measure = () => {
      let height = 0;
      for (const el of document.querySelectorAll<HTMLElement>("[data-fixed-action-bar]")) {
        if (getComputedStyle(el).display === "none") continue;
        height = Math.max(height, el.offsetHeight);
      }
      setLift(height ? height + GAP : GAP);
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [pathname, topic]);

  if (overlayId) return null; // hidden while the menu or the language sheet is open

  const message = topic
    ? topic.detail
      ? t("Hola, tengo una pregunta sobre la excursión: {title} ({detail}).", {
          title: topic.title,
          detail: topic.detail,
        })
      : t("Hola, tengo una pregunta sobre la excursión: {title}.", { title: topic.title })
    : t("Hola, tengo una pregunta sobre Tripcelona.");

  const logClick = () => {
    const win = window as Window & { dataLayer?: Record<string, unknown>[] };
    win.dataLayer?.push({
      event: "whatsapp_click",
      page_path: window.location.pathname,
      page_language: locale,
    });
  };

  return (
    <>
      {mounted && <PathWatcher onChange={setPathname} />}
      {/* Inside a landmark: axe's "region" rule wants all page content in one.
          The name keeps it unique next to the other complementary landmark. */}
      <aside aria-label={t("Contactar por WhatsApp")}>
        <a
          href={`${href}?text=${encodeURIComponent(message)}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("Contactar por WhatsApp")}
          data-analytics="whatsapp_click"
          data-pulse={PULSE}
          onClick={logClick}
          style={{
            bottom: `calc(${lift}px + env(safe-area-inset-bottom))`,
            // Same gradient as the badge icon, so the desktop pill carries the
            // real WhatsApp color behind the label.
            backgroundImage: "linear-gradient(180deg, #5bf675 0%, #25d366 100%)",
          }}
          // Owner 2026-12-18: on PC the label pill covered the "próximo viaje"
          // ticket in the hero, so it is a small icon-only square everywhere.
          className="tc-whatsapp-fab fixed right-4 z-40 flex size-14 items-center justify-center rounded-[16px] text-white shadow-[0_8px_20px_-6px_rgba(37,211,102,0.55)] md:right-5 md:size-12 md:rounded-[14px]"
        >
          <span aria-hidden="true" className="tc-wa-pulse" />
          <span aria-hidden="true" className="tc-wa-pulse" />
          <WhatsAppBadgeIcon className="size-14 shrink-0 md:size-12" />
        </a>
      </aside>
    </>
  );
}
