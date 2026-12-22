"use server";

import { z } from "zod";
import { audit } from "@/lib/auth/audit";
import { isArea, TEAM_ROLES, type Area } from "@/lib/auth/access";
import { assertStaff } from "@/lib/auth/staff";
import { createAdminClient } from "@/lib/supabase/admin";
import { backWith } from "./redirect";
import { grantStaff } from "./staff-admin";

const TEAM_KEYS = TEAM_ROLES.map((r) => r.key) as [string, ...string[]];

/**
 * Reads the role picker: "owner", one of the team jobs, or "none".
 * Team jobs become the "editor" DB role plus the ticked areas.
 */
function readAccess(form: FormData) {
  const role = String(form.get("role") ?? "");
  if (role === "owner") return { role: "owner" as const, title: null, areas: null };
  if (role === "none") return { role: "none" as const, title: null, areas: null };
  if (!TEAM_KEYS.includes(role)) return null;
  const areas = [...new Set(form.getAll("areas").map(String).filter(isArea))] as Area[];
  return { role: "editor" as const, title: role, areas };
}

const inviteSchema = z.object({
  email: z.email({ error: "Email no válido." }).trim(),
  fullName: z.string().trim().max(120).optional(),
});

export async function inviteStaff(form: FormData) {
  const owner = await assertStaff("owner");
  const parsed = inviteSchema.safeParse({
    email: form.get("email"),
    fullName: form.get("fullName") || undefined,
  });
  if (!parsed.success)
    backWith("/admin/equipo", {
      error: parsed.error.issues[0]?.message ?? "Revisa el formulario.",
    });
  const access = readAccess(form);
  if (!access || access.role === "none") backWith("/admin/equipo", { error: "Elige un rol." });
  if (access.role === "editor" && access.areas.length === 0)
    backWith("/admin/equipo", { error: "Marca al menos una pestaña." });
  try {
    const result = await grantStaff(parsed.data.email, access.role, {
      fullName: parsed.data.fullName,
    });
    const { error } = await createAdminClient()
      .from("profiles")
      .update({ admin_access: access.areas, team_title: access.title })
      .eq("id", result.userId);
    if (error) throw new Error(error.message);
    await audit(owner.id, "staff.grant", "profiles", result.userId, {
      role: access.role,
      title: access.title,
      areas: access.areas,
      invited: result.invited,
    });
  } catch (error) {
    backWith("/admin/equipo", { error: `No se pudo invitar: ${(error as Error).message}` });
  }
  backWith("/admin/equipo", { ok: "invitado" });
}

export async function setStaffRole(userId: string, form: FormData) {
  const owner = await assertStaff("owner");
  const access = readAccess(form);
  if (!access) backWith("/admin/equipo", { error: "Rol no válido." });
  if (userId === owner.id) backWith("/admin/equipo", { error: "No puedes cambiar tu propio rol." });
  if (access.role === "editor" && access.areas.length === 0)
    backWith("/admin/equipo", {
      error: "Marca al menos una pestaña, o elige «Quitar acceso».",
    });

  const db = createAdminClient();
  const { error } = await db
    .from("profiles")
    .update({
      role: access.role === "none" ? null : access.role,
      admin_access: access.areas,
      team_title: access.title,
    })
    .eq("id", userId);
  if (error) backWith("/admin/equipo", { error: error.message });
  if (access.role === "none") await db.auth.admin.signOut(userId).catch(() => undefined);
  await audit(owner.id, "staff.role", "profiles", userId, {
    role: access.role,
    title: access.title,
    areas: access.areas,
  });
  backWith("/admin/equipo", { ok: "rol" });
}
