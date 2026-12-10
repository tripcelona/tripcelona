"use client";

import { Check, Globe, X } from "lucide-react";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { useT } from "@/components/i18n/provider";
import { iconButtonClasses } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";
import {
  LOCALE_COOKIE,
  localeNames,
  localizePath,
  locales,
  splitLocale,
  type Locale,
} from "@/lib/i18n/config";
import { useSiteChrome } from "./site-chrome";

/** 46.5rem = the site's md breakpoint: below it the menu is a bottom sheet. */
const DESKTOP = "(min-width: 46.5rem)";

/* Same square button as the cart and the menu, a little wider: globe + code. */
const trigger =
  "inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-lg bg-primary px-2.5 text-xs font-semibold text-fg-tertiary uppercase ring-1 ring-secondary ring-inset transition-colors hover:bg-secondary hover:text-fg-primary";
const item =
  "flex w-full items-center justify-between gap-6 rounded-md px-3 py-2.5 text-sm font-medium text-secondary hover:bg-secondary";

/** Remembers the choice for a year. The URL still carries the language. */
function remember(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`;
}

/**
 * The languages, linked to the same page in each one. Only rendered once the
 * menu is open: the current path is a browser value, so the button itself
 * stays in the server HTML.
 */
function Options({ locale, onChoose }: { locale: Locale; onChoose: () => void }) {
  const pathname = usePathname() ?? "/";
  const { path } = splitLocale(pathname);
  return locales.map((l) => (
    <li key={l}>
      <NextLink
        href={localizePath(path, l)}
        hrefLang={l}
        aria-current={l === locale ? "true" : undefined}
        onClick={() => {
          remember(l);
          onChoose();
        }}
        className={cn(item, l === locale && "text-brand-secondary")}
      >
        <span lang={l}>{localeNames[l]}</span>
        {l === locale && <Check size={16} aria-hidden className="shrink-0 text-brand-secondary" />}
      </NextLink>
    </li>
  ));
}

function Menu({ locale }: { locale: Locale }) {
  const t = useT();
  const { setOverlay } = useSiteChrome();
  const [open, setOpen] = useState(false);
  const [sheet, setSheet] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  // The floating WhatsApp button hides while this menu is open.
  useEffect(() => {
    setOverlay(open ? "language" : null);
    return () => setOverlay(null);
  }, [open, setOverlay]);

  // The sheet is only in the page while open, so this runs once it is mounted.
  useEffect(() => {
    const el = dialogRef.current;
    if (open && sheet && el && !el.open) el.showModal();
  }, [open, sheet]);

  // A click anywhere else, or Escape, closes the dropdown.
  useEffect(() => {
    if (!open || sheet) return;
    const onPointer = (e: MouseEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, sheet]);

  const toggle = () => {
    if (!open) setSheet(!window.matchMedia(DESKTOP).matches);
    setOpen(!open);
  };

  return (
    <div className="relative" ref={box}>
      <button
        type="button"
        onClick={toggle}
        aria-expanded={open}
        aria-haspopup={sheet ? "dialog" : undefined}
        className={trigger}
      >
        <Globe size={16} aria-hidden strokeWidth={1.75} />
        <span className="sr-only">{t("Idioma")}: </span>
        <span aria-hidden>{locale.toUpperCase()}</span>
      </button>

      {open && !sheet && (
        <nav
          aria-label={t("Idioma")}
          className="absolute top-full right-0 z-50 mt-2 min-w-44 rounded-xl bg-primary p-1 shadow-lg ring-1 ring-secondary"
        >
          <ul>
            <Options locale={locale} onChoose={() => setOpen(false)} />
          </ul>
        </nav>
      )}

      {open && sheet && (
        <dialog
          ref={dialogRef}
          onClose={() => setOpen(false)}
          aria-labelledby="language-title"
          className="m-0 mt-auto w-full max-w-none rounded-t-2xl bg-white p-0 text-primary backdrop:bg-ink/40 backdrop:backdrop-blur-sm"
        >
          <div className="flex items-center justify-between border-b border-secondary px-5 py-4">
            <h2 id="language-title" className="text-lg font-semibold">
              {t("Idioma")}
            </h2>
            <button
              type="button"
              className={iconButtonClasses("soft", "md")}
              aria-label={t("Cerrar")}
              onClick={() => setOpen(false)}
            >
              <X size={18} aria-hidden />
            </button>
          </div>
          <ul className="p-2 pb-[calc(0.5rem+env(safe-area-inset-bottom))]">
            <Options locale={locale} onChoose={() => setOpen(false)} />
          </ul>
        </dialog>
      )}
    </div>
  );
}

/** Language menu. Keeps the current page: /en/blog -> /fr/blog. */
export function LanguageSwitcher({ locale }: { locale: Locale }) {
  return <Menu locale={locale} />;
}

function Links({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? "/";
  const { path } = splitLocale(pathname);
  return (
    <ul className="flex flex-wrap gap-2">
      {locales.map((l) => (
        <li key={l}>
          <NextLink
            href={localizePath(path, l)}
            hrefLang={l}
            lang={l}
            aria-current={l === locale ? "true" : undefined}
            onClick={() => remember(l)}
            className={cn(
              "inline-flex h-9 items-center rounded-full px-3 text-sm font-medium ring-1 ring-secondary ring-inset hover:bg-secondary",
              l === locale ? "bg-brand-primary text-brand-secondary" : "text-secondary",
            )}
          >
            {localeNames[l]}
          </NextLink>
        </li>
      ))}
    </ul>
  );
}

/** Language links for the mobile drawer. */
export function LanguageLinks({ locale }: { locale: Locale }) {
  return (
    <Suspense fallback={null}>
      <Links locale={locale} />
    </Suspense>
  );
}
