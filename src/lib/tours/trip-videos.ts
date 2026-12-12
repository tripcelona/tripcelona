import type { Locale } from "@/lib/i18n/config";

/**
 * Videos from the last time a trip ran, shown right after the reviews on
 * its product page (the "¿Hay nieve?" FAQ points here). Files live in
 * public/video/trips/<slug>/ as H.264 MP4 + JPG poster. A trip with no
 * videos shows no section.
 */
export type TripVideo = { src: string; poster: string; label: string };

export const TRIP_VIDEOS: Record<string, { title: Record<Locale, string>; videos: TripVideo[] }> = {
  "andorra-la-vella-mercado-de-navidad": {
    title: {
      es: "Así fue nuestra última excursión (8 de diciembre de 2026)",
      en: "Our last trip (8 December 2026)",
      fr: "Notre dernière excursion (8 décembre 2026)",
      ca: "Així va ser la nostra última excursió (8 de desembre de 2026)",
      it: "Così è andata la nostra ultima gita (8 dicembre 2026)",
    },
    videos: [
      {
        src: "/video/trips/andorra-la-vella-mercado-de-navidad/grandvalira-2026-12-08-1.mp4",
        poster: "/video/trips/andorra-la-vella-mercado-de-navidad/grandvalira-2026-12-08-1.jpg",
        label: "Grupo de Tripcelona en la nieve de Grandvalira, 8 de diciembre de 2026",
      },
      {
        src: "/video/trips/andorra-la-vella-mercado-de-navidad/grandvalira-2026-12-08-2.mp4",
        poster: "/video/trips/andorra-la-vella-mercado-de-navidad/grandvalira-2026-12-08-2.jpg",
        label: "El autocar subiendo a Grandvalira entre nieve, 8 de diciembre de 2026",
      },
      {
        src: "/video/trips/andorra-la-vella-mercado-de-navidad/grandvalira-2026-12-08-3.mp4",
        poster: "/video/trips/andorra-la-vella-mercado-de-navidad/grandvalira-2026-12-08-3.jpg",
        label: "Paseo por la nieve en Grandvalira, 8 de diciembre de 2026",
      },
    ],
  },
};
