"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";

const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
const FALLBACK_DELAY_MS = 4500;
const LIVE_HOSTNAME = new URL(siteConfig.url).hostname;

export function DeferredGoogleAnalytics({ gaId }: { gaId: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    // Local previews and E2E tests serve the production build too; their visits must not be counted.
    if (window.location.hostname !== LIVE_HOSTNAME) return;

    let activated = false;
    const activate = () => {
      if (activated) return;
      activated = true;
      setEnabled(true);
    };

    for (const event of INTERACTION_EVENTS) {
      window.addEventListener(event, activate, { once: true, passive: true });
    }
    const timer = window.setTimeout(activate, FALLBACK_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      for (const event of INTERACTION_EVENTS) {
        window.removeEventListener(event, activate);
      }
    };
  }, []);

  if (!enabled) {
    return null;
  }

  return <GoogleAnalytics gaId={gaId} />;
}
