import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import type { Metadata } from "next";
import {
  ADMIN_LANG_CSS,
  ADMIN_LANG_SCRIPT,
  AdminLanguageProvider,
} from "@/components/admin/admin-language";
import { baseMetadata, RootDocument, rootViewport } from "../root-shared";
import "@/styles/admin-shadcn.css";

export const metadata: Metadata = {
  ...baseMetadata("es"),
  // Installable on the owner's phone ("Añadir a pantalla de inicio") for booking notifications.
  manifest: "/api/push/manifest",
  appleWebApp: { capable: true, title: "Tripcelona", statusBarStyle: "default" },
  icons: { apple: "/brand/apple-touch-icon.png" },
};
export const viewport = rootViewport;

export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <RootDocument
      locale="es"
      className={`${GeistSans.variable} ${GeistMono.variable} admin-shadcn`}
      head={
        <>
          <script dangerouslySetInnerHTML={{ __html: ADMIN_LANG_SCRIPT }} />
          <style dangerouslySetInnerHTML={{ __html: ADMIN_LANG_CSS }} />
        </>
      }
    >
      <AdminLanguageProvider>{children}</AdminLanguageProvider>
    </RootDocument>
  );
}
