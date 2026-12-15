import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeKatex from "rehype-katex";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import { defineCollection, defineConfig, s } from "velite";
import {
  extractLocaleFromTranslationPath,
  extractSlugFromBlogPath,
  normalizeIsoDate,
  normalizeLocalizedText,
  parseTagString,
  validateTranslations,
} from "./src/lib/content-helpers";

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
    base: "/static/",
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
    remarkPlugins: [remarkGfm, remarkMath, remarkTabbedImages],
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
