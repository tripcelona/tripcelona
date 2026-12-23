"use client";

/*
 * Full-screen photo viewer for the trip page. Opens on the photo that was
 * tapped, swipes left/right between all photos (native scroll-snap, so it
 * follows the finger on a phone), shows a small "3 / 10" counter and an ✕
 * that closes it and leaves the page where it was. A native <dialog>: focus
 * trap, Escape and inert page for free. Only the current photo and its two
 * neighbours load straight away.
 */
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useT } from "@/components/i18n/provider";
import type { TourImage } from "@/lib/tours/types";

export type PhotoViewerHandle = { open: (index: number) => void };

const round =
  "absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur transition hover:bg-white/30 disabled:pointer-events-none disabled:opacity-0 md:size-11";

export const PhotoViewer = forwardRef<PhotoViewerHandle, { images: TourImage[]; title: string }>(
  function PhotoViewer({ images, title }, ref) {
    const t = useT();
    const dialog = useRef<HTMLDialogElement>(null);
    const track = useRef<HTMLUListElement>(null);
    const [current, setCurrent] = useState(0);
    const [isOpen, setIsOpen] = useState(false);
    const pending = useRef<number | null>(null);
    const total = images.length;

    const goTo = useCallback((index: number, smooth = true) => {
      const el = track.current;
      if (!el) return;
      el.scrollTo({ left: index * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
    }, []);

    useImperativeHandle(ref, () => ({
      open(index: number) {
        const el = dialog.current;
        if (!el) return;
        setCurrent(index);
        setIsOpen(true);
        pending.current = index;
        if (!el.open) el.showModal();
      },
    }));

    // Jump (no animation) to the tapped photo once the strip is in the page.
    useLayoutEffect(() => {
      if (isOpen && pending.current !== null) {
        goTo(pending.current, false);
        pending.current = null;
      }
    }, [isOpen, goTo]);

    // Keep the page behind still while the viewer is open (iOS scrolls it otherwise).
    useEffect(() => {
      if (!isOpen) return;
      const html = document.documentElement;
      const before = html.style.overflow;
      html.style.overflow = "hidden";
      return () => {
        html.style.overflow = before;
      };
    }, [isOpen]);

    const onScroll = () => {
      const el = track.current;
      if (!el || !el.clientWidth) return;
      const i = Math.round(el.scrollLeft / el.clientWidth);
      if (i !== current) setCurrent(Math.min(total - 1, Math.max(0, i)));
    };

    const close = () => dialog.current?.close();

    return (
      <dialog
        ref={dialog}
        aria-label={t("Fotos: {title}", { title })}
        onClose={() => setIsOpen(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") goTo(Math.min(total - 1, current + 1));
          if (e.key === "ArrowLeft") goTo(Math.max(0, current - 1));
        }}
        className="m-0 h-dvh max-h-none w-screen max-w-none overflow-hidden bg-black p-0 text-white backdrop:bg-black"
      >
        <div className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pt-[max(12px,env(safe-area-inset-top))] pb-3">
          <p
            aria-live="polite"
            className="rounded-full bg-black/45 px-3 py-1 text-sm font-semibold tabular-nums"
          >
            {current + 1}/{total}
          </p>
          <button
            type="button"
            onClick={close}
            aria-label={t("Cerrar fotos")}
            className="inline-flex size-11 items-center justify-center rounded-full bg-black/45 text-white transition hover:bg-black/70"
          >
            <X aria-hidden size={22} />
          </button>
        </div>

        {isOpen && (
          <ul
            ref={track}
            onScroll={onScroll}
            className="flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {images.map((img, i) => (
              <li
                key={img.url}
                aria-label={t("Foto {n} de {total}", { n: i + 1, total })}
                className="relative h-full w-full shrink-0 snap-center snap-always"
              >
                {Math.abs(i - current) <= 1 && (
                  <Image
                    src={img.url}
                    alt={img.alt}
                    fill
                    sizes="100vw"
                    priority={i === current}
                    className="object-contain"
                  />
                )}
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          aria-label={t("Foto anterior")}
          className={`${round} left-3 md:left-4`}
        >
          <ChevronLeft aria-hidden size={24} />
        </button>
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          disabled={current >= total - 1}
          aria-label={t("Foto siguiente")}
          className={`${round} right-3 md:right-4`}
        >
          <ChevronRight aria-hidden size={24} />
        </button>
      </dialog>
    );
  },
);
