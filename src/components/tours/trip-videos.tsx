import { TRIP_VIDEOS } from "@/lib/tours/trip-videos";
import type { Locale } from "@/lib/i18n/config";
import { LazyVideo } from "./lazy-video";

/** Last section of the product page: videos of the last time this trip ran. */
export function TripVideos({ slug, locale }: { slug: string; locale: Locale }) {
  const entry = TRIP_VIDEOS[slug];
  if (!entry || entry.videos.length === 0) return null;
  return (
    <section
      id="videos"
      aria-labelledby="videos-heading"
      className="container-detail scroll-mt-24 border-t border-secondary py-16"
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
