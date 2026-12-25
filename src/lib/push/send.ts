import "server-only";
import webpush from "web-push";
import { canAccess, normaliseAccess, type Area } from "@/lib/auth/access";
import { appSecret } from "@/lib/email/config";
import { siteUrl } from "@/lib/seo/site-url";
import { createAdminClient } from "@/lib/supabase/admin";

export type PushMessage = {
  title: string;
  body: string;
  /** Opened when the notification is tapped (an admin path). */
  url?: string;
  /** Same tag replaces the earlier notification instead of stacking. */
  tag?: string;
};

/** VAPID keys from Vercel or Vault; null when push isn't set up. */
export async function vapidKeys() {
  const [publicKey, privateKey] = await Promise.all([
    appSecret("VAPID_PUBLIC_KEY"),
    appSecret("VAPID_PRIVATE_KEY"),
  ]);
  return publicKey && privateKey ? { publicKey, privateKey } : null;
}

type Row = { id: string; endpoint: string; p256dh: string; auth: string; user_id: string };

/**
 * Sends one notification to every device that turned notifications on, for
 * staff who may open `area` (owners always). Dead devices are forgotten.
 * Never throws: a push problem must not break a payment webhook.
 */
export async function pushToStaff(
  message: PushMessage,
  options: { area?: Area; userId?: string } = {},
): Promise<{ sent: number; failed: number }> {
  const result = { sent: 0, failed: 0 };
  try {
    const keys = await vapidKeys();
    if (!keys) return result;
    const db = createAdminClient();
    let query = db.from("push_subscriptions").select("id, endpoint, p256dh, auth, user_id");
    if (options.userId) query = query.eq("user_id", options.userId);
    const { data: subs } = await query;
    if (!subs?.length) return result;

    let rows: Row[] = subs;
    if (options.area) {
      const area = options.area;
      const { data: profiles } = await db
        .from("profiles")
        .select("id, role, admin_access")
        .in("id", [...new Set(subs.map((s) => s.user_id))]);
      const allowed = new Set(
        (profiles ?? [])
          .filter(
            (p) =>
              p.role &&
              canAccess(
                {
                  role: p.role,
                  access: p.role === "owner" ? [] : normaliseAccess(p.admin_access),
                },
                area,
              ),
          )
          .map((p) => p.id),
      );
      rows = subs.filter((s) => allowed.has(s.user_id));
    }

    const payload = JSON.stringify({
      title: message.title,
      body: message.body,
      url: new URL(message.url ?? "/admin", siteUrl()).pathname,
      tag: message.tag,
    });
    const vapid = {
      subject: siteUrl().replace(/^http:/, "https:"),
      publicKey: keys.publicKey,
      privateKey: keys.privateKey,
    };
    await Promise.all(
      rows.map(async (s) => {
        try {
          await webpush.sendNotification(
            { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
            payload,
            { vapidDetails: vapid, TTL: 24 * 3600, urgency: "high" },
          );
          result.sent++;
          await db
            .from("push_subscriptions")
            .update({ last_sent_at: new Date().toISOString() })
            .eq("id", s.id);
        } catch (error) {
          result.failed++;
          const status = (error as { statusCode?: number }).statusCode;
          // 404/410: the phone removed the app or turned notifications off.
          if (status === 404 || status === 410) {
            await db.from("push_subscriptions").delete().eq("id", s.id);
          } else {
            console.error("[push] send failed", status, (error as Error).message);
          }
        }
      }),
    );
  } catch (error) {
    console.error("[push] pushToStaff failed", error);
  }
  return result;
}
