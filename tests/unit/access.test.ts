import { describe, expect, it } from "vitest";
import {
  AREAS,
  areaForPath,
  canAccess,
  LEGACY_EDITOR_AREAS,
  normaliseAccess,
  TEAM_ROLES,
  teamRoleLabel,
} from "@/lib/auth/access";

describe("admin access", () => {
  it("owners open every area", () => {
    for (const a of AREAS) expect(canAccess({ role: "owner", access: [] }, a.key)).toBe(true);
  });

  it("members open only their ticked areas", () => {
    const m = { role: "editor" as const, access: normaliseAccess(["reservas", "bogus"]) };
    expect(m.access).toEqual(["reservas"]);
    expect(canAccess(m, "reservas")).toBe(true);
    expect(canAccess(m, "analitica")).toBe(false);
  });

  it("old editors (no list yet) keep what they had", () => {
    expect(normaliseAccess(null)).toEqual(LEGACY_EDITOR_AREAS);
    expect(LEGACY_EDITOR_AREAS).not.toContain("reservas");
  });

  it("maps admin paths to areas", () => {
    expect(areaForPath("/admin")).toBeNull();
    expect(areaForPath("/admin/cuenta")).toBeNull();
    expect(areaForPath("/admin/reservas/123")).toBe("reservas");
    expect(areaForPath("/admin/billetes/TC-1")).toBe("reservas");
    expect(areaForPath("/admin/salidas/abc")).toBe("reservas");
    expect(areaForPath("/admin/blog")).toBe("blog");
    for (const p of ["ceo", "pagos", "equipo", "ajustes", "algo-nuevo"])
      expect(areaForPath(`/admin/${p}`)).toBe("owner");
  });

  it("every preset uses real areas and labels resolve", () => {
    const keys = new Set(AREAS.map((a) => a.key));
    for (const r of TEAM_ROLES) for (const a of r.areas) expect(keys.has(a)).toBe(true);
    expect(teamRoleLabel("owner", "marketing")).toBe("Propietario");
    expect(teamRoleLabel("editor", "marketing")).toBe("Marketing / anuncios");
    expect(teamRoleLabel("editor", null)).toBe("Editor");
  });
});
