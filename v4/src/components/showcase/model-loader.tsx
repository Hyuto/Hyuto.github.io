"use client";

import { Loader2 } from "lucide-react";

interface ModelLoaderProps {
  visible?: boolean;
  progress?: number | null;
  message?: string;
}

export function ModelLoader({
  visible = true,
  progress = null,
  message = "Loading model",
}: ModelLoaderProps) {
  if (!visible) {
    return null;
  }

  const clamped = progress !== null ? Math.min(1, Math.max(0, progress)) : null;
  const label =
    clamped !== null ? `${message}\u2026 ${(clamped * 100).toFixed(2)}%` : `${message}\u2026`;

  return (
    <div
      role="status"
      aria-live="polite"
      className="bg-background/85 absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 rounded-lg p-6 text-center backdrop-blur-[2px]"
    >
      <Loader2 className="text-primary size-7 animate-spin" aria-hidden="true" />
      <p className="text-heading m-0 font-sans text-sm font-medium">{label}</p>
      {clamped !== null ? (
        <div className="bg-muted h-2 w-48 max-w-full overflow-hidden rounded-full">
          <div
            className="bg-primary h-full transition-[width] duration-150"
            style={{ width: `${(clamped * 100).toFixed(1)}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
