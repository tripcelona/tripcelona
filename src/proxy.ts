import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { canonicalRedirect, isGone, slugLookup } from "@/lib/seo/legacy";
import { lookupRedirect } from "@/lib/seo/redirect-registry";
import { slugExists } from "@/lib/seo/slug-registry";
import {
  defaultLocale,
  isLocale,
  LOCALE_COOKIE,
  matchLocale,
  splitLocale,
  type Locale,
} from "@/lib/i18n/config";

/** Routes that live outside the [lang] tree and are never language-prefixed. */
const UNLOCALIZED = /^\/(robots\.txt|sitemap\.xml|llms\.txt|wp-content\/|conductor\/)/;

export async function proxy(request: NextRequest) {
  const rawPath = request.nextUrl.pathname;
  if (rawPath === "/admin" || rawPath.startsWith("/admin/")) return adminGate(request);

  // "/es/…" is the same as the unprefixed Spanish URL: one canonical address.
  if (/^\/es(\/|$)/.test(rawPath)) {
    const bare = rawPath.slice(3) || "/";
    return NextResponse.redirect(new URL(bare + request.nextUrl.search, request.url), 308);
  }
  const { locale, path } = splitLocale(rawPath);
  const localized = !UNLOCALIZED.test(rawPath);

  if (locale === defaultLocale) {
    if (isGone(path.replace(/\/+$/, ""))) {
      return new NextResponse("Gone", {
        status: 410,
        headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
      });
    }
    // Redirects the owner added in the admin win over the built-in legacy rules.
    const custom = await lookupRedirect(path.replace(/\/+$/, ""));
    if (custom) {
      if (custom.status === 410)
        return new NextResponse("Gone", {
          status: 410,
          headers: { "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex" },
        });
      return NextResponse.redirect(new URL(custom.to, request.url), custom.status);
    }
    // Legacy WordPress URLs and trailing slashes: one 301 hop (US-33).
    // A plain URL, not nextUrl.clone(): NextURL would put the trailing slash back.
    const target = canonicalRedirect(path);
    if (target)
      return NextResponse.redirect(new URL(target + request.nextUrl.search, request.url), 301);
  } else if (localized) {
    // The owner's redirects also apply under /en, /fr, /ca and /it (same target, same language).
    const custom = await lookupRedirect(path.replace(/\/+$/, ""));
    if (custom && custom.status !== 410 && custom.to.startsWith("/")) {
      const to = `/${locale}${custom.to === "/" ? "" : custom.to}`;
      return NextResponse.redirect(new URL(to, request.url), custom.status);
    }
  }

  // Automatic language: an unprefixed (Spanish) address opens in the language
  // the visitor picked last time in the switcher (tc_locale), otherwise in the
  // phone's/browser's language (Accept-Language), and in English when that
  // language isn't on the site. Search engines and link previews are never
  // redirected, so the Spanish pages stay indexable.
  // Runs after the legacy/owner redirects above, so those keep their single 301 hop.
  if (localized && locale === defaultLocale) {
    const preferred = preferredLocale(request);
    if (preferred && preferred !== defaultLocale) {
      const to = new URL(`/${preferred}${rawPath === "/" ? "" : rawPath}`, request.url);
      to.search = request.nextUrl.search;
      const res = NextResponse.redirect(to, 307);
      res.headers.set("Vary", "Accept-Language, Cookie");
      res.headers.set("Cache-Control", "private, no-store");
      return res;
    }
  }

  // Unknown slugs get a real 404 status instead of a streamed not-found page.
  const lookup = slugLookup(path);
  if (lookup && !(await slugExists(lookup.kind, lookup.slug))) {
    return NextResponse.rewrite(new URL(`/${locale}/__no-encontrada__/404`, request.url));
  }
  if (!localized) return NextResponse.next();
  // Every public page lives under /[lang]; Spanish is served from /es without showing it.
  return NextResponse.rewrite(
    new URL(`/${locale}${path === "/" ? "" : path}${request.nextUrl.search}`, request.url),
  );
}

/** Crawlers, link previews and test tools: always served the URL's own language. */
const BOT =
  /bot|crawl|spider|slurp|mediapartners|inspectiontool|googleother|apis-google|facebookexternalhit|whatsapp|telegram|preview|lighthouse|headless|pagespeed|curl|wget|python|node-fetch|undici|axios|^node$/i;

/**
 * The language a real visitor should see on an unprefixed URL, or null to
 * leave the request alone. Only page loads: no prefetches, no non-GET.
 */
function preferredLocale(request: NextRequest): Locale | null {
  if (request.method !== "GET") return null;
  const h = request.headers;
  if (h.get("rsc") || h.get("next-router-prefetch") || h.get("purpose") === "prefetch") return null;
  const dest = h.get("sec-fetch-dest");
  if (dest && dest !== "document") return null;
  if (BOT.test(h.get("user-agent") ?? "")) return null;
  // The visitor's own choice in the switcher always wins.
  const remembered = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(remembered)) return remembered;
  const accept = h.get("accept-language");
  if (!accept) return null;
  return matchLocale(accept) ?? "en";
}

/**
 * Admin gate (US-24). Refreshes the Supabase session cookie and sends
 * signed-out visitors to the login page. This is only the first line: every
 * admin page and server action checks the role again on the server.
 */
async function adminGate(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookiesToSet) {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          response = NextResponse.next({ request });
          for (const { name, value, options } of cookiesToSet)
            response.cookies.set(name, value, options);
        },
      },
    },
  );

  const { data } = await supabase.auth.getClaims();
  const path = request.nextUrl.pathname;
  const isPublicAdminPath = path === "/admin/login" || path.startsWith("/admin/auth/");
  if (!data?.claims && !isPublicAdminPath) {
    const login = request.nextUrl.clone();
    login.pathname = "/admin/login";
    login.search = "";
    if (path !== "/admin") login.searchParams.set("next", path + request.nextUrl.search);
    return NextResponse.redirect(login);
  }
  response.headers.set("X-Robots-Tag", "noindex, nofollow");
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = {
  // Everything except Next internals, API routes and the health check.
  matcher: ["/((?!_next/|api/|health$|favicon\\.ico$|icon\\.png$|brand/|photos/|video/).*)"],
};
