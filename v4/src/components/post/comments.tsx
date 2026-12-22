"use client";

import { DiscussionEmbed } from "disqus-react";
import { MessageSquare } from "lucide-react";
import { useTheme } from "next-themes";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

interface CommentsProps {
  originalPermalink: string;
  originalTitle: string;
}

export function Comments({ originalPermalink, originalTitle }: CommentsProps) {
  const [open, setOpen] = useState(false);
  const { resolvedTheme } = useTheme();

  return (
    <section aria-label="Comments" className="flex flex-col gap-6">
      <div className="flex justify-center">
        <Button
          type="button"
          variant="outline"
          aria-expanded={open}
          onClick={() => setOpen((prev) => !prev)}
        >
          <MessageSquare className="size-4" aria-hidden="true" />
          {open ? "Hide comments" : "Show comments"}
        </Button>
      </div>

      {open ? (
        <div className="border-border bg-background rounded-md border p-4">
          <DiscussionEmbed
            key={`${originalPermalink}:${resolvedTheme ?? "light"}`}
            shortname={siteConfig.disqus.shortname}
            config={{
              url: `${siteConfig.url}${originalPermalink}`,
              identifier: originalPermalink,
              title: originalTitle,
            }}
          />
        </div>
      ) : null}
    </section>
  );
}
