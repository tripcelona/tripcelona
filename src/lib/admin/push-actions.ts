"use server";

import { z } from "zod";
import { audit } from "@/lib/auth/audit";
import { assertStaff } from "@/lib/auth/staff";
import { pushToStaff } from "@/lib/push/send";
import { createAdminClient } from "@/lib/supabase/admin";

const subscriptionSchema = z.object({
  endpoint: z.string().url().startsWith("https://").max(2000),
  keys: z.object({ p256dh: z.string().min(1).max(500), auth: z.string().min(1).max(200) }),
});

export type PushActionResult = { ok: true } | { ok: false; error: string };

/** This phone said yes to notifications: remember it for this staff member. */
export async function savePushSubscription(
  subscription: unknown,
  userAgent: string,
): Promise<PushActionResult> {
  const staff = await assertStaff("reservas");
  const parsed = subscriptionSchema.safeParse(subscription);
  if (!parsed.success) return { ok: false, error: "Suscripción no válida." };
  const { endpoint, keys } = parsed.data;
  const { error } = await createAdminClient()
    .from("push_subscriptions")
    .upsert(
      {
        user_id: staff.id,
        endpoint,
        p256dh: keys.p256dh,
        auth: keys.auth,
        user_agent: userAgent.slice(0, 300),
      },
      { onConflict: "endpoint" },
    );
  if (error) return { ok: false, error: error.message };
  await audit(staff.id, "push.subscribe", "push_subscriptions", null, {
    device: userAgent.slice(0, 120),
  });
  return { ok: true };
}

/** Notifications turned off on this phone. */
export async function removePushSubscription(endpoint: string): Promise<PushActionResult> {
  const staff = await assertStaff("reservas");
  await createAdminClient()
    .from("push_subscriptions")
    .delete()
    .eq("endpoint", endpoint)
    .eq("user_id", staff.id);
  return { ok: true };
}

/** A sample notification to the member's own devices. */
export async function sendTestPush(): Promise<PushActionResult> {
  const staff = await assertStaff("reservas");
  const { sent } = await pushToStaff(
    {
      title: "Tripcelona · Nueva reserva (2 plazas)",
      body: "Prueba: así te llegará cada reserva pagada\nAndorra · sáb 3 ene\nVendidas 30 de 55 · quedan 25",
      url: "/admin/reservas",
      tag: "test",
    },
    { userId: staff.id },
  );
  return sent > 0 ? { ok: true } : { ok: false, error: "No se pudo enviar a este móvil." };
}
