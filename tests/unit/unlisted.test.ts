import { describe, expect, it } from "vitest";
import { footerColumns } from "@/lib/site";
import { listedTours, UNLISTED_TOURS } from "@/lib/tours/unlisted";

describe("unlisted tours", () => {
  it("drops unlisted trips and keeps the order of the rest", () => {
    const [hidden] = [...UNLISTED_TOURS];
    expect(listedTours([{ slug: "a" }, { slug: hidden }, { slug: "b" }])).toEqual([
      { slug: "a" },
      { slug: "b" },
    ]);
  });

  it("is not linked from the default footer", () => {
    const hrefs = footerColumns.flatMap((c) => c.links.map((l) => l.href));
    for (const slug of UNLISTED_TOURS) expect(hrefs).not.toContain(`/excursiones/${slug}`);
  });
});
