import { Tag } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { LOCALE_SHORT_LABELS, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";
import { formatPostDate } from "@/lib/date";
import { getEntryDisplayVersion, type ContentEntry } from "@/lib/entries";

interface PostCardProps {
  entry: ContentEntry;
  activeLang?: Locale | null;
  activeTags?: readonly string[];
  onTagClick?: (tag: string) => void;
}

export function PostCard({ entry, activeLang = null, activeTags = [], onTagClick }: PostCardProps) {
  const display = getEntryDisplayVersion(entry, activeLang);
  const activeTagSet = new Set(activeTags.map((tag) => tag.toLowerCase()));

  return (
    <article className="flex flex-col gap-2">
      <header className="flex flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          {entry.kind === "showcase" ? <Badge>Showcase</Badge> : null}
          {entry.locales.map((locale) => (
            <Badge key={locale} variant="outline">
              {LOCALE_SHORT_LABELS[locale]}
            </Badge>
          ))}
          <time
            dateTime={entry.date}
            className="text-muted-foreground font-sans text-xs sm:text-sm"
          >
            {formatPostDate(entry.date)}
          </time>
        </div>
        <h2 className="font-sans text-[1.44rem] leading-[1.2] font-bold tracking-tight sm:text-[1.728rem]">
          <Link
            href={display.url}
            className="tap-target text-primary inline-block no-underline hover:underline"
          >
            {display.title}
          </Link>
        </h2>
      </header>

      <p className="text-foreground text-sm leading-relaxed sm:text-base">{display.description}</p>

      {entry.tags.length > 0 ? (
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-2 gap-y-2 font-sans text-xs">
          <Tag className="size-3.5 shrink-0" aria-hidden="true" />
          <span className="sr-only">Tags:</span>
          {entry.tags.map((tag, index) => {
            const isActive = activeTagSet.has(tag.toLowerCase());
            return (
              <span key={tag} className="inline-flex items-center">
                {onTagClick ? (
                  <button
                    type="button"
                    onClick={() => onTagClick(tag)}
                    aria-pressed={isActive}
                    className={cn(
                      "tap-target hover:text-primary cursor-pointer rounded-xs px-0.5 py-1 text-left transition-colors hover:underline",
                      isActive ? "text-primary font-semibold underline" : "text-muted-foreground",
                    )}
                  >
                    {tag}
                  </button>
                ) : (
                  <Link
                    href={`/?tags=${encodeURIComponent(tag)}`}
                    className="tap-target text-muted-foreground hover:text-primary rounded-xs px-0.5 py-1 hover:underline"
                  >
                    {tag}
                  </Link>
                )}
                {index + 1 < entry.tags.length ? <span aria-hidden="true">,</span> : null}
              </span>
            );
          })}
        </div>
      ) : null}
    </article>
  );
}
