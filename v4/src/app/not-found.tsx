import { Home } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "404: Not Found",
};

export default function NotFoundPage() {
  return (
    <div className="flex flex-col gap-2 py-6">
      <h1 className="text-heading-strong font-sans text-[2.074rem] leading-[1.15] font-black tracking-tight sm:text-[2.488rem]">
        404: Not Found
      </h1>
      <p className="text-foreground text-base">You just hit a route that doesn&apos;t exist.</p>
      <div className="pt-2">
        <Link
          href="/"
          className="text-primary inline-flex min-h-11 items-center gap-2 font-sans text-sm no-underline hover:underline"
        >
          <Home className="size-4" aria-hidden="true" />
          Go back to the homepage
        </Link>
      </div>
    </div>
  );
}
