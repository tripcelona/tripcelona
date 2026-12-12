import { TRIP_VIDEOS } from "@/lib/tours/trip-videos";
import type { Locale } from "@/lib/i18n/config";
import { LazyVideo } from "./lazy-video";

/** Product page section right after the reviews: videos of the last time this trip ran. */
export function TripVideos({ slug, locale }: { slug: string; locale: Locale }) {
  const entry = TRIP_VIDEOS[slug];
  if (!entry || entry.videos.length === 0) return null;
  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="container-detail scroll-mt-24 py-16"
    >
      <h2
        id="videos-heading"
        className="text-2xl font-semibold tracking-tight text-primary md:text-3xl"
      >
        {entry.title[locale]}
      </h2>
      <ul
        className={
          entry.videos.length === 1
            ? "mt-8 grid max-w-sm"
            : entry.videos.length === 2
              ? "mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:gap-4"
              : entry.videos.length === 3
                ? "mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4"
                : "mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4"
        }
      >
        {entry.videos.map((v) => (
          <li key={v.src}>
            <LazyVideo src={v.src} poster={v.poster} label={v.label} />
          </li>
        ))}
      </ul>
    </section>
  );
}
