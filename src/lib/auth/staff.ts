import "server-only";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canAccess, normaliseAccess, type Area } from "./access";

export type StaffRole = "owner" | "editor";
export type Staff = {
  id: string;
  email: string;
  name: string | null;
  role: StaffRole;
  avatar: string | null;
  /** Pages this member may open (ignored for owners, who open all). */
  access: Area[];
  /** Job picked in Equipo ("marketing", "atencion"...), for labels only. */
  title: string | null;
};

/** "owner", "any" member, or one admin area such as "reservas". */
export type StaffRequirement = StaffRole | "any" | Area;

type StaffCheck =
  | { status: "ok"; staff: Staff }
  | { status: "signed_out" }
  | { status: "mfa_required" }
  | { status: "no_role" }
  | { status: "forbidden"; staff: Staff };

/**
 * Server-side role check (US-24). Reads the user from the verified session,
 * the role from `profiles`, and requires the MFA level the user enrolled.
 */
export async function checkStaff(required: StaffRequirement = "any"): Promise<StaffCheck> {
  // Request-time only: keeps the auth client (which reads the clock) out of prerenders.
  await connection();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { status: "signed_out" };

  const { data: aal } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal && aal.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    return { status: "mfa_required" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name, avatar_url, admin_access, team_title")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile?.role) return { status: "no_role" };

  const staff: Staff = {
    id: user.id,
    email: user.email ?? "",
    name: profile.full_name,
    avatar: profile.avatar_url ?? null,
    role: profile.role,
    access: profile.role === "owner" ? [] : normaliseAccess(profile.admin_access),
    title: profile.team_title ?? null,
  };
  if (required === "owner" && staff.role !== "owner") return { status: "forbidden", staff };
  if (required !== "owner" && required !== "any" && required !== "editor") {
    if (!canAccess(staff, required)) return { status: "forbidden", staff };
  }
  return { status: "ok", staff };
}

/** For pages: redirects instead of rendering anything sensitive. */
export async function requireStaff(required: StaffRequirement = "any"): Promise<Staff> {
  const check = await checkStaff(required);
  switch (check.status) {
    case "ok":
      return check.staff;
    case "signed_out":
      redirect("/admin/login");
    case "mfa_required":
      redirect("/admin/verificar");
    case "no_role":
      redirect("/admin/sin-acceso");
    case "forbidden":
      redirect(
        required === "owner" ? "/admin?aviso=solo-propietario" : "/admin?aviso=sin-permiso",
      );
  }
}

export class AdminAccessError extends Error {}

/** For server actions: throws, so a forged POST never reaches the data. */
export async function assertStaff(required: StaffRequirement = "any"): Promise<Staff> {
  const check = await checkStaff(required);
  if (check.status !== "ok") throw new AdminAccessError(`Admin access denied: ${check.status}`);
  return check.staff;
}
