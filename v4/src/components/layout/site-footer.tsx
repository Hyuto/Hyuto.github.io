import { Rss } from "lucide-react";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-border text-muted-foreground mt-10 border-t py-6 text-center text-sm">
      <div className="flex flex-col items-center justify-center gap-3">
        <p className="m-0 text-balance">
          <strong className="text-foreground font-bold">
            &copy; {year} {siteConfig.author.name.toLowerCase()}
          </strong>
          , v4 built with{" "}
          <a
            href="https://nextjs.org"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary decoration-primary/60 hover:decoration-primary underline underline-offset-4"
          >
            Next.js
          </a>{" "}
          <span className="whitespace-nowrap">
            and <span aria-label="love">&#x2764;</span>
          </span>
        </p>
        <a
          href="/rss.xml"
          className="text-primary hover:bg-accent inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 font-sans text-xs font-medium hover:underline"
        >
          <Rss className="size-3.5" aria-hidden="true" />
          RSS Feed
        </a>
      </div>
    </footer>
  );
}
