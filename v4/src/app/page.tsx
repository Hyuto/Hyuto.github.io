import type { Metadata } from "next";
import { Bio } from "@/components/layout/bio";
import { EntryFilters } from "@/components/post/entry-filters";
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
    <div className="flex flex-col gap-6">
      <Bio />
      <Separator />
      <EntryFilters entries={entries} />
    </div>
  );
}
