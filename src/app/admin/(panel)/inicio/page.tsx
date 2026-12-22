import type { Metadata } from "next";
import { Flash } from "@/components/admin/flash";
import { HomeEditor } from "@/components/admin/home-editor";
import { PageTitle } from "@/components/admin/ui";
import { resetHomeContent, saveHomeContent } from "@/lib/admin/site-content-actions";
import { requireStaff } from "@/lib/auth/staff";
import { contentFromRows } from "@/lib/site-content";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Página de inicio" };

/** Home page texts and Google title/description, editable without code changes. */
export default async function HomeContentAdmin({ searchParams }: PageProps<"/admin/inicio">) {
  await requireStaff("inicio");
  const { ok, error } = await searchParams;
  const db = await createClient();
  const { data } = await db.from("settings").select("key, value");
  const { home } = contentFromRows(data ?? []);

  return (
    <>
      <PageTitle
        crumbs={[{ label: "Contenido" }, { label: "Página de inicio" }]}
        description="Cambia los textos de la página de inicio. Las fotos, las próximas salidas y los precios salen solos de tus excursiones."
      >
        Página de inicio
      </PageTitle>
      <Flash ok={ok} error={error} />
      <HomeEditor
        key={JSON.stringify(home)}
        initial={home}
        save={saveHomeContent}
        reset={resetHomeContent}
      />
    </>
  );
}
