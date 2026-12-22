"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

const SCROLL_THRESHOLD_PX = 300;
/** Ignore tiny movements so the button does not flicker. */
const DIRECTION_THRESHOLD_PX = 8;
/** Keeps the button off the footer links. */
const FOOTER_CLEARANCE_PX = 180;

export function ScrollToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;

    // Shown only while scrolling up, so it never covers the text being read on the way down.
    function handleScroll() {
      const y = window.scrollY;
      const distanceToEnd = document.documentElement.scrollHeight - window.innerHeight - y;

      if (y <= SCROLL_THRESHOLD_PX || distanceToEnd < FOOTER_CLEARANCE_PX) {
        setVisible(false);
      } else if (Math.abs(y - lastY) < DIRECTION_THRESHOLD_PX) {
        return;
      } else {
        setVisible(y < lastY);
      }
      lastY = y;
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!visible) {
    return null;
  }

  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={scrollToTop}
      aria-label="Scroll to top"
      className="bg-popover fixed right-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 rounded-full shadow-md"
    >
      <ArrowUp className="size-5" aria-hidden="true" />
    </Button>
  );
}
