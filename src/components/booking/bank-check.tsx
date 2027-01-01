"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";

/**
 * Shown after the customer comes back from Redsys while the bank's own answer
 * (the server-to-server notification) has not arrived yet. The page reloads
 * every 3 s; the "pay another way" box only appears once the bank confirms the
 * refusal, so nobody is sent to Stripe while Redsys might still charge them.
 */
export function BankCheck({ locale, nextHref }: { locale: Locale; nextHref: string }) {
  const t = createT(locale);
  const router = useRouter();
  useEffect(() => {
    const id = setTimeout(() => router.replace(nextHref, { scroll: false }), 3000);
    return () => clearTimeout(id);
  }, [router, nextHref]);
  return (
    <div
      className="mt-6 flex items-center gap-3 rounded-2xl bg-primary p-5 ring-1 ring-secondary ring-inset"
      aria-live="polite"
      data-testid="bank-check"
    >
      <Loader2 aria-hidden className="size-5 shrink-0 animate-spin text-brand-secondary" />
      <p className="text-primary">{t("Comprobando el pago con tu banco…")}</p>
    </div>
  );
}
