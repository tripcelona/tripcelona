import { NextResponse } from "next/server";
import { appSecret } from "@/lib/email/config";
import { syncBankTransfers, warnBankExpiry } from "@/lib/payments/bank-sync";

/**
 * Every 15 minutes (pg_cron job "banco-sync"): read the bank account and
 * confirm the bookings paid by transfer. It only calls the bank while a
 * transfer is awaited, and at most every few hours (bank limits). Needs
 * `Authorization: Bearer <CRON_SECRET>`.
 */
export async function GET(req: Request) {
  const secret = await appSecret("CRON_SECRET");
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`)
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const report = await syncBankTransfers();
  const warned = await warnBankExpiry();
  return NextResponse.json({ ...report, expiryWarned: warned });
}
