import { describe, expect, it } from "vitest";
import { HOME_DEFAULTS } from "@/lib/site-content-shared";
import { en } from "@/lib/i18n/messages/en";
import { fr } from "@/lib/i18n/messages/fr";
import { ca } from "@/lib/i18n/messages/ca";
import { it as itMsgs } from "@/lib/i18n/messages/it";

// Meta descriptions must only name published trips (hidden 26/12: Aigüestortes, Núria).
const HIDDEN = /Aigüestortes|Núria/;

describe("SEO descriptions", () => {
  it("home default description names no hidden trip, in every language", () => {
    const es = HOME_DEFAULTS.seoDescription;
    expect(es).not.toMatch(HIDDEN);
    for (const dict of [en, fr, ca, itMsgs]) {
      const translated = (dict as Record<string, string>)[es];
      expect(translated).toBeTruthy();
      expect(translated).not.toMatch(HIDDEN);
      expect(translated.length).toBeLessThanOrEqual(160);
    }
  });
});
