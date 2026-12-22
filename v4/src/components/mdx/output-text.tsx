"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** Lines that fit the collapsed height (`max-h-80`), and characters per line on a 320px screen. */
const COLLAPSED_LINES = 15;
const NARROWEST_LINE = 36;

/**
 * Guess used until the real height is measured, which can be late because offscreen blocks skip
 * layout (`content-visibility`). It assumes the narrowest screen, so that every output that can
 * scroll is keyboard focusable from the start.
 */
function mayOverflow(lines: readonly string[]): boolean {
  const rows = lines.reduce(
    (total, line) => total + Math.max(1, Math.ceil(line.length / NARROWEST_LINE)),
    0,
  );
  return rows > COLLAPSED_LINES;
}

export function OutputText({ text }: { text: string }) {
  const lines = text.split("\n");
  const lineCount = lines.length;
  const preRef = useRef<HTMLPreElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(() => mayOverflow(lines));

  // Wrapping depends on the width, so short outputs with long lines can overflow too.
  useEffect(() => {
    const pre = preRef.current;
    if (!pre || expanded || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      setOverflows(pre.scrollHeight > pre.clientHeight + 1);
    });
    observer.observe(pre);
    return () => observer.disconnect();
  }, [expanded]);

  function handleToggle() {
    if (expanded) {
      // Return to the start of the output; otherwise collapsing strands the reader far below it.
      preRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    }
    setExpanded(!expanded);
  }

  return (
    <div className="not-prose">
      <pre
        ref={preRef}
        tabIndex={overflows && !expanded ? 0 : undefined}
        className={cn(
          "text-foreground font-mono text-[0.8125rem] leading-relaxed wrap-anywhere whitespace-pre-wrap focus-visible:-outline-offset-2",
          !expanded && "max-h-80 overflow-y-auto",
        )}
      >
        {text}
      </pre>
      {overflows ? (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={handleToggle}
          className="text-primary inline-flex min-h-11 cursor-pointer items-center font-sans text-xs font-medium hover:underline"
        >
          {expanded ? "Show less" : `Show all (${lineCount} ${lineCount === 1 ? "line" : "lines"})`}
        </button>
      ) : null}
    </div>
  );
}
