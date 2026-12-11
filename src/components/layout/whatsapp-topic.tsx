"use client";

import { useEffect } from "react";
import { useSiteChrome } from "./site-chrome";

/**
 * Tells the floating WhatsApp button what the page is about, so the message it
 * opens is already written: the trip name and date on a trip page. Cleared on
 * unmount, so other pages fall back to the general message.
 */
export function WhatsAppTopic({ title, detail }: { title: string; detail?: string }) {
  const { setTopic } = useSiteChrome();
  useEffect(() => {
    setTopic({ title, detail });
    return () => setTopic(null);
  }, [title, detail, setTopic]);
  return null;
}
