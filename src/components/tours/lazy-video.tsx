"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import logo from "../../../public/brand/tripcelona-logo.png";

/**
 * A vertical clip framed like an Instagram story: progress bar, Tripcelona
 * avatar (the owner's logo, unchanged) and date on top, caption below.
 * Nothing downloads (not even the poster) until the visitor scrolls near it;
 * it then plays muted while on screen, like a story. Tap = pause/play,
 * the speaker button turns the sound on.
 */
export function LazyVideo({
  src,
  poster,
  label,
  date,
}: {
  src: string;
  poster: string;
  label: string;
  date?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [progress, setProgress] = useState(0);
  const [paused, setPaused] = useState(true);
  const [muted, setMuted] = useState(true);

  // Load when near the viewport.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Play while mostly on screen, pause when it leaves.
  useEffect(() => {
    const el = box.current;
    if (!el || !near) return;
    const io = new IntersectionObserver(
      ([e]) => {
        const v = video.current;
        if (!v) return;
        if (e.intersectionRatio >= 0.6) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: [0, 0.6] },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) v.play().catch(() => {});
    else v.pause();
  };

  const toggleSound = () => {
    const v = video.current;
    if (!v) return;
    v.muted = !v.muted;
    setMuted(v.muted);
    if (!v.muted && v.paused) v.play().catch(() => {});
  };

  return (
    <div
      ref={box}
      className="relative aspect-[9/16] w-full overflow-hidden rounded-[1.25rem] bg-[#04224B] shadow-lg ring-1 ring-black/10"
    >
      {near && (
        <video
          ref={video}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
          onClick={toggle}
          onPlay={() => setPaused(false)}
          onPause={() => setPaused(true)}
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setProgress(v.currentTime / v.duration);
          }}
          className="absolute inset-0 h-full w-full cursor-pointer object-cover"
        />
      )}

      {/* Top: progress bar + account header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/55 to-transparent px-2.5 pt-2.5 pb-10">
        <div className="h-[3px] overflow-hidden rounded-full bg-white/35">
          <div
            className="h-full rounded-full bg-white"
            style={{ width: `${Math.round(progress * 1000) / 10}%` }}
          />
        </div>
        <div className="mt-2 flex items-center gap-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-[#feda75] via-[#d62976] to-[#4f5bd5] p-[2px]">
            <span className="grid size-full place-items-center overflow-hidden rounded-full bg-white">
              <Image src={logo} alt="" sizes="32px" className="h-auto w-[80%]" />
            </span>
          </span>
          <span className="truncate text-[13px] font-semibold text-white drop-shadow">
            tripcelona
          </span>
          {date && <span className="shrink-0 text-[12px] text-white/75 drop-shadow">{date}</span>}
          {near && (
            <button
              type="button"
              onClick={toggleSound}
              aria-label={muted ? "Activar sonido" : "Silenciar"}
              className="pointer-events-auto ml-auto grid size-7 shrink-0 place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm"
            >
              <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden="true">
                <path d="M3 9v6h4l5 4V5L7 9H3z" />
                {muted ? (
                  <path
                    d="M16 9l5 6M21 9l-5 6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                ) : (
                  <path
                    d="M16 8.5a4.5 4.5 0 010 7M18.5 6a8 8 0 010 12"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Paused: play icon */}
      {near && paused && (
        <span className="pointer-events-none absolute inset-0 grid place-items-center">
          <span className="grid size-14 place-items-center rounded-full bg-black/35 text-white backdrop-blur-sm">
            <svg viewBox="0 0 24 24" className="ml-1 size-7" fill="currentColor" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
        </span>
      )}

      {/* Bottom caption */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent px-3 pt-10 pb-3">
        <p className="line-clamp-2 text-[13px] leading-snug font-medium text-white drop-shadow">
          {label}
        </p>
      </div>
    </div>
  );
}
