"use server";

import { cookies } from "next/headers";
import { loadSharp } from "@/lib/media/sharp";
import { audit } from "@/lib/auth/audit";
import { assertStaff } from "@/lib/auth/staff";
import { ADMIN_LANG_COOKIE } from "@/lib/admin/i18n/translate";
import { createAdminClient } from "@/lib/supabase/admin";
import { backWith } from "./redirect";

const BACK = "/admin/cuenta";
const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"]);

/** "Mi cuenta": the signed-in member changes their own name, photo and admin language. */
export async function saveProfile(formData: FormData) {
  const staff = await assertStaff("any");
  const name = String(formData.get("name") ?? "").trim();
  if (name.length < 2 || name.length > 80)
    backWith(BACK, { error: "Escribe tu nombre (entre 2 y 80 caracteres)." });

  let avatar: string | null | undefined; // undefined = keep the current one
  if (formData.get("removePhoto") === "1") avatar = null;
  const file = formData.get("photo");
  if (file instanceof File && file.size > 0) {
    if (!TYPES.has(file.type))
      backWith(BACK, { error: "Formato no admitido: usa JPG, PNG, WebP, AVIF o GIF." });
    if (file.size > 10 * 1024 * 1024) backWith(BACK, { error: "La foto pesa más de 10 MB." });
    const sharp = await loadSharp();
    const input = Buffer.from(await file.arrayBuffer());
    if (!sharp) {
      // No sharp (Cloudflare Workers): keep the photo as sent, if it is small enough.
      if (input.length > 512 * 1024) backWith(BACK, { error: "La foto pesa más de 512 KB." });
      avatar = `data:${file.type};base64,${input.toString("base64")}`;
    } else {
      try {
        const out = await sharp(input, { failOn: "error" })
          .rotate()
          .resize(256, 256, { fit: "cover", position: "attention" })
          .webp({ quality: 80 })
          .toBuffer();
        avatar = `data:image/webp;base64,${out.toString("base64")}`;
      } catch {
        backWith(BACK, { error: "No se pudo leer la foto." });
      }
    }
  }

  // Service role, but only these two columns of the member's own row: never the role.
  const { error } = await createAdminClient()
    .from("profiles")
    .update({ full_name: name, ...(avatar !== undefined ? { avatar_url: avatar } : {}) })
    .eq("id", staff.id);
  if (error) backWith(BACK, { error: `No se pudo guardar: ${error.message}` });

  const lang = formData.get("lang");
  if (lang === "es" || lang === "en") {
    (await cookies()).set(ADMIN_LANG_COOKIE, lang, {
      path: "/admin",
      maxAge: 31536000,
      sameSite: "lax",
    });
  }
  await audit(staff.id, "account.profile.update", "profiles", staff.id, {
    photo: avatar === undefined ? "same" : avatar ? "new" : "removed",
  });
  backWith(BACK, { ok: "perfil" });
}
