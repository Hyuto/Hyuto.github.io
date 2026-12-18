import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import type { ResolvedShowcase } from "./content";

export function buildShowcaseMetadata(showcase: ResolvedShowcase): Metadata {
  return {
    title: showcase.title,
    description: showcase.description,
    alternates: {
      canonical: showcase.permalink,
    },
    openGraph: {
      type: "website",
      url: `${siteConfig.url}${showcase.permalink}`,
      title: `${showcase.title} | ${siteConfig.title}`,
      description: showcase.description,
      siteName: siteConfig.title,
    },
  };
}
