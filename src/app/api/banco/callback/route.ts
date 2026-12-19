import { checkStaff } from "@/lib/auth/staff";
import { finishBankLink } from "@/lib/payments/bank-link";
import { siteUrl } from "@/lib/seo/site-url";

/**
 * The bank (through Enable Banking) sends the owner back here after they
 * logged in and allowed read access. Only an owner session may finish it.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const back = new URL("/admin/pagos", siteUrl());
  const check = await checkStaff("owner");
  if (check.status !== "ok") {
    back.searchParams.set(
      "error",
      "Entra en el admin como propietario y vuelve a conectar el banco.",
    );
    return Response.redirect(back, 303);
  }
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state") ?? "";
  if (!code) {
    back.searchParams.set(
      "error",
      `El banco no ha dado acceso${url.searchParams.get("error") ? ` (${url.searchParams.get("error")})` : ""}.`,
    );
    return Response.redirect(back, 303);
  }
  const result = await finishBankLink(code, state, check.staff.id);
  if (result.ok) back.searchParams.set("ok", "banco");
  else back.searchParams.set("error", result.error);
  return Response.redirect(back, 303);
}
