import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { readFile } from "node:fs/promises";
import { assets, defineCollection, defineConfig, getImageMetadata, s } from "velite";
import {
  extractLocaleFromTranslationPath,
  extractSlugFromBlogPath,
  normalizeIsoDate,
  normalizeLocalizedText,
  parseTagString,
  validateTranslations,
} from "./src/lib/content-helpers";
import { remarkNotebookOutput } from "./src/lib/remark-notebook-output";

interface MdxJsxAttribute {
  type?: string;
  name?: string;
  value?: unknown;
}

interface AstNode {
  type?: string;
  name?: string;
  attributes?: MdxJsxAttribute[];
  children?: AstNode[];
}

function remarkTabbedImages() {
  function visit(node: AstNode): void {
    if (
      node.type === "mdxJsxFlowElement" &&
      node.name === "div" &&
      Array.isArray(node.attributes)
    ) {
      const classAttr = node.attributes.find(
        (attr) => attr.type === "mdxJsxAttribute" && attr.name === "className",
      );
      if (typeof classAttr?.value === "string" && classAttr.value.split(/\s+/).includes("tabbed")) {
        node.name = "TabbedImages";
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  return (tree: AstNode) => {
    visit(tree);
  };
}

const ASSET_BASE_URL = "/static/";

interface ImageSize {
  width: number;
  height: number;
}

const imageSizeCache = new Map<string, Promise<ImageSize | null>>();

function readImageSize(sourcePath: string): Promise<ImageSize | null> {
  let cached = imageSizeCache.get(sourcePath);
  if (!cached) {
    cached = readFile(sourcePath)
      .then((buffer) => getImageMetadata(buffer))
      .then((metadata) => (metadata ? { width: metadata.width, height: metadata.height } : null));
    imageSizeCache.set(sourcePath, cached);
  }
  return cached;
}

interface MdastImageNode {
  type?: string;
  name?: string;
  url?: string;
  attributes?: MdxJsxAttribute[];
  data?: { hProperties?: Record<string, unknown> };
  children?: MdastImageNode[];
}

/**
 * Adds intrinsic `width`/`height` to post images so the browser reserves their space (no layout
 * shift). Runs after Velite's `remarkCopyLinkedFiles`, which has already rewritten relative image
 * URLs to `/static/<name>`; Velite's `assets` map resolves that name back to the source file.
 */
function remarkImageDimensions() {
  function resolveSource(url: unknown): string | undefined {
    if (typeof url !== "string" || !url.startsWith(ASSET_BASE_URL)) return undefined;
    const name = url.slice(ASSET_BASE_URL.length).split(/[?#]/)[0] ?? "";
    return assets.get(name);
  }

  function collect(node: MdastImageNode, tasks: Promise<void>[]): void {
    if (node.type === "image") {
      const source = resolveSource(node.url);
      if (source) {
        tasks.push(
          readImageSize(source).then((size) => {
            if (!size) return;
            node.data = {
              ...node.data,
              hProperties: { ...node.data?.hProperties, width: size.width, height: size.height },
            };
          }),
        );
      }
    } else if (
      (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") &&
      node.name === "img" &&
      Array.isArray(node.attributes)
    ) {
      const attributes = node.attributes;
      const srcAttr = attributes.find(
        (attr) => attr.type === "mdxJsxAttribute" && attr.name === "src",
      );
      const hasSize = attributes.some((attr) => attr.name === "width" || attr.name === "height");
      const source = hasSize ? undefined : resolveSource(srcAttr?.value);
      if (source) {
        tasks.push(
          readImageSize(source).then((size) => {
            if (!size) return;
            attributes.push(
              { type: "mdxJsxAttribute", name: "width", value: String(size.width) },
              { type: "mdxJsxAttribute", name: "height", value: String(size.height) },
            );
          }),
        );
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        collect(child, tasks);
      }
    }
  }

  return async (tree: MdastImageNode) => {
    const tasks: Promise<void>[] = [];
    collect(tree, tasks);
    await Promise.all(tasks);
  };
}

interface HastNode {
  type?: string;
  properties?: {
    className?: string[] | string;
    tabIndex?: number;
  };
  children?: HastNode[];
}

function rehypeKatexFocusable() {
  function visit(node: HastNode): void {
    const className = node.properties?.className;
    const isKatexDisplay = Array.isArray(className)
      ? className.includes("katex-display")
      : typeof className === "string" && className.split(/\s+/).includes("katex-display");

    if (node.type === "element" && isKatexDisplay && node.properties) {
      node.properties.tabIndex = 0;
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  return (tree: HastNode) => {
    visit(tree);
  };
}

const localizedTextSchema = s
  .union([
    s.string().min(1),
    s
      .object({
        en: s.string().min(1).optional(),
        id: s.string().min(1).optional(),
      })
      .strict(),
  ])
  .transform((value) => normalizeLocalizedText(value, "localizedText"));

const posts = defineCollection({
  name: "Post",
  pattern: "blog/*/index.mdx",
  schema: s
    .object({
      title: s.string().min(1),
      date: s.string().transform((raw) => normalizeIsoDate(raw)),
      description: s.string().min(1),
      lang: s.enum(["id", "en"]),
      tags: s.string().transform((raw) => parseTagString(raw)),
      path: s.path(),
      toc: s.toc({ maxDepth: 2 }),
      body: s.mdx(),
    })
    .transform((data) => {
      const slug = extractSlugFromBlogPath(data.path);
      return {
        ...data,
        slug,
        permalink: `/blog/${slug}/`,
      };
    }),
});

const translations = defineCollection({
  name: "PostTranslation",
  pattern: "blog/*/index.*.mdx",
  schema: s
    .object({
      title: s.string().min(1),
      description: s.string().min(1),
      path: s.path(),
      toc: s.toc({ maxDepth: 2 }),
      body: s.mdx(),
    })
    .strict()
    .transform((data) => {
      const slug = extractSlugFromBlogPath(data.path);
      const locale = extractLocaleFromTranslationPath(data.path);
      return {
        ...data,
        slug,
        locale,
        permalink: `/blog/${slug}/${locale}/`,
      };
    }),
});

const showcases = defineCollection({
  name: "Showcase",
  pattern: "showcase/*.json",
  schema: s
    .object({
      slug: s.string().min(1),
      date: s.string().transform((raw) => normalizeIsoDate(raw)),
      tags: s
        .array(s.string().min(1))
        .transform((tags) =>
          Array.from(new Set(tags.map((tag) => tag.trim()))).sort((a, b) => a.localeCompare(b)),
        ),
      title: localizedTextSchema,
      description: localizedTextSchema,
    })
    .strict()
    .transform((data) => ({
      ...data,
      permalink: `/showcase/${data.slug}/`,
    })),
});

export default defineConfig({
  root: "content",
  strict: true,
  output: {
    data: ".velite",
    assets: "public/static",
    base: ASSET_BASE_URL,
    name: "[name]-[hash:6].[ext]",
    clean: true,
  },
  collections: {
    posts,
    translations,
    showcases,
  },
  mdx: {
    gfm: true,
    copyLinkedFiles: true,
    remarkPlugins: [
      remarkGfm,
      remarkMath,
      remarkTabbedImages,
      remarkImageDimensions,
      remarkNotebookOutput,
    ],
    rehypePlugins: [
      rehypeSlug,
      [rehypeAutolinkHeadings, { behavior: "wrap" }],
      rehypeKatex,
      rehypeKatexFocusable,
      [
        rehypePrettyCode,
        {
          theme: {
            light: "github-light-high-contrast",
            dark: "github-dark-high-contrast",
          },
          keepBackground: false,
        },
      ],
    ],
  },
  prepare({ posts: allPosts, translations: allTranslations }) {
    validateTranslations(allPosts, allTranslations);
  },
});
