"use client";

import { List } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";

export interface TocItem {
  title: string;
  url: string;
  items?: TocItem[];
}

function flattenTocIds(items: readonly TocItem[]): string[] {
  const ids: string[] = [];
  for (const item of items) {
    if (item.url.startsWith("#")) {
      ids.push(item.url.slice(1));
    }
    if (item.items && item.items.length > 0) {
      ids.push(...flattenTocIds(item.items));
    }
  }
  return ids;
}

function TocList({
  items,
  activeId,
  onSelect,
  touch = false,
  depth = 0,
}: {
  items: readonly TocItem[];
  activeId: string | null;
  onSelect?: () => void;
  /** Finger-sized rows for the mobile sheet. */
  touch?: boolean;
  depth?: number;
}) {
  return (
    <ul className={cn("flex list-none flex-col gap-0.5 p-0", depth > 0 && "mt-0.5 pl-3")}>
      {items.map((item) => {
        const id = item.url.startsWith("#") ? item.url.slice(1) : item.url;
        const isActive = activeId === id;

        return (
          <li key={item.url}>
            <a
              href={item.url}
              onClick={onSelect}
              aria-current={isActive ? "location" : undefined}
              className={cn(
                "hover:text-primary flex items-center rounded-xs py-1 text-sm leading-snug no-underline transition-colors hover:underline",
                touch && "min-h-11",
                isActive ? "text-primary font-semibold" : "text-muted-foreground",
              )}
            >
              {item.title}
            </a>
            {item.items && item.items.length > 0 ? (
              <TocList
                items={item.items}
                activeId={activeId}
                onSelect={onSelect}
                touch={touch}
                depth={depth + 1}
              />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

export function TableOfContents({ items }: { items: readonly TocItem[] }) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string | null>(null);

  const ids = useMemo(() => flattenTocIds(items), [items]);

  useEffect(() => {
    if (ids.length === 0) return;

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const top = visible[0];
        if (top?.target.id) {
          setActiveId(top.target.id);
        }
      },
      { rootMargin: "0px 0px -75% 0px", threshold: 0 },
    );

    for (const element of elements) {
      observer.observe(element);
    }

    return () => observer.disconnect();
  }, [ids]);

  if (items.length === 0) {
    return null;
  }

  return (
    <>
      <div className="xl:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="outline" size="sm">
              <List className="size-4" aria-hidden="true" />
              On this page
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom">
            <SheetHeader>
              <SheetTitle>On this page</SheetTitle>
            </SheetHeader>
            <nav aria-label="Table of contents" className="-mx-5 -my-1 overflow-y-auto px-5 py-1">
              <TocList items={items} activeId={activeId} onSelect={() => setOpen(false)} touch />
            </nav>
          </SheetContent>
        </Sheet>
      </div>

      <aside
        aria-label="Table of contents"
        className="border-border fixed top-24 left-[calc(50%+22.5rem)] hidden max-h-[calc(100dvh-8rem)] w-56 overflow-y-auto border-l pr-1 pb-1 pl-4 font-sans xl:block"
      >
        <p className="text-heading mt-0 mb-3 text-xs font-bold tracking-wide">On this page</p>
        <TocList items={items} activeId={activeId} />
      </aside>
    </>
  );
}
