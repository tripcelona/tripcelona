import { stripLinks } from "@/lib/content/linked-text";
import { localizePath, type Locale } from "@/lib/i18n/config";
import type { SiteSettings } from "@/lib/settings";
import { site } from "@/lib/site";
import type { TourDetail } from "@/lib/tours/types";
import { siteUrl } from "./site-url";

type Json = Record<string, unknown>;

const ORG_ID = () => `${siteUrl()}/#organization`;

/** Registered company (footer + Aviso legal). No street address: online agency (owner 2026-12-05). */
export const LEGAL_ENTITY = { name: "Tripcelona S.L.", taxID: "B05917125" } as const;

/**
 * Google Business Profile page derived from its "leave a review" link (g.page/r/<id>/review),
 * so the knowledge-panel entity and the site are tied together in sameAs.
 */
export function businessProfileUrl(reviewUrl: string | null): string | null {
  const m = reviewUrl?.match(/^https:\/\/g\.page\/r\/([A-Za-z0-9_-]+)/);
  return m ? `https://g.page/r/${m[1]}` : null;
}

/** Brand entity for Google's knowledge panel and AI answers; contact data comes from Ajustes. */
export function organizationJsonLd(s: SiteSettings): Json {
  const gbp = businessProfileUrl(s.reviewUrl);
  const sameAs = [...Object.values(s.socials), ...(gbp ? [gbp] : [])];
  return {
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": ORG_ID(),
    name: site.name,
    legalName: LEGAL_ENTITY.name,
    taxID: LEGAL_ENTITY.taxID,
    url: siteUrl(),
    logo: `${siteUrl()}/brand/tripcelona-logo.png`,
    image: `${siteUrl()}/video/hero-poster-v3.jpg`,
    description: site.tagline,
    telephone: s.phoneDisplay.replace(/\s/g, ""),
    ...(s.email ? { email: s.email } : {}),
    areaServed: { "@type": "AdministrativeArea", name: "Cataluña" },
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function websiteJsonLd(locale: Locale): Json {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    url: `${siteUrl()}${localizePath("/", locale) === "/" ? "" : localizePath("/", locale)}`,
    inLanguage: locale,
    publisher: { "@id": ORG_ID() },
  };
}

/**
 * TouristTrip with one Offer per upcoming departure (FR-28). Also typed Product, the type
 * Google shows price snippets for. No ratings: none are real yet. A tour with no departure
 * stays a plain TouristTrip: Google rejects a Product without offers, review or rating.
 */
export function tourJsonLd(tour: TourDetail, locale: Locale): Json {
  const url = `${siteUrl()}${localizePath(`/excursiones/${tour.slug}`, locale)}`;
  return {
    "@context": "https://schema.org",
    "@type": tour.departures.length ? ["TouristTrip", "Product"] : "TouristTrip",
    name: tour.title,
    url,
    description: tour.seoDescription ?? tour.summary ?? undefined,
    image: tour.images.slice(0, 5).map((i) => i.url),
    touristType: "Grupos",
    itinerary: tour.itinerary.length
      ? {
          "@type": "ItemList",
          itemListElement: tour.itinerary.map((s, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: s.title,
          })),
        }
      : undefined,
    inLanguage: locale,
    brand: { "@type": "Brand", name: site.name },
    provider: { "@id": ORG_ID() },
    offers: tour.departures.length
      ? tour.departures.map((d) => ({
          "@type": "Offer",
          url,
          price: (d.priceCents / 100).toFixed(2),
          priceCurrency: "EUR",
          seller: { "@id": ORG_ID() },
          availability:
            d.status === "open" && d.seatsLeft > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/SoldOut",
          availabilityStarts: d.startsAt,
          inventoryLevel: { "@type": "QuantitativeValue", value: d.seatsLeft },
        }))
      : undefined,
  };
}

export function faqJsonLd(faqs: { question: string; answer: string }[]): Json | null {
  if (!faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: stripLinks(f.answer) },
    })),
  };
}

export function blogPostingJsonLd(
  post: {
    slug: string;
    title: string;
    excerpt: string | null;
    seoDescription: string | null;
    publishedAt: string | null;
    updatedAt: string;
    cover: { url: string } | null;
  },
  locale: Locale,
): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription ?? post.excerpt ?? undefined,
    datePublished: post.publishedAt ?? undefined,
    dateModified: post.updatedAt,
    image: post.cover ? [post.cover.url] : undefined,
    mainEntityOfPage: `${siteUrl()}${localizePath(`/blog/${post.slug}`, locale)}`,
    inLanguage: locale,
    author: { "@id": ORG_ID() },
    publisher: { "@id": ORG_ID() },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]): Json {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: `${siteUrl()}${it.path}`,
    })),
  };
}

/** Serialises for a <script type="application/ld+json">, escaping "<" so content can't close the tag. */
export function jsonLdScript(data: Json | Json[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
