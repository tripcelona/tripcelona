/** Languages of the public site. Spanish is the default and has no URL prefix. */
export const locales = ["es", "en", "fr", "ca", "it"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "es";

/**
 * Remembers the language the visitor picked in the switcher, so a later visit
 * to the root opens in that language. The URL stays the source of truth for
 * every page, which keeps hreflang and the canonical links stable.
 */
export const LOCALE_COOKIE = "tc_locale";

export const isLocale = (value: string | undefined | null): value is Locale =>
  !!value && (locales as readonly string[]).includes(value);

export const localeNames: Record<Locale, string> = {
  es: "Español",
  en: "English",
  fr: "Français",
  ca: "Català",
  it: "Italiano",
};

/** Right-to-left languages: the page gets dir="rtl" if one of them is ever added. */
const RTL = new Set(["ar", "he", "fa", "ur"]);
export const localeDir = (locale: string): "rtl" | "ltr" =>
  RTL.has(locale.slice(0, 2).toLowerCase()) ? "rtl" : "ltr";

/**
 * The site language for the visitor's main language in an Accept-Language
 * header ("fr-FR,fr;q=0.9,en;q=0.8" -> "fr", like navigator.language), or
 * null when that language isn't on the site.
 */
export function matchLocale(header: string): Locale | null {
  const top = header
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
      return { lang: tag.trim().slice(0, 2).toLowerCase(), q: q ? Number(q.slice(2)) || 0 : 1, i };
    })
    .filter((x) => x.lang && x.lang !== "*" && x.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i)[0];
  return top && isLocale(top.lang) ? top.lang : null;
}

/** BCP 47 / OpenGraph locale codes. */
export const ogLocales: Record<Locale, string> = {
  es: "es_ES",
  en: "en_GB",
  fr: "fr_FR",
  ca: "ca_ES",
  it: "it_IT",
};

const isExternal = (href: string) =>
  /^([a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href) || href === "" || !href.startsWith("/");

/** "/excursiones/x" -> "/en/excursiones/x" (Spanish stays unprefixed). External links pass through. */
export function localizePath(href: string, locale: Locale): string {
  if (isExternal(href) || locale === defaultLocale) return href;
  // Never prefix areas that are not part of the translated site.
  if (/^\/(admin|api|health|wp-content|brand)(\/|$|\?|#)/.test(href)) return href;
  if (href === "/") return `/${locale}`;
  if (/^\/[?#]/.test(href)) return `/${locale}${href.slice(1)}`;
  return `/${locale}${href}`;
}

/**
 * "/en/excursiones/x" -> { locale: "en", path: "/excursiones/x" }; no prefix means Spanish.
 * "/es/x" (the internal path of a Spanish page while it renders) also gives "/x",
 * so the language links never point at "/en/es/x".
 */
export function splitLocale(pathname: string): { locale: Locale; path: string } {
  const m = pathname.match(/^\/([a-z]{2})(\/.*)?$/);
  if (m && isLocale(m[1])) return { locale: m[1], path: m[2] || "/" };
  return { locale: defaultLocale, path: pathname };
}
