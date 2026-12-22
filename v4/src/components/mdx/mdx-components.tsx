import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { BarChart, PieChart } from "./charts";
import { CodeBlock } from "./code-block";
import { OutputText } from "./output-text";
import { TabbedImages } from "./tabbed-images";

function MdxLink({ href = "", children, ...props }: ComponentProps<"a">) {
  const trimmed = href.trim();
  if (/^(?:javascript|data|vbscript):/i.test(trimmed)) {
    return <span>{children}</span>;
  }
  const isExternal = /^https?:\/\//i.test(trimmed);
  if (isExternal) {
    return (
      <a href={trimmed} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
      </a>
    );
  }
  if (trimmed.startsWith("#")) {
    return (
      <a href={trimmed} {...props}>
        {children}
      </a>
    );
  }
  return (
    <Link href={trimmed} {...props}>
      {children}
    </Link>
  );
}

function MdxImage({ src, alt = "", className, ...props }: ComponentProps<"img">) {
  const isInlineBadge = typeof src === "string" && src.includes("img.shields.io");
  if (isInlineBadge) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- external shields.io badge in MDX
      <img
        src={src}
        alt={alt}
        loading="lazy"
        className={
          className
            ? `inline-block align-middle ${className}`
            : "my-0 mr-2 inline-block align-middle"
        }
        {...props}
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- static exported MDX image rewritten by Velite
    <img
      src={src}
      alt={alt}
      loading="lazy"
      className={
        className ??
        "border-border bg-figure mx-auto my-6 block h-auto max-w-full rounded-md border"
      }
      {...props}
    />
  );
}

function NotebookOutput({ children }: { children?: ReactNode }) {
  return (
    <div
      role="group"
      aria-label="Cell output"
      data-notebook-output=""
      className="border-primary/50 my-6 flex flex-col gap-3 border-l-2 pl-4"
    >
      <span
        aria-hidden="true"
        className="text-muted-foreground font-sans text-xs leading-none font-semibold"
      >
        Output
      </span>
      {children}
    </div>
  );
}

function MdxTable({ children, ...props }: ComponentProps<"table">) {
  return (
    <div
      tabIndex={0}
      className="border-border my-6 w-full overflow-x-auto rounded-md border focus-visible:-outline-offset-2"
    >
      <table className="border-collapse" {...props}>
        {children}
      </table>
    </div>
  );
}

function MdxIframe({ title = "Embedded content", ...props }: ComponentProps<"iframe">) {
  return (
    <div className="border-border my-6 aspect-video w-full overflow-hidden rounded-md border">
      <iframe title={title} className="size-full border-0" loading="lazy" {...props} />
    </div>
  );
}

export const mdxComponents = {
  a: MdxLink,
  img: MdxImage,
  table: MdxTable,
  iframe: MdxIframe,
  pre: CodeBlock,
  NotebookOutput,
  OutputText,
  TabbedImages,
  BarChart,
  PieChart,
};
