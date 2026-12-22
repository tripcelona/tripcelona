import type { Metadata } from "next";
import Link from "next/link";
import { Flash } from "@/components/admin/flash";
import { Plus } from "lucide-react";
import { EmptyState, PageTitle, TourStatus } from "@/components/admin/ui";
import { Card, LinkTabs, ptdCls, pthCls } from "@/components/admin/dashboard-cards";
import { mediaUrl } from "@/lib/tours/media";
import { Button } from "@/components/admin/button";
import { createPost } from "@/lib/admin/content-actions";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";
import { formatDateShort } from "@/lib/tours/format";

export const metadata: Metadata = { title: "Blog" };

const STATUSES = ["published", "draft", "archived"] as const;
type Status = (typeof STATUSES)[number];
const TAB_LABEL: Record<Status, string> = {
  published: "Publicadas",
  draft: "Borradores",
  archived: "Archivadas",
};

export default async function BlogAdmin({ searchParams }: PageProps<"/admin/blog">) {
  await requireStaff("blog");
  const { ok, error, estado } = await searchParams;
  const tab = STATUSES.includes(estado as Status) ? (estado as Status) : null;
  const db = await createClient();
  const { data } = await db
    .from("posts")
    .select(
      "id, title, slug, status, published_at, updated_at, reading_minutes, tags, media:cover_id(bucket, path, source_url)",
    )
    .order("updated_at", { ascending: false });
  const all = data ?? [];
  const posts = tab ? all.filter((p) => p.status === tab) : all;
  const count = (st: Status) => all.filter((p) => p.status === st).length;

  return (
    <>
      <PageTitle
        actions={
          <form action={createPost}>
            <Button type="submit">
              <Plus aria-hidden />
              Nueva entrada
            </Button>
          </form>
        }
        description="Artículos del blog. Los borradores no se ven en la web."
      >
        Blog
      </PageTitle>
      <Flash ok={ok} error={error} />
      <Card>
        <div className="-mt-5">
          <LinkTabs
            label="Estado"
            tabs={[
              { href: "/admin/blog", label: "Todas", count: all.length, active: !tab },
              ...STATUSES.map((st) => ({
                href: `/admin/blog?estado=${st}`,
                label: TAB_LABEL[st],
                count: count(st),
                active: tab === st,
              })),
            ]}
          />
        </div>
        {posts.length ? (
          <div
            className="-mx-5 -mb-5 overflow-x-auto"
            tabIndex={0}
            role="region"
            aria-label="Entradas"
          >
            <table className="w-full min-w-[760px] border-collapse">
              <thead>
                <tr>
                  <th className={pthCls}>Entrada</th>
                  <th className={pthCls}>Etiquetas</th>
                  <th className={pthCls}>Publicada</th>
                  <th className={pthCls}>Última edición</th>
                  <th className={pthCls}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {posts.map((p) => {
                  const src = mediaUrl(p.media);
                  return (
                    <tr key={p.id} className="hover:bg-primary_hover [&:last-child>td]:border-b-0">
                      <td className={ptdCls}>
                        <Link
                          href={`/admin/blog/${p.id}`}
                          className="group flex items-center gap-3"
                        >
                          <span className="relative h-12 w-16 shrink-0 overflow-hidden rounded-lg bg-tertiary">
                            {src && (
                              // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
                              <img
                                src={src}
                                alt=""
                                loading="lazy"
                                className="size-full object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-semibold text-primary group-hover:text-brand-secondary">
                              {p.title}
                            </span>
                            <span className="block text-tertiary">
                              /blog/{p.slug}
                              {p.reading_minutes ? ` · ${p.reading_minutes} min` : ""}
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className={ptdCls}>
                        <span className="flex flex-wrap gap-1">
                          {p.tags.slice(0, 3).map((t) => (
                            <span
                              key={t}
                              className="rounded-md bg-tertiary px-2 py-0.5 text-xs text-secondary"
                            >
                              {t}
                            </span>
                          ))}
                          {p.tags.length === 0 && "—"}
                        </span>
                      </td>
                      <td className={`${ptdCls} whitespace-nowrap`}>
                        {p.published_at ? formatDateShort(p.published_at) : "—"}
                      </td>
                      <td className={`${ptdCls} whitespace-nowrap`}>
                        {formatDateShort(p.updated_at)}
                      </td>
                      <td className={ptdCls}>
                        <TourStatus status={p.status} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyState illustration="notebook" title="No hay entradas aquí">
            Crea una con «Nueva entrada» o mira otra pestaña.
          </EmptyState>
        )}
      </Card>
    </>
  );
}
