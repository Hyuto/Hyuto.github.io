"use client";

import { GoogleAnalytics } from "@next/third-parties/google";
import { useEffect, useState } from "react";

const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
const FALLBACK_DELAY_MS = 4500;

export function DeferredGoogleAnalytics({ gaId }: { gaId: string }) {
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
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
