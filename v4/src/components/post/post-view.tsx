import { Tag } from "lucide-react";
import Link from "next/link";
import { Bio } from "@/components/layout/bio";
import { ScrollToTop } from "@/components/layout/scroll-to-top";
import { MdxContent } from "@/components/mdx/mdx-content";
import { Comments } from "@/components/post/comments";
import { LanguageSwitcher } from "@/components/post/language-switcher";
import { PostNav } from "@/components/post/post-nav";
import { TableOfContents } from "@/components/post/toc";
import { Separator } from "@/components/ui/separator";
import { getPostLocaleUrl } from "@/i18n/hreflang";
import type { AdjacentPostLink, ResolvedPost } from "@/lib/content";
import { formatPostDate } from "@/lib/date";
import { buildBlogPostingJsonLd, serializeJsonLd } from "@/lib/json-ld";

interface PostViewProps {
  post: ResolvedPost;
  previous?: AdjacentPostLink;
  next?: AdjacentPostLink;
}

export function PostView({ post, previous, next }: PostViewProps) {
  const jsonLd = serializeJsonLd(buildBlogPostingJsonLd(post));

  return (
    <div className="flex flex-col gap-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ScrollToTop />

      <article lang={post.locale} className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="text-heading-strong font-sans text-[2.074rem] leading-[1.15] font-black tracking-tight sm:text-[2.488rem]">
            {post.title}
          </h1>
          <p className="text-muted-foreground font-sans text-sm sm:text-base">
            <time dateTime={post.date}>{formatPostDate(post.date)}</time>
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <LanguageSwitcher
              label="Post languages"
              currentLocale={post.locale}
              availableLocales={post.availableLocales}
              getHref={(locale) => getPostLocaleUrl(post.slug, locale, post.originalLocale)}
            />
            <TableOfContents items={post.toc} />
          </div>
        </header>

        <MdxContent code={post.body} />

        {post.tags.length > 0 ? (
          <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-2 font-sans text-sm">
            <Tag className="size-4 shrink-0" aria-hidden="true" />
            <span className="sr-only">Tags:</span>
            {post.tags.map((tag, index) => (
              <span key={tag} className="inline-flex items-center">
                <Link
                  href={`/?tags=${encodeURIComponent(tag)}`}
                  className="tap-target text-primary decoration-primary/60 hover:decoration-primary underline underline-offset-4"
                >
                  {tag}
                </Link>
                {index + 1 < post.tags.length ? <span aria-hidden="true">,</span> : null}
              </span>
            ))}
          </div>
        ) : null}

        <Separator />

        <footer>
          <Bio />
        </footer>
      </article>

      <PostNav previous={previous} next={next} />

      <Separator />

      <Comments originalPermalink={post.originalPermalink} originalTitle={post.originalTitle} />
    </div>
  );
}
