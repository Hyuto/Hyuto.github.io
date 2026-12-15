import type { BlogPosting, WithContext } from "schema-dts";
import { siteConfig } from "@/config/site";
import type { ResolvedPost } from "./content";

export function buildBlogPostingJsonLd(post: ResolvedPost): WithContext<BlogPosting> {
  const url = `${siteConfig.url}${post.permalink}`;

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    inLanguage: post.locale,
    keywords: post.tags.join(", "),
    url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    author: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: `${siteConfig.url}/about/`,
    },
    publisher: {
      "@type": "Person",
      name: siteConfig.author.name,
      url: `${siteConfig.url}/`,
    },
  };
}

export function serializeJsonLd(data: WithContext<BlogPosting>): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
