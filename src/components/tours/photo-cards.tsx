"use client";

/*
 * "Qué vas a vivir" gallery (owner's layout, 2026-12-23): one big photo on top
 * and a row of 5 small photos under it. When the trip has more photos than
 * that, the 5th small photo is darkened with "+N fotos" on it (N =
 * photos not shown). Any photo opens that exact photo in the full-screen
 * viewer (photo-viewer.tsx), where the arrows page through all of them.
 */
import Image from "next/image";
import { useRef } from "react";
import { useT } from "@/components/i18n/provider";
import { PhotoCredit } from "@/components/ui/photo-credit";
import type { TourImage } from "@/lib/tours/types";
import { PhotoViewer, type PhotoViewerHandle } from "./photo-viewer";

const THUMBS = 5;

export function PhotoCards({
  images,
  allImages,
  title,
}: {
  /** Photos for the gallery (the cover is left out: it is already the hero). */
  images: TourImage[];
  /** Every photo of the trip, cover included, for the viewer (cover goes last). */
  allImages?: TourImage[];
  /** Kept for callers; the gallery has no captions any more. */
  captions?: string[];
  title: string;
}) {
  const t = useT();
  const viewer = useRef<PhotoViewerHandle>(null);
  // Viewer order = gallery order (big photo is 1/N), then the cover at the end.
  const all = [...images, ...(allImages ?? []).filter((x) => !images.some((y) => y.url === x.url))];
  if (images.length === 0) return null;

  const [big, ...rest] = images;
  const thumbs = rest.slice(0, THUMBS);
  // The 5th tile is darkened with "+N fotos" when photos are left after it;
  // N counts that tile too (10 photos -> "+5 fotos", like the owner's example).
  const more = all.length > 1 + thumbs.length;
  const hidden = all.length - thumbs.length;

  const indexOf = (img: TourImage) =>
    Math.max(
      0,
      all.findIndex((x) => x.url === img.url),
    );
  const open = (img: TourImage) => viewer.current?.open(indexOf(img));
  const label = (img: TourImage) =>
    t("Foto {n} de {total}", { n: indexOf(img) + 1, total: all.length });

  return (
    <>
      <div className="relative overflow-hidden rounded-[20px] bg-[#E3EDF8] shadow-[0_10px_30px_rgba(4,34,75,0.10)]">
        <button
          type="button"
          onClick={() => open(big)}
          aria-label={label(big)}
          className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden md:aspect-[16/10]"
        >
          <Image
            src={big.url}
            alt={big.alt}
            fill
            loading="lazy"
            sizes="(min-width: 1024px) 700px, 100vw"
            className="object-cover transition-transform duration-600 group-hover:scale-[1.02] motion-reduce:transition-none"
          />
        </button>
        <PhotoCredit
          credit={big.credit}
          link={false}
          className="pointer-events-none top-3 right-3 bottom-auto"
        />
      </div>

      {thumbs.length > 0 && (
        <ul
          aria-label={t("Fotos: {title}", { title })}
          className="mt-2 grid grid-cols-5 gap-1.5 md:mt-3 md:gap-3"
        >
          {thumbs.map((img, i) => {
            const plus = more && i === thumbs.length - 1;
            return (
              <li key={img.url}>
                <button
                  type="button"
                  onClick={() => open(img)}
                  aria-label={
                    plus ? `${label(img)} · ${t("+{n} fotos", { n: hidden })}` : label(img)
                  }
                  className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-xl bg-[#E3EDF8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue md:rounded-2xl"
                >
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    loading="lazy"
                    sizes="(min-width: 1024px) 170px, 25vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.05] motion-reduce:transition-none"
                  />
                  {plus && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/45 px-1 text-center text-[13px] leading-tight font-bold text-white md:text-lg">
                      {t("+{n} fotos", { n: hidden })}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <PhotoViewer ref={viewer} images={all} title={title} />
    </>
  );
}
