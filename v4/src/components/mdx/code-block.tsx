import { isValidElement, type ComponentProps, type ReactElement } from "react";
import { cn } from "@/lib/cn";
import { CopyCodeButton } from "./copy-code-button";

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

export function CodeBlock({ className, children, tabIndex, ...props }: PreProps) {
  const rawLanguage = getLanguage({ className, children, ...props });
  const languageLabel =
    rawLanguage && rawLanguage !== "text" && rawLanguage !== "plaintext" ? rawLanguage : null;

  return (
    <div
      data-code-block=""
      className="not-prose border-border bg-code-background my-6 overflow-hidden rounded-md border"
    >
      <div className="border-border text-muted-foreground flex items-center justify-between gap-2 border-b px-3 py-1.5 font-mono text-xs">
        <span>{languageLabel ? `$ ${languageLabel}` : "$ output"}</span>
        <CopyCodeButton />
      </div>
      <pre
        tabIndex={tabIndex ?? 0}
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
