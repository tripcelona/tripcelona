import { describe, expect, it } from "vitest";
import { primaryNav, type NavItem } from "@/lib/site";

const all = (items: NavItem[]): NavItem[] =>
  items.flatMap((i) => [i, ...all(i.children ?? [])]);

describe("primary nav", () => {
  it("links straight to final pages, never to the /eventos redirect", () => {
    for (const item of all(primaryNav)) expect(item.href).not.toMatch(/^\/eventos/);
  });
});
