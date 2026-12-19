"use client";

/*
 * "Qué vas a vivir" from the owner's v2 mock: photo cards with a short
 * caption (the tour's highlights, in order): the first four photos only,
 * swipeable on a phone and a 2×2 grid from md up. Under them, one row of small
 * square thumbnails with every photo of the trip (swipe sideways when they
 * don't fit). Any card or thumbnail opens that exact photo in the full-screen
 * viewer (photo-viewer.tsx).
 */
import Image from "next/image";
import { useRef } from "react";
import { useT } from "@/components/i18n/provider";
import { PhotoCredit } from "@/components/ui/photo-credit";
import type { TourImage } from "@/lib/tours/types";
import { PhotoViewer, type PhotoViewerHandle } from "./photo-viewer";

const CARDS = 4;

export function PhotoCards({
  images,
  allImages,
  captions,
  title,
}: {
  /** Photos for the cards (the cover is left out: it is already the hero). */
  images: TourImage[];
  /** Every photo of the trip, cover included, for the thumbnails and the viewer. */
  allImages?: TourImage[];
  captions: string[];
  title: string;
}) {
  const t = useT();
  const viewer = useRef<PhotoViewerHandle>(null);
  const all = allImages && allImages.length > 0 ? allImages : images;
  if (images.length === 0) return null;

  const open = (index: number) => viewer.current?.open(index);
  const openCard = (img: TourImage) =>
    open(
      Math.max(
        0,
        all.findIndex((x) => x.url === img.url),
      ),
    );

  return (
    <>
      <ul
        aria-label={t("Fotos: {title}", { title })}
        className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-1 pb-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-2 md:gap-6 md:overflow-visible md:px-0 md:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {images.slice(0, CARDS).map((img, i) => {
          const caption = captions[i] ?? null;
          return (
            <li
              key={img.url}
              className="relative flex flex-[0_0_78%] snap-start flex-col overflow-hidden rounded-[18px] border border-[#E5EAEE] bg-white shadow-[0_10px_30px_rgba(4,34,75,0.10)] md:flex-auto"
            >
              <button
                type="button"
                onClick={() => openCard(img)}
                aria-label={t("Foto {n} de {total}", {
                  n: all.findIndex((x) => x.url === img.url) + 1,
                  total: all.length,
                })}
                className="group relative block aspect-[4/5] w-full cursor-zoom-in overflow-hidden bg-[#E3EDF8] md:aspect-[16/10]"
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  loading="lazy"
                  sizes="(min-width: 1024px) 340px, (min-width: 768px) 45vw, 78vw"
                  className="object-cover object-[center_62%] transition-transform duration-600 group-hover:scale-[1.03] motion-reduce:transition-none"
                />
              </button>
              <PhotoCredit
                credit={img.credit}
                link={false}
                className="pointer-events-none top-3 right-3 bottom-auto"
              />
              {caption && (
                <p className="px-5 pt-4 pb-5 text-[16px] leading-snug font-bold text-[#04224B]">
                  {caption}
                </p>
              )}
            </li>
          );
        })}
      </ul>

      {all.length > 1 && (
        <ul
          aria-label={t("Fotos: {title}", { title })}
          className="mt-4 -mx-4 flex touch-pan-x gap-2 overflow-x-auto overscroll-x-contain px-4 pb-1 [scrollbar-width:none] md:mx-0 md:mt-6 md:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {all.map((img, i) => (
            <li key={img.url} className="shrink-0">
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={t("Foto {n} de {total}", { n: i + 1, total: all.length })}
                className="relative block size-16 overflow-hidden rounded-lg bg-[#E3EDF8] ring-1 ring-black/5 transition hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue md:size-[72px]"
              >
                <Image
                  src={img.url}
                  alt=""
                  fill
                  loading="lazy"
                  quality={50}
                  sizes="72px"
                  className="object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <PhotoViewer ref={viewer} images={all} title={title} />
    </>
  );
}
