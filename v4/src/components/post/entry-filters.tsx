"use client";

import { X } from "lucide-react";
import { parseAsNativeArrayOf, parseAsString, parseAsStringLiteral, useQueryState } from "nuqs";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { isLocale, LOCALES, LOCALE_SHORT_LABELS, type Locale } from "@/i18n/locales";
import { cn } from "@/lib/cn";
import { filterEntries, type ContentEntry } from "@/lib/entries";
import { PostCard } from "./post-card";

const LANG_STORAGE_KEY = "hyuto:lang";

const tagsParser = parseAsNativeArrayOf(parseAsString);
const langParser = parseAsStringLiteral(LOCALES);

interface QueryBridgeHandle {
  setTags: (value: string[] | null) => Promise<URLSearchParams>;
  setLang: (value: Locale | null) => Promise<URLSearchParams>;
}

/**
 * Isolates nuqs `useQueryState` (which reads `useSearchParams` and suspends during static export)
 * inside a tiny zero-DOM Suspense boundary so the visible entry list stays mounted in SSR HTML
 * without unmount/remount on hydration (preserving first-paint LCP).
 */
function FilterQueryBridge({
  onSync,
  onRegister,
}: {
  onSync: (tags: readonly string[], lang: Locale | null) => void;
  onRegister: (handle: QueryBridgeHandle) => void;
}) {
  const [urlTags, setUrlTags] = useQueryState("tags", tagsParser);
  const [urlLang, setUrlLang] = useQueryState("lang", langParser);
  const restoredRef = useRef(false);

  useEffect(() => {
    onRegister({
      setTags: (value) => setUrlTags(value),
      setLang: (value) => setUrlLang(value),
    });
  }, [onRegister, setUrlTags, setUrlLang]);

  useEffect(() => {
    onSync(urlTags, urlLang);
  }, [onSync, urlTags, urlLang]);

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
        void setUrlLang(stored, { history: "replace" });
      }
    } catch {
      // Storage unavailable (private browsing / blocked storage)
    }
  }, [setUrlLang]);

  return null;
}

export function EntryFilters({ entries }: { entries: readonly ContentEntry[] }) {
  const [tags, setTagsState] = useState<readonly string[]>([]);
  const [lang, setLangState] = useState<Locale | null>(null);
  const bridgeRef = useRef<QueryBridgeHandle | null>(null);

  const handleRegister = useCallback((handle: QueryBridgeHandle) => {
    bridgeRef.current = handle;
  }, []);

  const handleSync = useCallback((nextTags: readonly string[], nextLang: Locale | null) => {
    setTagsState(nextTags);
    setLangState(nextLang);
  }, []);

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
    setLangState(nextLang);
    void bridgeRef.current?.setLang(nextLang);
  }

  function handleAddTag(tag: string) {
    if (tags.includes(tag)) return;
    const next = [...tags, tag];
    setTagsState(next);
    void bridgeRef.current?.setTags(next);
  }

  function handleRemoveTag(tagToRemove: string) {
    const next = tags.filter((tag) => tag !== tagToRemove);
    setTagsState(next);
    void bridgeRef.current?.setTags(next.length > 0 ? next : null);
  }

  function handleClearAllTags() {
    setTagsState([]);
    void bridgeRef.current?.setTags(null);
  }

  const filteredEntries = filterEntries(entries, { tags, lang });

  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={null}>
        <FilterQueryBridge onSync={handleSync} onRegister={handleRegister} />
      </Suspense>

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
        <ol className="flex list-none flex-col gap-8 p-0">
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
