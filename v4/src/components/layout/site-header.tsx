"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/config/site";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const pathname = usePathname();
  const isRootPath = pathname === "/";

  return (
    <header className="mb-6 flex items-center justify-between gap-4 sm:mb-8">
      {isRootPath ? (
        <h1 className="text-heading-strong font-sans text-[2.25rem] leading-[1.1] font-black tracking-tight sm:text-[2.986rem]">
          <Link href="/" className="text-inherit no-underline hover:no-underline">
            {siteConfig.title}
          </Link>
        </h1>
      ) : (
        <Link
          href="/"
          className="tap-target text-primary font-sans text-[1.2rem] font-bold tracking-tight no-underline hover:underline"
        >
          {siteConfig.title}
        </Link>
      )}
      <ThemeToggle />
    </header>
  );
}
