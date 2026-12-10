"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

/**
 * Shared state of the site chrome (header drawer, language sheet and the
 * floating WhatsApp button). A modal registers itself here so the WhatsApp
 * button can step out of the way, and a page can say what it is about so the
 * pre-written WhatsApp message names it.
 */
export type WhatsAppTopic = { title: string; detail?: string };

type Chrome = {
  /** Id of the modal that is open right now, or null. */
  overlayId: string | null;
  setOverlay: (id: string | null) => void;
  topic: WhatsAppTopic | null;
  setTopic: (topic: WhatsAppTopic | null) => void;
};

const ChromeContext = createContext<Chrome>({
  overlayId: null,
  setOverlay: () => {},
  topic: null,
  setTopic: () => {},
});

export function SiteChromeProvider({ children }: { children: ReactNode }) {
  const [overlayId, setOverlay] = useState<string | null>(null);
  const [topic, setTopic] = useState<WhatsAppTopic | null>(null);
  const value = useMemo(() => ({ overlayId, setOverlay, topic, setTopic }), [overlayId, topic]);
  return <ChromeContext.Provider value={value}>{children}</ChromeContext.Provider>;
}

export const useSiteChrome = () => useContext(ChromeContext);
