/** Reviews copied from the Google Business Profile (source "Google"): the only ones shown. */
export function isGoogleReview(r: { source: string }): boolean {
  return /google/i.test(r.source);
}

/** Drops reviews whose text repeats an earlier one (same words, ignoring case and spacing). */
export function uniqueReviews<T extends { text: string }>(reviews: T[]): T[] {
  const seen = new Set<string>();
  return reviews.filter((r) => {
    const key = r.text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Average rating (one decimal, like Google shows it) and number of reviews. */
export function ratingSummary(reviews: { rating: number | null }[]): {
  rating: number;
  count: number;
} {
  const rated = reviews.filter((r) => r.rating != null);
  const avg = rated.length ? rated.reduce((s, r) => s + r.rating!, 0) / rated.length : 0;
  return { rating: Math.round(avg * 10) / 10, count: reviews.length };
}

/**
 * Three reviews for the cards above the slider: the ones marked "featured"
 * first (one per trip when possible), then the longest. The rest go in the slider.
 */
export function pickFeatured<
  T extends { id: string; featured: boolean; text: string; tourId: string | null },
>(reviews: T[], n = 3): { featured: T[]; rest: T[] } {
  const byLength = [...reviews].sort((a, b) => b.text.length - a.text.length);
  const marked = byLength.filter((r) => r.featured);
  const picked: T[] = [];
  const trips = new Set<string | null>();
  for (const r of marked) {
    if (picked.length < n && !trips.has(r.tourId)) {
      picked.push(r);
      trips.add(r.tourId);
    }
  }
  for (const r of [...marked, ...byLength]) {
    if (picked.length >= n) break;
    if (!picked.includes(r)) picked.push(r);
  }
  const ids = new Set(picked.map((r) => r.id));
  return { featured: picked, rest: reviews.filter((r) => !ids.has(r.id)) };
}
