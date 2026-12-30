/**
 * Trips taken off the site's lists (home, Ofertas, related trips, sitemap)
 * whose page still opens from its link. For a full departure that has not
 * travelled yet: archiving the tour instead would turn the link its
 * travellers already have into a 404.
 */
export const UNLISTED_TOURS: ReadonlySet<string> = new Set([
  // 3 Jan 2027, full. The 10 Jan trip is andorra-nieve-grandvalira-andorra-la-vella.
  "andorra-la-vella-mercado-de-navidad",
]);

export function listedTours<T extends { slug: string }>(tours: T[]): T[] {
  return tours.filter((t) => !UNLISTED_TOURS.has(t.slug));
}
