import { describe, expect, it } from "vitest";
import { businessProfileUrl, organizationJsonLd } from "@/lib/seo/json-ld";
import type { SiteSettings } from "@/lib/settings";

const settings = (over: Partial<SiteSettings> = {}) =>
  ({
    phoneDisplay: "+34 600 00 00 00",
    email: "x@example.com",
    socials: { instagram: "https://www.instagram.com/tripcelona/" },
    reviewUrl: "https://g.page/r/CVqDM0plqVneEBM/review",
    ...over,
  }) as unknown as SiteSettings;

describe("organizationJsonLd", () => {
  it("names the registered company and links the Google Business Profile", () => {
    const j = organizationJsonLd(settings());
    expect(j).toMatchObject({ legalName: "Tripcelona S.L.", taxID: "B05917125" });
    expect(j.sameAs).toEqual([
      "https://www.instagram.com/tripcelona/",
      "https://g.page/r/CVqDM0plqVneEBM",
    ]);
    expect(j).not.toHaveProperty("address");
  });

  it("skips the profile link when the review URL is not a g.page link", () => {
    expect(businessProfileUrl(null)).toBeNull();
    expect(businessProfileUrl("https://example.com/review")).toBeNull();
    expect(organizationJsonLd(settings({ reviewUrl: null })).sameAs).toEqual([
      "https://www.instagram.com/tripcelona/",
    ]);
  });
});
