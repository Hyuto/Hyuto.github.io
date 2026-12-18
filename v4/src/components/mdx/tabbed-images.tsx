"use client";

import { Children, isValidElement, type ReactElement, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface TabImageItem {
  src: string;
  alt: string;
  id: string;
  width?: number;
  height?: number;
}

function toDimension(value: unknown): number | undefined {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function extractImages(children: ReactNode): TabImageItem[] {
  const items: TabImageItem[] = [];

  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const element = child as ReactElement<{
      src?: unknown;
      alt?: unknown;
      width?: unknown;
      height?: unknown;
      children?: ReactNode;
    }>;
    if (typeof element.props.src === "string" && element.props.src.length > 0) {
      const index = items.length;
      const alt =
        typeof element.props.alt === "string" && element.props.alt.trim().length > 0
          ? element.props.alt.trim()
          : `Image ${index + 1}`;
      items.push({
        src: element.props.src,
        alt,
        id: `tab-${index}`,
        width: toDimension(element.props.width),
        height: toDimension(element.props.height),
      });
    } else if (element.props.children) {
      items.push(...extractImages(element.props.children));
    }
  });

  return items;
}

export function TabbedImages({ children }: { children?: ReactNode }) {
  const images = extractImages(children);
  const firstImage = images[0];

  if (!firstImage) {
    return null;
  }

  return (
    <div className="not-prose my-6">
      <Tabs defaultValue={firstImage.id} className="items-center">
        <TabsList aria-label="Image views">
          {images.map((image) => (
            <TabsTrigger key={image.id} value={image.id}>
              {image.alt}
            </TabsTrigger>
          ))}
        </TabsList>
        {images.map((image) => (
          <TabsContent key={image.id} value={image.id} className="w-full">
            <figure className="m-0 flex flex-col items-center">
              {/* eslint-disable-next-line @next/next/no-img-element -- static exported MDX image rewritten by Velite */}
              <img
                src={image.src}
                alt={image.alt}
                width={image.width}
                height={image.height}
                loading="lazy"
                className="border-border mx-auto block h-auto max-w-full rounded-md border sm:max-w-[630px]"
              />
            </figure>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
