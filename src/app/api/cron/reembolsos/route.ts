import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { appSecret } from "@/lib/email/config";
import { audit } from "@/lib/auth/audit";
import { refundBooking } from "@/lib/payments/service";
import { createAdminClient } from "@/lib/supabase/admin";
import { TOURS_TAG } from "@/lib/tours/queries";

type RefundRequest = {
  id: string;
  booking_id: string;
  notify: boolean;
  release_seats: boolean;
};

/**
 * Run the refunds queued in `refund_requests` (inserted by SQL). Lets a
 * refund go through the gateway without the admin button, and without the
 * cancellation email when `notify` is false (e.g. a goodwill refund).
 * Needs `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(req: Request) {
  const secret = await appSecret("CRON_SECRET");
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  // Not in the generated types yet.
  const db = createAdminClient() as unknown as {
    from: (t: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  };
  const { data } = await db
    .from("refund_requests")
    .select("id, booking_id, notify, release_seats")
    .eq("status", "pending")
    .order("requested_at")
    .limit(10);
  const rows = (data ?? []) as RefundRequest[];

  const done: { id: string; ok: boolean; error?: string }[] = [];
  for (const r of rows) {
    // Claim the row first so a second call never refunds twice.
    const { data: claimed } = await db
      .from("refund_requests")
      .update({ status: "failed", result: { error: "in_progress" } })
      .eq("id", r.id)
      .eq("status", "pending")
      .select("id");
    if (!claimed?.length) continue;

    const result = await refundBooking(r.booking_id, {
      releaseSeats: r.release_seats,
      notify: r.notify,
      scope: "booking",
    });
    await db
      .from("refund_requests")
      .update({ status: result.ok ? "done" : "failed", result, done_at: new Date().toISOString() })
      .eq("id", r.id);
    await audit(null, "booking.refund_queued", "bookings", r.booking_id, result);
    done.push({ id: r.id, ...result });
  }
  // updateTag only works in server actions; a route handler revalidates.
  if (done.length) revalidateTag(TOURS_TAG, "max");
  return NextResponse.json({ processed: done });
}
