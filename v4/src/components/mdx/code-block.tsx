"use client";

import { Check, Copy } from "lucide-react";
import { isValidElement, useRef, useState, type ComponentProps, type ReactElement } from "react";
import { cn } from "@/lib/cn";

type PreProps = ComponentProps<"pre"> & {
  "data-language"?: string;
};

function getLanguage(props: PreProps): string | null {
  if (typeof props["data-language"] === "string" && props["data-language"].length > 0) {
    return props["data-language"];
  }
  if (isValidElement(props.children)) {
    const child = props.children as ReactElement<{ "data-language"?: string; className?: string }>;
    if (
      typeof child.props["data-language"] === "string" &&
      child.props["data-language"].length > 0
    ) {
      return child.props["data-language"];
    }
    const match = /language-([^\s]+)/.exec(child.props.className ?? "");
    if (match?.[1]) {
      return match[1];
    }
  }
  return null;
}

export function CodeBlock({ className, children, ...props }: PreProps) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const rawLanguage = getLanguage({ className, children, ...props });
  const languageLabel =
    rawLanguage && rawLanguage !== "text" && rawLanguage !== "plaintext" ? rawLanguage : null;

  async function handleCopy() {
    const text = preRef.current?.textContent ?? "";
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable (non-secure context or denied permission)
    }
  }

  return (
    <div className="not-prose border-border bg-code-background my-6 overflow-hidden rounded-md border">
      <div className="border-border text-muted-foreground flex items-center justify-between gap-2 border-b px-3 py-1.5 font-mono text-xs">
        <span>{languageLabel ? `$ ${languageLabel}` : "$ output"}</span>
        <button
          type="button"
          onClick={() => {
            void handleCopy();
          }}
          aria-label={copied ? "Code copied" : "Copy code"}
          className="text-muted-foreground hover:bg-accent hover:text-foreground focus-visible:outline-ring inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-sm px-2 py-1 font-sans text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          {copied ? (
            <>
              <Check className="size-3.5" aria-hidden="true" />
              Copied
            </>
          ) : (
            <>
              <Copy className="size-3.5" aria-hidden="true" />
              Copy
            </>
          )}
        </button>
      </div>
      <pre
        ref={preRef}
        className={cn(
          "bg-code-background m-0 overflow-x-auto p-4 font-mono text-[0.875rem] leading-relaxed",
          className,
        )}
        {...props}
      >
        {children}
      </pre>
    </div>
  );
}
