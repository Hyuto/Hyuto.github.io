import { ArrowLeft, ArrowRight, Home } from "lucide-react";
import Link from "next/link";
import type { AdjacentPostLink } from "@/lib/content";

interface PostNavProps {
  previous?: AdjacentPostLink;
  next?: AdjacentPostLink;
}

export function PostNav({ previous, next }: PostNavProps) {
  return (
    <nav aria-label="Post navigation" className="flex flex-col gap-2 font-sans text-sm">
      {previous || next ? (
        <ul className="flex list-none flex-col justify-between gap-4 p-0 sm:flex-row sm:items-start">
          {previous ? (
            <li className="max-w-[85%] sm:max-w-[48%]">
              <Link
                href={previous.permalink}
                rel="prev"
                className="tap-target text-primary inline-flex items-start gap-2 no-underline hover:underline"
              >
                <ArrowLeft className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{previous.title}</span>
              </Link>
            </li>
          ) : null}
          {next ? (
            <li className="ml-auto max-w-[85%] text-right sm:max-w-[48%]">
              <Link
                href={next.permalink}
                rel="next"
                className="tap-target text-primary inline-flex items-start gap-2 no-underline hover:underline"
              >
                <span>{next.title}</span>
                <ArrowRight className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              </Link>
            </li>
          ) : null}
        </ul>
      ) : null}

      <div>
        <Link
          href="/"
          className="text-primary inline-flex min-h-11 items-center gap-2 no-underline hover:underline"
        >
          <Home className="size-4" aria-hidden="true" />
          Back to Home
        </Link>
      </div>
    </nav>
  );
}
