"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A vertical clip that downloads nothing (not even its poster) until the
 * visitor scrolls near it, so the product page stays fast on phones.
 */
export function LazyVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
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

  return (
    <div
      ref={ref}
      className="aspect-[9/16] w-full overflow-hidden rounded-2xl bg-[#04224B] ring-1 ring-secondary"
    >
      {near && (
        <video
          src={src}
          poster={poster}
          controls
          playsInline
          preload="none"
          aria-label={label}
          className="h-full w-full object-cover"
        />
      )}
    </div>
  );
}
