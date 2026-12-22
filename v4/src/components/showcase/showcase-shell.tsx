import { ExternalLink, Home } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";

interface ShowcaseShellProps {
  title: string;
  intro: ReactNode;
  sourceHref: string;
  sourceLabel?: string;
  children: ReactNode;
}

export function ShowcaseShell({
  title,
  intro,
  sourceHref,
  sourceLabel = "Source Code",
  children,
}: ShowcaseShellProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Badge>Showcase</Badge>
        <Link
          href="/"
          className="text-primary inline-flex min-h-11 items-center gap-1.5 font-sans text-sm no-underline hover:underline"
        >
          <Home className="size-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>

      <header className="flex flex-col gap-2">
        <h1 className="text-heading-strong font-sans text-[1.728rem] leading-[1.15] font-black tracking-tight sm:text-[2.488rem]">
          {title}
        </h1>
        <p className="text-foreground text-sm leading-relaxed sm:text-base">
          {intro}{" "}
          <a
            href={sourceHref}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary decoration-primary/60 hover:decoration-primary inline-flex items-center gap-1 font-sans font-semibold underline underline-offset-4"
          >
            {sourceLabel}
            <ExternalLink className="size-3.5" aria-hidden="true" />
          </a>
        </p>
      </header>

      <section aria-label={`${title} interactive demo`} className="w-full">
        {children}
      </section>
    </div>
  );
}
