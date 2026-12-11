"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { useLocale, useT } from "@/components/i18n/provider";
import { WhatsAppBadgeIcon } from "@/components/ui/icons";
import { useSiteChrome } from "./site-chrome";

const GAP = 16;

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
 * colors (owner icon, 2026-12-11), a small blue dot in the top-right corner and
 * a light shadow. It never moves: no animation.
 * The message is already written for the page and the language. On wide
 * screens it carries the label instead of sitting alone as a green circle.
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
          // WCAG 2.5.3: the name must contain the visible text of the button.
          aria-label={`${t("Contactar por WhatsApp")}: ${t("¿Dudas? Escríbenos")}`}
          data-analytics="whatsapp_click"
          onClick={logClick}
          style={{
            bottom: `calc(${lift}px + env(safe-area-inset-bottom))`,
            // Same gradient as the badge icon, so the desktop pill carries the
            // real WhatsApp color behind the label.
            backgroundImage: "linear-gradient(180deg, #5bf675 0%, #25d366 100%)",
          }}
          className="tc-whatsapp-fab fixed right-4 z-40 flex h-14 w-14 items-center justify-center gap-2.5 rounded-[16px] text-white shadow-[0_8px_20px_-6px_rgba(37,211,102,0.55)] md:w-auto md:justify-start md:pr-4"
        >
          <WhatsAppBadgeIcon className="size-14 shrink-0" />
          <span className="hidden text-sm font-semibold whitespace-nowrap md:inline">
            {t("¿Dudas? Escríbenos")}
          </span>
          <span aria-hidden className="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-blue" />
        </a>
      </aside>
    </>
  );
}
