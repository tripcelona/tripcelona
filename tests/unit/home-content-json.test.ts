import { describe, expect, it } from "vitest";
import { homeFromValue, parseListJson, parsePairsJson } from "@/lib/site-content-shared";

describe("home editor JSON lists", () => {
  it("reads items with icons and skips empty rows", () => {
    const r = parsePairsJson(
      JSON.stringify([
        { title: "A", body: "a", icon: "snow" },
        { title: "", body: "" },
        { title: "B", body: "b|c", icon: "nope" },
      ]),
      "Motivo",
      [2, 8],
      true,
    );
    expect(r).toEqual({
      ok: true,
      value: [
        { title: "A", body: "a", icon: "snow" },
        { title: "B", body: "b|c" },
      ],
    });
  });
  it("rejects half-filled rows and wrong counts", () => {
    expect(parsePairsJson(JSON.stringify([{ title: "A", body: "" }]), "Paso", [1, 6]).ok).toBe(
      false,
    );
    expect(parsePairsJson(JSON.stringify([{ title: "A", body: "a" }]), "Paso", [3, 6]).ok).toBe(
      false,
    );
    expect(parseListJson(JSON.stringify(["x", "y"]), "Puntos", [1, 6])).toEqual({
      ok: true,
      value: ["x", "y"],
    });
  });
  it("keeps a picked icon when reading stored content", () => {
    const home = homeFromValue({
      reasons: [
        { title: "A", body: "a", icon: "sun" },
        { title: "B", body: "b" },
      ],
    });
    expect(home.reasons).toEqual([
      { title: "A", body: "a", icon: "sun" },
      { title: "B", body: "b" },
    ]);
  });
});
