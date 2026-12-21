import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { SkipLink } from "@/components/layout/skip-link";
import { localeDir, ogLocales, type Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import { siteUrl } from "@/lib/seo/site-url";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-inter",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-mono-face",
});

export function baseMetadata(locale: Locale): Metadata {
  const t = createT(locale);
  return {
    metadataBase: new URL(siteUrl()),
    title: {
      default: t("Tripcelona - Excursiones en grupo por Cataluña"),
      template: "%s | Tripcelona",
    },
    description: t(
      "Excursiones de un día los sábados y domingos desde Barcelona: Andorra, nieve en el Pirineo, Carcassonne, Vall de Núria y Alquézar, en autocar y con guía.",
    ),
    // Admin and driver app are never indexed; the public layout overrides this.
    robots: { index: false, follow: false },
    openGraph: { siteName: "Tripcelona", locale: ogLocales[locale], type: "website" },
  };
}

export const rootViewport: Viewport = {
  themeColor: "#ffffff",
};

/** The <html> document shared by the public site and the admin (two root layouts). */
export function RootDocument({
  locale,
  children,
  head,
  className,
}: {
  locale: Locale;
  /** Extra classes on <html> (the admin's shadcn theme and fonts). */
  className?: string;
  children: ReactNode;
  /** Extra tags run before the page paints (the admin's language switch). */
  head?: ReactNode;
}) {
  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      className={`${inter.variable} ${mono.variable} h-full antialiased${className ? ` ${className}` : ""}`}
      // The admin language script may set lang/data attributes before hydration.
      suppressHydrationWarning={!!head}
    >
      {head ? <head>{head}</head> : null}
      <body className="flex min-h-full flex-col">
        <SkipLink locale={locale} />
        {children}
      </body>
    </html>
  );
}
