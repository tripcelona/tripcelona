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
      {/* Phones: swipeable row like Instagram stories; larger screens: grid. */}
      <ul
        className={
          "-mx-4 mt-8 flex snap-x snap-mandatory gap-3 scroll-px-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:overflow-visible sm:px-0 sm:pb-0 sm:gap-4 " +
          (entry.videos.length === 1
            ? "sm:max-w-sm"
            : entry.videos.length === 2
              ? "sm:max-w-2xl sm:grid-cols-2"
              : entry.videos.length === 3
                ? "sm:max-w-3xl sm:grid-cols-3"
                : "sm:grid-cols-4")
        }
      >
        {entry.videos.map((v) => (
          <li key={v.src} className="w-[68%] shrink-0 snap-start sm:w-auto">
            <LazyVideo src={v.src} poster={v.poster} label={v.label} date={entry.date?.[locale]} />
          </li>
        ))}
      </ul>
    </section>
  );
}
