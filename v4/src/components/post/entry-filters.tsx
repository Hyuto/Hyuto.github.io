"use client";

import { X } from "lucide-react";
import { parseAsNativeArrayOf, parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { useEffect, useMemo, useRef } from "react";
import { Button } from "@/components/ui/button";
import { isLocale, LOCALES, LOCALE_SHORT_LABELS, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";
import { filterEntries, type ContentEntry } from "@/lib/entries";
import { PostCard } from "./post-card";

const LANG_STORAGE_KEY = "hyuto:lang";

const tagsParser = parseAsNativeArrayOf(parseAsString);
const langParser = parseAsStringLiteral(LOCALES);

export function EntryFilters({ entries }: { entries: readonly ContentEntry[] }) {
  const [tags, setTags] = useQueryState("tags", tagsParser);
  const [lang, setLang] = useQueryState("lang", langParser);
  const restoredRef = useRef(false);

  // Restore remembered language only when landing on `/` with no query parameters.
  useEffect(() => {
    if (restoredRef.current) return;
    restoredRef.current = true;

    if (typeof window === "undefined" || window.location.search !== "") {
      return;
    }

    try {
      const stored = window.localStorage.getItem(LANG_STORAGE_KEY);
      if (stored && isLocale(stored)) {
        void setLang(stored, { history: "replace" });
      }
    } catch {
      // Storage unavailable (private browsing / blocked storage)
    }
  }, [setLang]);

  function handleSelectLang(nextLang: Locale | null) {
    try {
      if (nextLang) {
        window.localStorage.setItem(LANG_STORAGE_KEY, nextLang);
      } else {
        window.localStorage.removeItem(LANG_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors; still update URL state
    }
    void setLang(nextLang);
  }

  function handleAddTag(tag: string) {
    if (tags.includes(tag)) return;
    void setTags([...tags, tag]);
  }

  function handleRemoveTag(tagToRemove: string) {
    const next = tags.filter((tag) => tag !== tagToRemove);
    void setTags(next.length > 0 ? next : null);
  }

  function handleClearAllTags() {
    void setTags(null);
  }

  const filteredEntries = useMemo(
    () => filterEntries(entries, { tags, lang }),
    [entries, tags, lang],
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter by language"
          className="flex flex-wrap items-center gap-2"
        >
          <Button
            type="button"
            variant={lang === null ? "default" : "outline"}
            size="sm"
            aria-pressed={lang === null}
            onClick={() => handleSelectLang(null)}
          >
            All
          </Button>
          {LOCALES.map((locale) => {
            const isSelected = lang === locale;
            return (
              <Button
                key={locale}
                type="button"
                variant={isSelected ? "default" : "outline"}
                size="sm"
                aria-pressed={isSelected}
                onClick={() => handleSelectLang(locale)}
              >
                {LOCALE_SHORT_LABELS[locale]}
              </Button>
            );
          })}
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap items-center gap-2" aria-label="Active tag filters">
            {tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => handleRemoveTag(tag)}
                aria-label={`Remove tag ${tag}`}
                className={cn(
                  "border-border bg-muted text-foreground hover:bg-accent inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-md border px-3 py-1.5 font-sans text-xs font-medium transition-colors",
                )}
              >
                <span>{tag}</span>
                <X className="text-muted-foreground size-3.5" aria-hidden="true" />
              </button>
            ))}
            <Button type="button" variant="ghost" size="sm" onClick={handleClearAllTags}>
              Clear all
            </Button>
          </div>
        ) : null}
      </div>

      {filteredEntries.length === 0 ? (
        <p className="text-muted-foreground py-10 text-center text-base">No blog posts.</p>
      ) : (
        <ol className="m-0 list-none space-y-8 p-0">
          {filteredEntries.map((entry) => (
            <li key={`${entry.kind}:${entry.slug}`}>
              <PostCard
                entry={entry}
                activeLang={lang}
                activeTags={tags}
                onTagClick={handleAddTag}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
