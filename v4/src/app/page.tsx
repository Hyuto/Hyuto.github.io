import type { Metadata } from "next";
import { Suspense } from "react";
import { Bio } from "@/components/layout/bio";
import { EntryFilters } from "@/components/post/entry-filters";
import { PostCard } from "@/components/post/post-card";
import { Separator } from "@/components/ui/separator";
import { siteConfig } from "@/config/site";
import { getAllEntries } from "@/lib/content";

export const metadata: Metadata = {
  title: "All posts",
  description: siteConfig.description,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/`,
    title: `All posts | ${siteConfig.title}`,
    description: siteConfig.description,
    siteName: siteConfig.title,
  },
};

export default function HomePage() {
  const entries = getAllEntries();

  return (
    <div className="space-y-8">
      <Bio />
      <Separator />
      <Suspense
        fallback={
          <ol className="m-0 list-none space-y-8 p-0">
            {entries.map((entry) => (
              <li key={`${entry.kind}:${entry.slug}`}>
                <PostCard entry={entry} />
              </li>
            ))}
          </ol>
        }
      >
        <EntryFilters entries={entries} />
      </Suspense>
    </div>
  );
}
