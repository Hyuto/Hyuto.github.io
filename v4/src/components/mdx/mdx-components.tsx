import Link from "next/link";
import type { ComponentProps } from "react";
import { BarChart, PieChart } from "./charts";
import { CodeBlock } from "./code-block";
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
        "border-border mx-auto my-6 block h-auto max-w-full rounded-md border sm:max-w-[630px]"
      }
      {...props}
    />
  );
}

function MdxTable({ children, ...props }: ComponentProps<"table">) {
  return (
    <div tabIndex={0} className="my-6 w-full overflow-x-auto">
      <table className="w-full border-collapse" {...props}>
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
  TabbedImages,
  BarChart,
  PieChart,
};
