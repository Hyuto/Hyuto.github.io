import { ArrowLeft, ArrowRight, Home } from "lucide-react";
import Link from "next/link";
import type { AdjacentPostLink } from "@/lib/content";

interface PostNavProps {
  previous?: AdjacentPostLink;
  next?: AdjacentPostLink;
}

export function PostNav({ previous, next }: PostNavProps) {
  return (
    <nav aria-label="Post navigation" className="space-y-4 font-sans text-sm">
      {previous || next ? (
        <ul className="m-0 flex list-none flex-col justify-between gap-4 p-0 sm:flex-row sm:items-start">
          <li className="m-0 sm:max-w-[48%]">
            {previous ? (
              <Link
                href={previous.permalink}
                rel="prev"
                className="text-primary inline-flex items-start gap-2 no-underline hover:underline"
              >
                <ArrowLeft className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{previous.title}</span>
              </Link>
            ) : null}
          </li>
          <li className="m-0 sm:ml-auto sm:max-w-[48%] sm:text-right">
            {next ? (
              <Link
                href={next.permalink}
                rel="next"
                className="text-primary inline-flex items-start gap-2 no-underline hover:underline"
              >
                <span>{next.title}</span>
                <ArrowRight className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              </Link>
            ) : null}
          </li>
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
