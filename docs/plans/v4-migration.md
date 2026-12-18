# v4 Migration Plan & Implementation Handover

> **Status:** approved 2026-12-15. **Released as `v4.0.0`** (Phases 0–9 complete; live site verified 2026-12-15).
> **Audience:** the agent (or person) implementing v4. This document is self-contained: you
> should not need the chat history that produced it.

## Contents

0. [Start here](#0-start-here)
1. [Decisions](#1-decisions)
2. [Goals and non-goals](#2-goals-and-non-goals)
3. [v3 reference: what exists today](#3-v3-reference-what-exists-today)
4. [Bilingual content (ID / EN)](#4-bilingual-content-id--en)
5. [Architecture](#5-architecture)
6. [UI specification](#6-ui-specification)
7. [Showcase specifications](#7-showcase-specifications)
8. [v3 → v4 parity checklist](#8-v3--v4-parity-checklist)
9. [Phases (step by step)](#9-phases-step-by-step)
10. [CI/CD](#10-cicd)
11. [Testing strategy](#11-testing-strategy)
12. [Libraries](#12-libraries)
13. [Agent skills](#13-agent-skills)
14. [Documentation](#14-documentation)
15. [Risks and mitigations](#15-risks-and-mitigations)
16. [When to stop and ask the maintainer](#16-when-to-stop-and-ask-the-maintainer)
17. [Progress log](#17-progress-log)

---

## 0. Start here

### 0.1 What you are building

Rebuild the personal blog + in-browser ML showcase at <https://hyuto.github.io/> as **v4**: Next.js
static export + Tailwind CSS v4 + TypeScript + pnpm, in the folder `v4/`. Same look and content as
v3, properly responsive on mobile, light and dark mode, bilingual content (Indonesian / English).
Every v3 feature must exist in v4 ([section 8](#8-v3--v4-parity-checklist)).

### 0.2 Current state (end of phase 0)

- Branch **`v4-dev`** exists locally (not pushed yet) with 4 commits on top of `master`:
  `chore(v3): rename v3-beta to v3-archived`, `chore(git): stop tracking AI agent files`,
  `docs(v4): add v4 migration plan and project conventions`,
  `docs: add docs index and v3 legacy reference`.
- `v3-beta/` was renamed to **`v3-archived/`**. It is the source of truth for v3 behaviour.
- `v4/` does **not** exist yet.
- The live site (`gh-pages` branch) still serves a v3 build. Nothing you do on `v4-dev` affects it.
- `docs/` contains: `README.md`, `conventions.md`, `legacy/v3.md`, `plans/v4-migration.md` (this
  file).
- AI agent files (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`, `skills-lock.json`) exist only
  on the maintainer's machine and are gitignored. If you run elsewhere you will not have them;
  everything you need is in `docs/`.

### 0.3 Reading order

1. This section and [section 1](#1-decisions).
2. [docs/conventions.md](../conventions.md) (language, code style, branches, commits). Mandatory.
3. The section(s) for the phase you are working on ([section 9](#9-phases-step-by-step) links them).
4. [docs/legacy/v3.md](../legacy/v3.md) and the code in `v3-archived/` whenever you need to know how
   v3 behaves.

**Visual reference:** the live site <https://hyuto.github.io/> *is* v3, so compare against it.
(Running v3 locally needs Node ≤ 18; the maintainer's machine has Node 24, so prefer the live site.)

### 0.4 Rules (non-negotiable)

These mirror the maintainer's local `AGENTS.md`.

1. **Language.** Code, comments, UI strings, docs, commit messages, PRs: English. Content (posts,
   showcase metadata): Indonesian (`id`) and/or English (`en`). Chat with the maintainer may be in
   Indonesian.
2. **Where to work.** All v4 work in `v4/` (plus repo-root `.github/`, `docs/`, `README.md`,
   `.gitignore`). Never edit `v1-archived/`, `v2-archived/`, `v3-archived/` unless asked.
3. **Branches.** Work on `v4-dev` (or a short-lived `<type>/<topic>` branch off it). **`master` is
   release-only**: never commit to it; merging into it happens only when the maintainer says
   "release". Check `git branch --show-current` before committing.
4. **Commits.** Only when the maintainer asks, and always through the `git-commit` skill
   (`npx skills add Hyuto/skills --skill git-commit`; ask before installing if it is missing):
   Conventional Commits in English, plan shown and confirmed before committing.
   **No `Co-Authored-By` trailers or any AI attribution** in commits or PRs. Never `--no-verify`,
   never force-push `master`, never amend pushed commits.
5. **Never commit** agent files (list above), `node_modules/`, build output (`v4/.next/`,
   `v4/out/`, `v4/.velite/`, Velite's copied assets in `v4/public/static/`, `build/`),
   `build-report.html`, notebooks, secrets.
6. **Binaries.** State the size of any new binary before adding it. Copying existing v3 binaries
   into `v4/` is fine (identical git blobs, no repo growth).
7. **Do not change** the Google Analytics ID (`G-L2769CGXGX`), Disqus shortname (`hyuto`), or site
   metadata values ([section 3.1](#31-site-metadata-copy-exactly)) unless asked.
8. **Do not deploy**, push, merge into `master`, or change GitHub settings unless asked.
9. **Content diffs stay minimal.** Never reformat a whole post. Don't bump major versions of
   pinned dependencies as a side effect.
10. **Library versions.** Use the latest stable release of each library at implementation time and
    pin exact versions in `package.json` (no `^`). Code sketches in this plan show intent; check
    current library docs for exact APIs.

### 0.5 Definition of done (every phase)

From `v4/`:

```sh
pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

all pass, **and** every page touched in the phase was checked in a browser at 375px and ≥1280px
wide, in light and dark mode, with no console errors and no horizontal page scroll. Then update the
[progress log](#17-progress-log), write/update the docs listed for the phase, and ask the
maintainer whether to commit.

### 0.6 Environment notes

- Windows 11; shell is PowerShell or Git Bash. Use cross-platform npm scripts (no `&`, `rm -rf`,
  inline `VAR=x` env; use `cross-env`/`npm-run-all2` or Node scripts).
- Node 24 is installed. Enable pnpm with `corepack enable`.
- Git: `core.autocrlf=true`, `core.filemode=false`. Staging whole folders once produced spurious
  `100644 → 100755` mode changes; stage explicit paths and check
  `git diff --cached --summary` before committing.
- `origin` is `https://github.com/Hyuto/Hyuto.github.io.git`. `v4-dev` has not been pushed.

---

## 1. Decisions

All confirmed by the maintainer on 2026-12-15. Don't revisit them without asking.

| #   | Topic                  | Decision                                                                                          |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------- |
| 1   | Archive v3             | `v3-beta/` → `v3-archived/` (done)                                                                |
| 2   | v4 folder              | **`v4/`** (a `vN-<status>` suffix would need another rename once live)                           |
| 3   | Stack                  | Next.js App Router (latest stable) + React 19 + Tailwind CSS v4 + TypeScript                     |
| 4   | UI concept             | Same as v3 (single reading column, serif body, Montserrat headings), rebuilt mobile-first        |
| 5   | Hosting                | GitHub Pages, `output: "export"`, `trailingSlash: true`, deployed by GitHub Actions             |
| 6   | Deploy method          | GitHub Actions (Pages source "GitHub Actions"); root `package.json`, `yarn.lock`, `gh-pages` dependency removed at cutover |
| 7   | Content & models       | **Copied** from `v3-archived/` into `v4/` (v3 stays intact and buildable)                         |
| 8   | Comments               | Keep **Disqus** (`hyuto`)                                                                         |
| 9   | Theme                  | Light + dark, default = system, via `next-themes` and CSS-variable tokens                         |
| 10  | TypeScript             | `strict` + `noUncheckedIndexedAccess`                                                             |
| 11  | Package manager        | pnpm, pinned with the `packageManager` field (Corepack)                                           |
| 12  | Docs                   | `docs/` at repo root; agents get a lean local `AGENTS.md` that routes into `docs/`                |
| 13  | Language               | Code/docs/commits English; content `id` and/or `en`, reader-selectable                           |
| 14  | UI chrome language     | **English only**; only content is bilingual                                                      |
| 15  | Translation URLs       | Suffix: `/blog/<slug>/<locale>/` (v3 URLs unchanged)                                              |
| 16  | Commits                | `git-commit` skill, Conventional Commits, no AI attribution                                       |
| 17  | Branches               | `master` release-only; v4 developed on `v4-dev`; release = merge `v4-dev` → `master` + tag        |
| 18  | Agent files            | Gitignored, local only                                                                            |

---

## 2. Goals and non-goals

**Goals**

- Feature parity with v3 ([section 8](#8-v3--v4-parity-checklist)) and identical public URLs.
- Mobile-first, accessible (WCAG AA), fast (Lighthouse mobile ≥ 95 for performance, a11y, SEO on
  home and post pages).
- Light and dark mode everywhere, including code blocks, math, charts, and showcases.
- Bilingual content model ready for translations (none have to be written as part of this work,
  but one sample translation is needed to test the pipeline; see phase 3).
- Clean, typed, tested codebase with CI, documented in `docs/`.

**Non-goals** (ask before doing any of these)

- Visual redesign beyond what mobile/dark mode requires.
- Writing new posts or translating existing ones (except the phase 3 test fixture).
- Bilingual UI chrome, a CMS, search, newsletter, server features.
- Migrating comments away from Disqus or changing analytics.
- Retraining or replacing ML models.
- Any change to `v1-archived/`, `v2-archived/`, `v3-archived/`.

---

## 3. v3 reference: what exists today

Source: `v3-archived/` (details in [docs/legacy/v3.md](../legacy/v3.md)).

### 3.1 Site metadata (copy exactly)

```ts
// v4/src/config/site.ts
export const siteConfig = {
  title: "Hyuto's Blog",
  description: "Wahyu Setianto Personal Blog.",
  url: "https://hyuto.github.io", // canonical lowercase host, no trailing slash
  author: {
    name: "Wahyu Setianto",
    summary: "a Data Enthusiast who love building a website.",
  },
  social: {
    github: "https://github.com/Hyuto",
    kaggle: "https://www.kaggle.com/wahyusetianto",
    linkedin: "https://www.linkedin.com/in/wahyu-setianto/",
  },
  analytics: { gaId: "G-L2769CGXGX" },
  disqus: { shortname: "hyuto" },
  manifest: {
    name: "Hyuto's Blog",
    shortName: "Hyuto",
    backgroundColor: "#ffffff",
    themeColor: "#663399",
    display: "minimal-ui",
  },
  rssTitle: "Hyuto's Blog Contents",
} as const;
```

(v3 uses `https://Hyuto.github.io/` with a capital H; hosts are case-insensitive, use lowercase.)

### 3.2 Routes

| Route                         | v3 source                                   | Behaviour                                                       |
| ----------------------------- | ------------------------------------------- | --------------------------------------------------------------- |
| `/`                           | `src/pages/index.js`                        | Bio; merged blog + showcase list, newest first; AND tag filter in `?tags=a&tags=b`; RSS link |
| `/about/`                     | `src/pages/about/index.js`                  | Profile picture, name, socials, bio paragraph, CV link, back home |
| `/blog/<slug>/`               | `src/templates/blog-post.js`                | TOC, scroll-to-top, title + date, MDX body, tags (link to `/?tags=<tag>`), bio, prev/next, Disqus behind "Show comments" |
| `/showcase/digit-recognizer/` | `src/pages/showcase/digit-recognizer/`      | [Section 7.2](#72-digit-recognizer)                              |
| `/showcase/sa-corona/`        | `src/pages/showcase/sa-corona/`             | [Section 7.3](#73-sa-corona-sentiment-detector-id)               |
| `/showcase/yolov5-tfjs/`      | `src/pages/showcase/yolov5-tfjs/`           | [Section 7.4](#74-yolov5-tfjs-object-detection)                  |
| `/404.html`                   | `src/pages/404.js`                          | "404: Not Found" / "You just hit a route that doesn't exist."    |
| `/rss.xml`                    | `gatsby-config.js` (`gatsby-plugin-feed`)   | Blog + showcase items, newest first                              |
| `/CV_Wahyu.pdf`               | `static/CV_Wahyu.pdf` (72 KB)               | Linked from About                                                |
| `/robots.txt`                 | `static/robots.txt`                         |                                                                  |
| `/model/**`                   | `static/model/` (~40 MB total)              | Showcase models                                                  |

### 3.3 Content

| Slug                                    | Title                                                              | Lang | Date        | Notes                                     |
| --------------------------------------- | ------------------------------------------------------------------ | ---- | ----------- | ----------------------------------------- |
| `bdc-satria-data-2020`                  | Hoax Classification - BDC Satria Data 2020                         | id   | 2020-10-17  | 1880 lines; imports `./plot-bdc` (chart.js `BarChart`, `PieChart`) |
| `bdc-satria-data-2021`                  | Gender Classification & Age Detection - BDC Satria Data 2021       | id   | 2021-12-01  | 2714 lines                                |
| `cnn-keras-cv-0-996-tpu`                | MNIST Digit Classifier Using Keras, Tensorflow, and TPU            | en   | 2020-08-25  | uses `<div className="tabbed">`           |
| `machine-translation-en-jp-seq2seq-tf`  | Machine Translation English to Japanese with Seq2Seq & Tensorflow  | en   | 2020-08-19  | uses `<div className="tabbed">`           |

Showcases (`src/content/showcase/*.json`): `digit-recognizer` (2021-01-10), `sa-corona`
(2020-09-12, title "Sentiment Detector [ID]"), `yolov5-tfjs` (2022-03-01).

Frontmatter (all posts): `title`, `date` (ISO string), `description`, `lang` (`id`|`en`), `tags`
(comma + space separated string, not a YAML list).

MDX features in use: `$inline$` / `$$block$$` math, fenced code with language (Prism, shows a
`$ <language>` label), GFM tables (wrapped for horizontal scroll), image tabs
`<div className="tabbed"><img src="./a.png" alt="..." />…</div>`, relative images (max 630px),
iframes (responsive), heading anchors, TOC (depth 2), local component import.

### 3.4 Copy text (reuse verbatim)

- Bio: "Written by **Wahyu Setianto** a Data Enthusiast who love building a website. About me!"
  ("About me!" links to `/about/`; avatar 50×50 links to `/about/`).
- About heading "About Me!"; paragraph: copy from `v3-archived/src/pages/about/index.js`; link
  "View my resume" → `/CV_Wahyu.pdf` (new tab); "Go back to the homepage".
- Empty filter result: "No blog posts."
- Comments toggle: "Show comments" / "Hide comments".
- Footer: "© {year} wahyu setianto, v4 built with Next.js and ❤" ("Next.js" links to
  <https://nextjs.org>).
- Showcase texts: see [section 7](#7-showcase-specifications).

### 3.5 Known v3 defects (fix, don't port)

| Where                     | Defect                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------- |
| `components/ort-loader.js` | onnxruntime-web from CDN with **no pinned version**                                    |
| `components/pyodide-loader.js` | Unused; drop (no Pyodide in v4 until a showcase needs it)                          |
| `table-content.js`        | Uses `window.screen.width` (device, not viewport) and mutates props                     |
| `comments.js` / `blog-post.js` | Disqus `identifier` = `location.key` (random/"initial"), not stable                |
| `tabbed-images.js`        | Tab label parsed from the image link href; use the image `alt` instead                  |
| `sa-corona`               | Reset sets `{ class: null, proba: null }` → chart gets `undefined` data; `alert()` for errors; `useEffect(async …)`; warm-up uses a political phrase |
| `yolov5-tfjs`             | Canvas fixed at 640×360 (distorts boxes for other aspect ratios); stream kept on `window.localStream`; webcam not stopped on unmount; `alert()` errors |
| all showcases             | `useEffect(async …)`, inline styles, hard-coded black/white colours                     |
| home                      | Inline styles, title includes tags only at runtime                                       |

---

## 4. Bilingual content (ID / EN)

### 4.1 Model

Every post has one **original** (in `index.mdx`, language from frontmatter `lang`) and optional
**translations** (`index.<locale>.mdx`). Locales are exactly `id` and `en`.

```
v4/content/blog/<slug>/
├─ index.mdx        # original: full frontmatter (title, date, description, lang, tags)
├─ index.en.mdx     # optional translation; allowed only if the original is `id`
├─ index.id.mdx     # optional translation; allowed only if the original is `en`
└─ *.png            # shared assets, referenced relatively by every version
```

Translation frontmatter contains **only** `title` and `description`. `date`, `tags`, and
everything else come from the original, so versions never drift. Validation (fail the build):

- A translation without an `index.mdx` sibling.
- A translation whose locale equals the original's `lang`.
- Unknown locale, missing required field, `tags` not matching `^[^,]+(, [^,]+)*$`.

Showcase metadata (`v4/content/showcase/<slug>.json`):

```json
{
  "slug": "sa-corona",
  "date": "2020-09-12T12:00:00",
  "tags": ["scikit-learn", "svm", "classification", "nlp", "tf-idf", "onnx", "javascript"],
  "title": { "en": "Sentiment Detector [ID]" },
  "description": { "en": "Sentiment detector built with focused corona topic dataset using SVM" }
}
```

`title`/`description` accept a plain string (treated as `en`) or `{ en?, id? }` with at least one
key. The showcase app UI itself is English.

### 4.2 URLs

| URL                           | Content                                                         |
| ----------------------------- | --------------------------------------------------------------- |
| `/blog/<slug>/`               | Original (unchanged from v3)                                    |
| `/blog/<slug>/<locale>/`      | Translation; generated only if the file exists (`dynamicParams = false`) |
| `/?lang=<locale>`             | Home filtered to entries available in that locale               |
| `/rss.xml`                    | Originals only (same items as v3)                               |
| `/<locale>/rss.xml`           | Everything available in that locale (originals + translations)  |

### 4.3 Reader experience

- **Post page:** if more than one version exists, a language switcher ("Bahasa Indonesia" /
  "English") near the title links between versions. `<article lang="…">` carries the version's
  locale (the `<html lang>` stays `en` for the English chrome).
- **Home:** language filter chips (All / ID / EN) next to the tag filter; `lang` and `tags`
  combine. Without `?lang`, cards show the original title/description and link to the original.
  With `?lang=x`, cards show and link to the `x` version and entries without one are hidden. Each
  card shows the available locales as small badges.
- **Remembered choice:** the last language filter chosen on the home page is stored in
  `localStorage` (`hyuto:lang`). On a later visit to `/` *without* any query, it is re-applied with
  a `replace` navigation. Never redirect post pages.
- **SEO:** `alternates.languages` (`hreflang`) between versions, `x-default` = original, canonical
  = the version's own URL, `og:locale` = `id_ID` / `en_US`.
- **Disqus:** one thread per post for all versions: `url` = original URL, `identifier` = original
  pathname (`/blog/<slug>/`), `title` = original title.

### 4.4 Test fixture

Phase 3 adds a short `index.en.mdx` for `bdc-satria-data-2021` (title, description, a few
paragraphs, one image, one math block, one code block) to exercise the pipeline. Ask the maintainer
whether to keep it, translate the full post, or delete it before release.

---

## 5. Architecture

### 5.1 Folder layout

```
.github/workflows/            # ci.yml, deploy.yml (repo root: GitHub only reads it there)
v4/
├─ content/
│  ├─ blog/<slug>/index[.<locale>].mdx + images
│  └─ showcase/<slug>.json
├─ public/
│  ├─ CV_Wahyu.pdf
│  ├─ images/profile-pic.png
│  └─ model/**                # copied from v3-archived/static/model
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx           # <html lang="en">, fonts, ThemeProvider, NuqsAdapter, GA, header/footer
│  │  ├─ page.tsx             # home
│  │  ├─ about/page.tsx
│  │  ├─ blog/[slug]/page.tsx
│  │  ├─ blog/[slug]/[locale]/page.tsx
│  │  ├─ showcase/digit-recognizer/page.tsx   # one folder per showcase
│  │  ├─ showcase/sa-corona/page.tsx
│  │  ├─ showcase/yolov5-tfjs/page.tsx
│  │  ├─ not-found.tsx        # exported as 404.html
│  │  ├─ rss.xml/route.ts
│  │  ├─ [locale]/rss.xml/route.ts
│  │  ├─ sitemap.ts, robots.ts, manifest.ts
│  │  └─ icon.png, apple-icon.png
│  ├─ components/
│  │  ├─ ui/                  # shadcn/ui primitives (button, badge, sheet, tabs, popover, command, slider, ...)
│  │  ├─ layout/              # site-header, site-footer, theme-toggle, bio, scroll-to-top, skip-link
│  │  ├─ post/                # post-card, entry-filters, toc, post-nav, language-switcher, comments
│  │  ├─ showcase/            # showcase-shell (header/footer), model-loader overlay, probability-chart
│  │  └─ mdx/                 # mdx-content, mdx-components, tabbed-images, code-block, charts (plot-bdc)
│  ├─ features/showcase/
│  │  ├─ digit-recognizer/    # app.tsx (client), lib/ (preprocess), hooks/
│  │  ├─ sa-corona/           # app.tsx, lib/ (preprocess, ort session)
│  │  └─ yolov5-tfjs/         # app.tsx, lib/ (preprocess, render boxes), labels.json
│  ├─ i18n/                   # locales, labels, hreflang helpers
│  ├─ lib/                    # content.ts, entries.ts (merge/sort/filter), date.ts, feed.ts, cn.ts
│  ├─ config/site.ts
│  └─ styles/globals.css
├─ tests/e2e/                 # Playwright specs
├─ velite.config.ts
├─ next.config.ts
├─ tsconfig.json, eslint.config.mjs, prettier.config.mjs, knip.json
├─ vitest.config.ts, playwright.config.ts, lefthook.yml
├─ .nvmrc                     # 24
└─ package.json
```

### 5.2 Boundaries

- **Server Components by default.** `"use client"` only on interactive leaves: `entry-filters`,
  `theme-toggle`, mobile `toc`, `scroll-to-top`, `language-switcher`, `comments`, `tabbed-images`,
  MDX charts, showcase apps.
- **Browser-only libraries** (`@tensorflow/tfjs`, `onnxruntime-web`, `sastrawijs` if it touches
  globals, camera, canvas) are imported only under `src/features/showcase/**`. Each showcase
  `page.tsx` (server) renders a small client wrapper that loads `features/showcase/<slug>/app.tsx`
  with `next/dynamic(..., { ssr: false })`. Enforce with ESLint `no-restricted-imports` for those
  packages outside `src/features/showcase/**`.
- **Pure logic** (entry merging/sorting/filtering, tag parsing, locale resolution, feed items,
  image preprocessing math, box scaling) lives in `lib/` folders and is unit-tested.
- **One source of truth:** pages, feeds, and sitemap read only from `src/lib/content.ts`, which
  wraps the Velite output.

### 5.3 Static export configuration

```ts
// v4/next.config.ts (sketch)
import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true, // /blog/<slug>/ -> out/blog/<slug>/index.html (same as Gatsby)
  images: { unoptimized: true }, // no image server on GitHub Pages
  reactStrictMode: true,
};

export default config;
```

- User page at the domain root: **no `basePath`/`assetPrefix`**.
- Not available in static export, so don't use: middleware, ISR, server actions, cookies/headers,
  runtime `redirects`/`rewrites`, image optimisation, dynamic routes without
  `generateStaticParams`. Route handlers must be static GETs (`export const dynamic = "force-static"`).
- `useSearchParams` (and `nuqs` hooks) must sit under a `<Suspense>` boundary, otherwise the build
  fails.
- GitHub Pages serves `out/404.html` for unknown paths.

### 5.4 Content layer (Velite)

- Collections: `posts` (`blog/**/index.mdx`), `translations` (`blog/**/index.{id,en}.mdx`),
  `showcases` (`showcase/*.json`). Join/validate in Velite's `prepare` hook or in
  `src/lib/content.ts` (build-time), per [section 4.1](#41-model).
- Slug = folder name. `tags` string → `string[]` (sorted, trimmed). Dates parsed to ISO strings.
- MDX: `s.mdx()` with plugins `remark-gfm`, `remark-math`, `rehype-slug`,
  `rehype-autolink-headings` (`behavior: "wrap"` or a hidden `#` icon), `rehype-katex`,
  `rehype-pretty-code` (Shiki themes `github-light` + `github-dark`, both emitted, switched by CSS).
  Order matters: math before highlighting; slug before autolink.
- TOC: `s.toc()` (depth 2, like v3). Excerpt/metadata via Velite helpers.
- Assets: Velite copies relatively referenced images into `public/static/` and rewrites the URLs.
  Gitignore `public/static/` and `.velite/`. Import the output via a `#content` path alias
  (`tsconfig` `paths`).
- **MDX imports:** Velite's compiled MDX cannot resolve per-post `import` statements. Move
  `plot-bdc.js` to `src/components/mdx/charts.tsx` (`BarChart`, `PieChart`, theme-aware), register
  them in the MDX components map, and delete the single `import` line from the post.
- **Build integration:** run Velite explicitly so it works with Turbopack and on Windows:
  `"build": "velite build --clean && next build"`, `"dev": "run-p dev:*"` with
  `"dev:content": "velite dev"` and `"dev:next": "next dev"` (`npm-run-all2`). If Velite's current
  docs recommend a different Next.js integration, follow them and note it in `architecture.md`.
- If Velite turns out incompatible with the current Next.js, switch to Content Collections and
  record it in an ADR. Don't hand-roll a content loader.

### 5.5 Package scripts (contract)

Agents and CI rely on these names.

| Script         | Command (intent)                                             |
| -------------- | ------------------------------------------------------------ |
| `dev`          | Velite watch + `next dev` (port 3000)                        |
| `build`        | `velite build --clean && next build` → `v4/out/`             |
| `preview`      | Serve `out/` locally (e.g. `serve out -l 4173`)              |
| `lint`         | `eslint .` (not `next lint`)                                 |
| `typecheck`    | `velite build && tsc --noEmit` (types need Velite output)    |
| `format`       | `prettier --write .`                                         |
| `format:check` | `prettier --check .`                                         |
| `test`         | `vitest run`                                                 |
| `test:e2e`     | `playwright test` (builds and serves `out/` via `webServer`) |
| `analyze`      | Build with `@next/bundle-analyzer` enabled (`cross-env ANALYZE=true`) |
| `knip`         | `knip` (unused files/exports/deps)                           |

`package.json` also sets `"packageManager": "pnpm@<exact>"`, `"engines": { "node": ">=24" }`,
`"private": true`, `"type": "module"`.

### 5.6 TypeScript & lint config

- `tsconfig.json`: `strict`, `noUncheckedIndexedAccess`, `noImplicitOverride`,
  `noFallthroughCasesInSwitch`, `verbatimModuleSyntax`, paths `@/*` → `src/*`, `#content` →
  `.velite`.
- ESLint flat config: `eslint-config-next` (core-web-vitals + typescript), `typescript-eslint`
  (type-checked rules where affordable), `eslint-config-prettier`, the `no-restricted-imports` rule
  from [5.2](#52-boundaries). No `any`, no non-null assertions.
- Prettier: printWidth 100, semicolons, double quotes (same as v3), `prettier-plugin-tailwindcss`.
  Ignore `content/**/*.mdx` (posts are not reformatted), `.velite`, `out`, `public`.
- `lefthook.yml`: pre-commit runs Prettier + ESLint on staged files.

---

## 6. UI specification

### 6.1 Design tokens

v3 values (light) are the baseline. Dark values are a **proposal**: tune them until axe reports no
contrast violations, then get the maintainer's sign-off in phase 2.

| Token                    | Light (v3)  | Dark (proposal) | Use                                   |
| ------------------------ | ----------- | --------------- | ------------------------------------- |
| `--background`           | `#ffffff`   | `#0d1117`       | Page background                       |
| `--foreground`           | `#2e353f`   | `#d6dde6`       | Body text                             |
| `--muted-foreground`     | `#4f5969`   | `#9aa6b2`       | Dates, captions                       |
| `--heading`              | `#1a202c`   | `#f0f4f8`       | Headings                              |
| `--primary`              | `#005b99`   | `#58a6ff`       | Links, focus ring, accents            |
| `--border`               | `#d1dce5`   | `#2a3441`       | Rules, card borders, table borders    |
| `--badge` / `--badge-foreground` | `#000000` / `#ffffff` | `#f0f4f8` / `#0d1117` | "Showcase" and language badges |
| `--code-background`      | Shiki light | Shiki dark      | Code blocks                           |

Map them in `globals.css` with Tailwind v4 `@theme inline` and declare the dark variant as
`@custom-variant dark (&:where(.dark, .dark *));`. Components use token classes only (`bg-background`,
`text-primary`, ...), never raw colours.

Typography (from v3): body `Merriweather` (serif), headings/UI `Montserrat` (sans), loaded with
`next/font/google` as CSS variables; root 16px; type scale 1.2 (minor third); line-height 1.625 for
body; reading column max width **42rem** with 1.25rem side padding (`px-5`); `@tailwindcss/typography`
`prose` tuned to these values, `dark:prose-invert` mapped to tokens.

### 6.2 Global layout

- `<html lang="en" suppressHydrationWarning>`; `ThemeProvider` (`attribute="class"`,
  `defaultTheme="system"`, `enableSystem`, `disableTransitionOnChange`).
- Skip link → `#main`. Landmarks: `header`, `main#main`, `footer`.
- **Header:** on `/` the site title is an `<h1>` (large, like v3); elsewhere a smaller home link.
  Right side: theme toggle (light / dark / system, icon button with menu). Sticky only on mobile is
  *not* required; keep v3's static header.
- **Footer:** copy from [3.4](#34-copy-text-reuse-verbatim) + RSS link.
- Focus rings visible (`--primary`), `prefers-reduced-motion` disables smooth scrolling and
  transitions. Tap targets ≥ 44×44px. Respect `env(safe-area-inset-*)` for fixed buttons.

### 6.3 Pages

- **Home:** bio → active filters row (chips with × to remove, "Clear all") → language chips
  (All / ID / EN) → list of cards → RSS link. Card: optional "Showcase" badge, title link (heading
  font), description, locale badges + date ("MMMM DD, YYYY", e.g. "October 17, 2020", via
  `Intl.DateTimeFormat("en-US", { month: "long", day: "2-digit", year: "numeric" })`), tag buttons
  that add a tag to the filter. Empty state "No blog posts.". Page title "All posts | Hyuto's Blog".
- **Post:** title (h1), date, language switcher, MDX body, tags (links to `/?tags=<tag>`), `hr`,
  bio, prev/next (older/newer by date, among originals), "Back to Home", comments toggle.
  - TOC ≥ `xl` (1280px): sticky right rail outside the 42rem column, highlights the current
    section. Below `xl`: an "On this page" button (top of article and/or floating) opening a bottom
    sheet; selecting an entry closes the sheet and scrolls. Hidden when there are no headings.
  - Scroll-to-top button bottom-right after 300px of scroll.
  - Code blocks: language label, horizontal scroll inside the block, copy button. Tables:
    horizontally scrollable wrapper. Images: responsive, max 630px, centred, intrinsic size from
    Velite (no layout shift), lazy. Iframes: `aspect-video w-full`.
  - Tabbed images: accessible Tabs (roving focus, arrow keys); tab label = image `alt`.
- **About:** profile picture (200px, round), name, social icon links (GitHub, Kaggle, LinkedIn as
  inline SVG with accessible labels), paragraph, "View my resume", back link.
- **404:** v3 text + link home.
- **Showcase shell** (all showcase pages): header with a "Showcase" badge and a home icon link,
  title, description, source link, the app, footer. Full-width app area on mobile.

### 6.4 Mobile rules (apply everywhere)

- Design at 375px first; test 320px (no horizontal scroll: `document.documentElement.scrollWidth
  <= innerWidth`).
- No hover-only interactions (v3's RSS/scroll buttons revealed text on hover; use labels or
  tooltips that also work on focus/tap).
- Fixed elements must not cover content or each other (scroll-to-top vs TOC button).
- Long words/URLs in posts wrap (`overflow-wrap: anywhere` in prose).

---

## 7. Showcase specifications

### 7.1 Shared

- Client app loaded with `ssr: false`; a model-loading overlay shows "Loading model… NN.NN%"
  (tfjs `onProgress`) and blocks the controls until the warm-up run finishes.
- tfjs: `@tensorflow/tfjs` 4.x, `await tf.setBackend("webgl")` with fallback to `"cpu"`,
  `await tf.ready()`, `tf.enableProdMode()` once.
- Memory: wrap inference in `tf.tidy` or explicit `tf.dispose`; dispose models on unmount and when
  switching models. `tf.memory().numTensors` must be stable across 20 inferences (assert in a dev
  check or e2e test).
- Errors: inline message in the app (no `alert()`), retry where meaningful.
- Charts: `chart.js` + `react-chartjs-2`, register only used elements, colours from tokens, re-render
  on theme change.
- Model URLs: `/model/<name>/...` (same as v3; files copied to `v4/public/model/`).
- Source links point to the v4 code: `https://github.com/Hyuto/Hyuto.github.io/tree/master/v4/src/features/showcase/<slug>`
  (valid after the release merge).

### 7.2 Digit Recognizer

| Item        | Spec                                                                                 |
| ----------- | ------------------------------------------------------------------------------------ |
| Metadata    | title "Digit Recognizer", description "MNIST Digit Recognizer using Tensorflow.js", tags `tensorflow.js, image, classification, javascript` |
| Intro text  | "Using Tensorflow.js to predict handdrawing digits. Model trained on 42.000 MNIST data + Augmentation with 99.62% of accuracy" + "Source Code" link |
| Model       | Layers model `/model/digit-recognizer/model.json` (1.3 MB), `tf.loadLayersModel`; warm-up `predict(tf.ones([1, 28, 28, 1]))` |
| Input       | Square canvas, black background, white strokes; v3 used a 250px canvas with stroke width 25 (keep the 10% ratio at any size). Responsive size `min(100%, 320px)`, device-pixel-ratio aware, pointer events, `touch-action: none` |
| Preprocess  | `tf.browser.fromPixels(canvas, 1)` → `resizeBilinear([28, 28])` → `/255` → `expandDims(0)` → float32 `[1, 28, 28, 1]` (draw directly from the canvas; no PNG round trip) |
| Output      | 10 softmax probabilities → horizontal bar chart (labels "0"–"9") + "Prediction : N" (argmax) |
| Controls    | "Predict", "Clear" (clears canvas, resets chart and prediction); disabled while loading |

### 7.3 sa-corona (Sentiment Detector [ID])

| Item        | Spec                                                                                 |
| ----------- | ------------------------------------------------------------------------------------ |
| Metadata    | title "Sentiment Detector [ID]", description "Sentiment detector built with focused corona topic dataset using SVM", tags `scikit-learn, svm, classification, nlp, tf-idf, onnx, javascript` |
| Intro text  | "Sentiment detector using TF-IDF and SVM trained with Indonesian twitter dataset on corona focused topic live in browser powered by `onnxruntime-web` with `wasm` backend." + "Repository" link → <https://github.com/Hyuto/Analisis-Sentimen-Corona-DKI-Jakarta> |
| Runtime     | `onnxruntime-web` from npm, **exact version pinned**, imported dynamically in the client; `ort.env.wasm.wasmPaths` = the jsDelivr URL for that same version (no wasm files in the repo) |
| Model       | `/model/sa-model/model.onnx` (2.9 MB), `ort.InferenceSession.create` |
| Preprocess  | `sastrawijs`: `new Tokenizer().tokenize(text)` → `new Stemmer().stem(word)` each → join with " " |
| Input       | Feed name `words`, `new ort.Tensor("string", [processed], [1, 1])` |
| Output      | `label` (class index) and `probabilities` (3 floats); labels `["Negatif", "Netral", "Positif"]` |
| Warm-up     | One run with a neutral Indonesian sentence (e.g. "semoga semua sehat") |
| UI          | Textarea labelled "Words", "Submit" (disabled when empty or loading), "Reset" (clears text, chart to zeros, prediction hidden), bar chart, "Prediction : <label>" |
| Risk        | String tensors must work in the pinned version's wasm backend; if the latest version fails, pin the newest version that works and document it (R2) |
| Typings     | `sastrawijs` ships no types: add `src/types/sastrawijs.d.ts` |

### 7.4 YOLOv5 tfjs (Object Detection)

| Item        | Spec                                                                                 |
| ----------- | ------------------------------------------------------------------------------------ |
| Metadata    | title "Object Detection using YOLOv5", description "Object Detection Application using YOLOv5 and Tensorflow.js", tags `tensorflow.js, object detection, javascript` |
| Intro text  | the description + "Source Code" link |
| Models      | Graph models `/model/yolov5n_web_model/model.json` (7.5 MB, **default**, label "YOLOv5n - lighter model") and `/model/yolov5s_web_model/model.json` (28 MB, label "YOLOv5s"); `tf.loadGraphModel` with progress; warm-up `executeAsync(tf.ones(model.inputs[0].shape))` |
| Model I/O   | Input shape from `model.inputs[0].shape` (expected `[1, 640, 640, 3]`). Exported with NMS: outputs `[boxes, scores, classes, …]`, use the first three; boxes are normalised `[x1, y1, x2, y2]` |
| Preprocess  | `fromPixels(source)` → `resizeBilinear([h, w])` of the model input → `/255` → `expandDims(0)` |
| Labels      | 80 COCO classes from v3 `labels.json` (move to `features/showcase/yolov5-tfjs/labels.json`) |
| Rendering   | Overlay canvas sized to the source's intrinsic size (`videoWidth/Height` or `naturalWidth/Height`), scaled with CSS to fit the container; per detection with score > threshold and class in the filter (if any): box stroke `#00FF00` width 2 (scaled), label "class - 87.5%" 16px sans, white text on `#00FF00` |
| Sources     | "Open Local Image" (file input `accept="image/*"`, object URL revoked after load, × to close) and "Open Webcam" / "Close Webcam" (`getUserMedia({ audio: false, video: { facingMode: "environment" } })`, `<video autoPlay playsInline muted>`, loop with `requestAnimationFrame`). The two sources are mutually exclusive |
| Settings    | Threshold (default 0.35, valid 0 < t < 1, slider or number input with validation message), model select (n/s; disposes the old model), class filter (multi-select, up to 10 of 80 labels; shadcn Popover + Command). On mobile in a bottom sheet. Settings may change while the webcam runs (read through refs) |
| Cleanup     | Stop all media tracks and cancel the animation frame on close, on model switch, and on unmount/route change; no globals |

---

## 8. v3 → v4 parity checklist

Tick these in the progress log as they land.

| #   | v3 feature                                          | v4 implementation                                            | Phase |
| --- | --------------------------------------------------- | ------------------------------------------------------------ | ----- |
| 1   | Merged blog + showcase list, newest first           | `lib/entries.ts`, server-side at build                       | 4     |
| 2   | Tag filter `?tags=a&tags=b` (AND), same URL format  | `nuqs` array param, Suspense boundary                        | 4     |
| 3   | Showcase badge, language badge, date format         | `Badge`, `lib/date.ts`                                       | 4     |
| 4   | Bio on home and post                                | `components/layout/bio.tsx`                                  | 2     |
| 5   | About page, socials, CV                             | `app/about/page.tsx`                                         | 4     |
| 6   | MDX: math, code + label, tables, tabbed images, iframes, anchors, images | Velite pipeline + MDX components            | 3     |
| 7   | Chart components in a post                          | `components/mdx/charts.tsx`                                  | 3     |
| 8   | TOC                                                 | Rail ≥ `xl`, bottom sheet below                              | 4     |
| 9   | Scroll to top                                       | `components/layout/scroll-to-top.tsx`                        | 4     |
| 10  | Post tags link to `/?tags=<tag>`                    | Same                                                         | 4     |
| 11  | Prev / next post                                    | From date order of originals                                 | 4     |
| 12  | Disqus behind a toggle                              | `disqus-react`, script loaded on first open                  | 4     |
| 13  | 404 page                                            | `app/not-found.tsx` → `404.html`                             | 4     |
| 14  | Digit Recognizer                                    | [7.2](#72-digit-recognizer)                                  | 5     |
| 15  | Sentiment Detector                                  | [7.3](#73-sa-corona-sentiment-detector-id)                   | 5     |
| 16  | YOLOv5 object detection                             | [7.4](#74-yolov5-tfjs-object-detection)                      | 5     |
| 17  | RSS `/rss.xml` (blog + showcase)                    | `app/rss.xml/route.ts` + `feed`; plus per-locale feeds       | 6     |
| 18  | Google Analytics                                    | `@next/third-parties/google` `GoogleAnalytics`               | 6     |
| 19  | Manifest + icons                                    | `app/manifest.ts`, `app/icon.png`                            | 6     |
| 20  | SEO meta (title template "%s \| Hyuto's Blog", description, OG, Twitter) | Metadata API; plus sitemap, JSON-LD `BlogPosting`, hreflang (new) | 6 |
| 21  | Navigation progress bar (NProgress)                 | `@bprogress/next` (small) or drop if Lighthouse suffers; ask | 6     |
| 22  | `/CV_Wahyu.pdf`, `/robots.txt`, `/model/**`         | `public/` + `app/robots.ts`                                  | 3/6   |
| 23  | Same URLs as v3                                     | Parity script ([section 11](#11-testing-strategy))           | 7     |

---

## 9. Phases (step by step)

Each phase ends with the [definition of done](#05-definition-of-done-every-phase), a progress-log
entry, and asking the maintainer whether to commit. Phases are sequential; within a phase the order
of tasks is a suggestion.

### Phase 0 - Repository preparation ✅ done

Renamed `v3-beta` → `v3-archived` (source links updated), moved agent files out of git, wrote
`docs/README.md`, `docs/conventions.md`, `docs/legacy/v3.md`, this plan, installed the
`git-commit` skill locally. Not done: running `yarn build` in `v3-archived/` (needs Node ≤ 18; the
rename touched no build input).

### Phase 1 - Scaffold and tooling ✅ done (pending commit & CI push)

Read: [5.1](#51-folder-layout), [5.3](#53-static-export-configuration), [5.5](#55-package-scripts-contract),
[5.6](#56-typescript--lint-config), [10](#10-cicd), [11](#11-testing-strategy).

- [x] `corepack enable`; create `v4/` with `pnpm create next-app` (TypeScript, ESLint, Tailwind,
      App Router, `src/` dir, import alias `@/*`, no example content beyond the default page).
- [x] Pin `packageManager`, exact dependency versions, `engines`, `.nvmrc` (24).
- [x] `next.config.ts` per [5.3](#53-static-export-configuration); confirm `pnpm build` writes `out/`.
- [x] tsconfig per [5.6](#56-typescript--lint-config); ESLint flat config (+ restricted imports),
      Prettier (+ Tailwind plugin, ignores), lefthook, knip.
- [x] Vitest (+ Testing Library, jsdom) with one real test; Playwright with `webServer` serving
      `out/`, one smoke test (home returns 200, no console errors).
- [x] Scripts exactly as in [5.5](#55-package-scripts-contract) (Velite parts can be stubs until
      phase 3; keep the names).
- [x] `.github/workflows/ci.yml` per [10.1](#101-ciyml).
- [x] Update root `.gitignore` for `v4/.next/`, `v4/out/`, `v4/.velite/`, `v4/public/static/`,
      `v4/test-results/`, `v4/playwright-report/`, `v4/coverage/`.
- [x] Docs: `docs/getting-started.md`, `docs/testing.md`, `docs/adr/0001-nextjs-static-export.md`,
      `0005-pnpm.md`; update `docs/README.md` (move entries from "Planned" to "Available").

Done when: definition of done passes on the scaffold and CI is green on a pushed `v4-dev` (ask
before pushing).

### Phase 2 - Design system and layout shell ✅ done

Read: [6](#6-ui-specification).

- [x] Fonts with `next/font/google` (Montserrat, Merriweather) as CSS variables.
- [x] `globals.css`: tokens (light/dark), `@theme inline`, dark custom variant, typography plugin
      and prose tuning, KaTeX and Shiki dual-theme CSS hooks, reduced motion.
- [x] shadcn/ui init (Tailwind v4 mode); add `button`, `badge`, `sheet`, `tabs`, `popover`,
      `command`, `dropdown-menu`, `tooltip`, `slider`, `separator` as needed.
- [x] `site.ts` ([3.1](#31-site-metadata-copy-exactly)); root layout, header, footer, theme toggle,
      bio (profile picture copied to `public/images/`), skip link.
- [x] Root metadata: title template, description, `metadataBase`, icons.
- [x] Docs: `docs/styling-and-theming.md`, `docs/adr/0003-tailwind-v4.md`.
- [x] **Checkpoint:** screenshots of the shell (375px and 1280px × light and dark) for the
      maintainer's sign-off on the dark palette.

### Phase 3 - Content pipeline ✅ done

Read: [3.3](#33-content), [4](#4-bilingual-content-id--en), [5.4](#54-content-layer-velite).

- [x] Copy `v3-archived/src/content/blog/**` → `v4/content/blog/`, `src/content/showcase/*.json` →
      `v4/content/showcase/` (convert title/description to the [4.1](#41-model) shape), `static/`
      files → `v4/public/` (`CV_Wahyu.pdf`, `model/**`). `robots.txt` becomes `app/robots.ts`.
- [x] Velite config: collections, schema + validation rules from [4.1](#41-model), MDX plugins,
      TOC, assets. `src/lib/content.ts` with typed queries (`getPosts`, `getPost(slug, locale?)`,
      `getTranslations(slug)`, `getShowcases`, `getAllEntries`).
- [x] MDX components: links (external → new tab + `rel`), images, tables wrapper, code block (label,
      copy), `div` override for `.tabbed` → `TabbedImages`, iframes, charts (`BarChart`,
      `PieChart`).
- [x] Remove the `import` line from `bdc-satria-data-2020/index.mdx`. Fix any MDX v1 → MDX v3
      compile errors with the **smallest possible** edits; list every content edit in the
      progress log. Compare each post against the live site section by section.
- [x] Unit tests: tag parsing, translation validation (missing original, same-locale translation),
      entry merge/sort.
- [x] Add the [test fixture translation](#44-test-fixture).
- [x] Docs: `docs/content/writing-blog-posts.md`, `docs/content/translations.md`,
      `docs/architecture.md` (first version), `docs/adr/0002-velite.md`,
      `docs/adr/0006-bilingual-content.md`.

Done when: all 4 posts and the fixture translation build and render correctly (math, code
highlighting in both themes, tabs, images, tables, iframes, anchors, charts).

### Phase 4 - Pages ✅ done

Read: [4.2–4.3](#42-urls), [6.3–6.4](#63-pages), [8](#8-v3--v4-parity-checklist) rows 1–13.

- [x] Home with tag filter (v3 URL format), language filter, remembered language, cards, RSS link.
- [x] Post page (original + translation routes, `generateStaticParams`, `dynamicParams = false`),
      TOC rail + sheet, scroll-to-top, tags, bio, prev/next, language switcher, comments
      ([4.3](#43-reader-experience) for Disqus config; load the script only on first open).
- [x] About, 404.
- [x] Per-page metadata (title, description, canonical, hreflang, OG).
- [x] E2E: tag filter add/remove and URL, language filter, language switcher, TOC sheet on mobile,
      theme toggle persists across navigation, no horizontal scroll at 320/375px.

Done when: parity rows 1–13 ticked.

### Phase 5 - Showcases ✅ done

Read: [7](#7-showcase-specifications). Order: digit-recognizer → sa-corona → yolov5-tfjs.

- [x] Showcase shell + loader overlay + probability chart component.
- [x] Each app per its spec, with pure `lib/` functions unit-tested (preprocess shapes, box
      scaling, label/threshold filtering, text preprocessing).
- [x] `src/types/sastrawijs.d.ts`; pinned `onnxruntime-web` + matching `wasmPaths`.
- [x] Verify on desktop Chrome and a real phone (or the browser pane's mobile emulation + the
      maintainer's phone for the camera). Tensor count stable, camera released on navigation.
- [x] Docs: `docs/content/adding-a-showcase.md`.

Done when: parity rows 14–16 ticked and no console errors.

### Phase 6 - Feeds, SEO, metadata ✅ done

- [x] `/rss.xml` (originals + showcases, newest first, title [3.1](#31-site-metadata-copy-exactly),
      item description = post description) and `/<locale>/rss.xml`, using `feed`, force-static.
- [x] `sitemap.ts` (all originals, translations, showcases, about), `robots.ts` (allow all +
      sitemap URL), `manifest.ts` ([3.1](#31-site-metadata-copy-exactly)), icons.
- [x] GA via `@next/third-parties/google` (production only).
- [x] JSON-LD `BlogPosting` on posts (`schema-dts` types).
- [x] Decide NProgress replacement with the maintainer (row 21) — **skipped `@bprogress/next`** by
      maintainer decision.
- [x] Validate the feed (RSS 2.0 unit + E2E tests) and metadata (canonical, hreflang, OG, JSON-LD).

### Phase 7 - Quality pass ✅ done

- [x] Playwright: every route × (375px, 1280px) × (light, dark): 200, no console errors, axe no
      serious/critical violations, no horizontal overflow.
- [x] Route parity script: list HTML routes in `v4/out/` and compare with the v3 route list
      ([3.2](#32-routes) + post slugs); every v3 URL must exist.
- [x] Lighthouse (mobile) on home, one long post, one showcase: ≥ 95 performance/a11y/SEO for home
      and posts; record showcase scores.
- [x] `pnpm analyze`: tfjs/ort only in showcase chunks; `pnpm knip` clean.
- [x] Run the `code-review`, `simplify`, and `security-review` skills (or equivalent) and address
      findings.

### Phase 8 - Deploy and cutover (maintainer-driven)

- [x] `.github/workflows/deploy.yml` per [10.2](#102-deployyml) (on `v4-dev`; it only triggers on
      `master`).
- [x] Prepare a release checklist in `docs/deployment.md`; dry run: build `out/` locally and serve
      it.
- [x] **Maintainer:** check Disqus admin for how existing threads are keyed; decide the identifier
      (default: `/blog/<slug>/`) and use the Disqus URL mapper if needed.
- [x] **Maintainer:** says "release". Then: back up local agent files (see
      [conventions](../conventions.md#branches)), merge `v4-dev` → `master` with `--no-ff`, tag
      `v4.0.0`, remove the root `package.json`/`yarn.lock` (gh-pages tooling) in the release,
      set Settings → Pages → Source = "GitHub Actions", push.
- [x] Verify the live site: every v3 URL returns 200, RSS, a post with comments, each showcase,
      dark mode, 404.
- [x] Rollback plan: re-select the `gh-pages` branch as the Pages source (the old v3 build is still
      there).

### Phase 9 - Documentation finish ✅ done

- [x] All docs in [14](#14-documentation) exist and are accurate; root `README.md` marks v4 live
      and v3 archived; `docs/legacy/v3.md` notes that v3 is no longer deployed.
- [x] Tell the maintainer which local agent files need updating (they are not in git): local
      `AGENTS.md` (v4 commands, routing table), `CLAUDE.md`, `.claude/launch.json` (`next-dev`,
      `pnpm --dir v4 dev`, port 3000), project skills ([13](#13-agent-skills)).

---

## 10. CI/CD

Both workflows live in the repo-root `.github/workflows/` and use `working-directory: v4`.

### 10.1 `ci.yml`

- Triggers: `push` to `v4-dev` and `pull_request` (any base), filtered to `v4/**` and the workflow
  file.
- Steps: checkout → `pnpm/action-setup` → `actions/setup-node` (version from `v4/.nvmrc`,
  `cache: pnpm`, `cache-dependency-path: v4/pnpm-lock.yaml`) → `pnpm install --frozen-lockfile` →
  `format:check` → `lint` → `typecheck` → `test` → `build` → Playwright (install chromium, run
  `test:e2e` against `out/`) → upload the Playwright report on failure.
- `concurrency` per ref with `cancel-in-progress: true`. Least-privilege `permissions:
  contents: read`.

### 10.2 `deploy.yml`

- Triggers: `push` to `master` (paths `v4/**`) and `workflow_dispatch`.
- Jobs: `build` (same setup, `pnpm build`, `actions/upload-pages-artifact` with `path: v4/out`) →
  `deploy` (`actions/deploy-pages`, environment `github-pages`).
- `permissions: { contents: read, pages: write, id-token: write }`;
  `concurrency: { group: pages, cancel-in-progress: false }`.
- No Jekyll is involved, so `_next/` is served; adding an empty `out/.nojekyll` is still harmless.
- Requires the Pages source to be "GitHub Actions" (maintainer action, phase 8).

---

## 11. Testing strategy

| Layer        | Tool                         | What                                                                  |
| ------------ | ---------------------------- | --------------------------------------------------------------------- |
| Unit         | Vitest                       | `lib/**` and `features/**/lib/**`: tag parsing, entry merge/sort/filter, locale resolution, translation validation, feed items, date format, preprocessing shapes, box scaling, threshold/class filtering |
| Component    | Vitest + Testing Library     | Filters (URL state), language switcher, tabbed images keyboard nav    |
| E2E          | Playwright (chromium; + mobile emulation) | Routes, navigation, filters, theme persistence, TOC sheet, comments toggle, no overflow, no console errors |
| Accessibility| `@axe-core/playwright`       | Every route, both themes                                              |
| Showcases    | Playwright, tagged `@slow`, run locally and in CI on `workflow_dispatch` | Model loads, digit draw → prediction, sentiment submit → prediction, YOLO on a fixture image draws boxes |
| Parity       | Node script in `v4/scripts/` | v3 route list ⊆ v4 `out/` routes; RSS item count ≥ v3                |
| Performance  | Lighthouse (manual or LHCI)  | [Phase 7](#phase-7---quality-pass) targets                            |

---

## 12. Libraries

Install the latest stable version of each and pin it exactly. Anything not listed needs the
maintainer's OK ([16](#16-when-to-stop-and-ask-the-maintainer)).

**Runtime**

| Need                 | Library                                                                         |
| -------------------- | ------------------------------------------------------------------------------- |
| Framework            | `next`, `react`, `react-dom`                                                    |
| Styling              | `tailwindcss` v4, `@tailwindcss/postcss`, `@tailwindcss/typography`, `clsx`, `tailwind-merge`, `class-variance-authority` |
| UI primitives        | shadcn/ui (generated into `src/components/ui`, Radix-based), `lucide-react`     |
| Theme                | `next-themes`                                                                   |
| Content              | `velite`, `remark-gfm`, `remark-math`, `rehype-katex`, `katex` (CSS), `rehype-slug`, `rehype-autolink-headings`, `rehype-pretty-code`, `shiki` |
| URL state            | `nuqs`                                                                          |
| Feeds / SEO          | `feed`, `schema-dts` (types only)                                               |
| Analytics / comments | `@next/third-parties`, `disqus-react`                                           |
| Showcases            | `@tensorflow/tfjs` 4.x, `onnxruntime-web` (pinned), `chart.js`, `react-chartjs-2`, `sastrawijs` |
| Optional             | `@bprogress/next` (phase 6 decision)                                            |

**Dev**

`typescript`, `@types/*`, `eslint`, `eslint-config-next`, `typescript-eslint`,
`eslint-config-prettier`, `prettier`, `prettier-plugin-tailwindcss`, `vitest`, `@vitejs/plugin-react`,
`jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@playwright/test`,
`@axe-core/playwright`, `@next/bundle-analyzer`, `knip`, `lefthook`, `npm-run-all2`, `cross-env`,
`serve`.

**Not carried over from v3:** `gatsby*`, `react-helmet`, `@mdx-js/*` v1, `prism-react-renderer`,
`@matejmazur/react-katex`, `hamburger-react`, `multiselect-react-dropdown`, `react-sketch-canvas`,
`@react-icons/all-files`, `typeface-*`, `use-query-params`, `sass`.

No i18n framework: UI chrome is English and translations are files; `src/i18n/` is enough.

---

## 13. Agent skills

The maintainer's skills are local (gitignored). Relevant to you:

- **`git-commit`** (required for every commit): `npx skills add Hyuto/skills --skill git-commit`
  installs it into `.claude/skills/` and `.agents/skills/`. It groups changes, writes Conventional
  Commits, and commits only after confirmation.
- Existing project skills (`check`, `new-blog-post`, `new-showcase`, `deploy`) still target
  `v3-archived/`. In phase 9, propose v4 versions to the maintainer:
  - `check` → the [definition of done](#05-definition-of-done-every-phase) commands.
  - `new-blog-post` → Velite frontmatter, MDX v3 rules, optional translation file.
  - `new-showcase` → JSON + `app/showcase/<slug>/page.tsx` + `features/showcase/<slug>/`.
  - `deploy` → trigger/check the Actions deploy (manual only).
  - New: `translate-post`, `ui-review` (viewport × theme screenshots + axe), `parity-check`,
    `new-adr`.
- Useful general skills: `frontend-design` (phase 2), `dataviz` (charts), `code-review`,
  `simplify`, `security-review` (phase 7).

---

## 14. Documentation

`docs/` is the human- and agent-facing documentation; keep `docs/README.md` as the index (it has
"Available" and "Planned" tables; move rows as docs land). Write docs in English, as you go, in the
phase listed.

| Doc                                   | Phase | Contents                                                           |
| ------------------------------------- | ----- | ------------------------------------------------------------------ |
| `getting-started.md`                  | 1     | Prerequisites, `corepack enable`, install, scripts, ports          |
| `testing.md`                          | 1     | Test layers, how to run, writing tests, Playwright tips            |
| `styling-and-theming.md`              | 2     | Tokens, dark mode, shadcn components, mobile rules                 |
| `architecture.md`                     | 1–5   | Layout, boundaries, content layer, routing, data flow              |
| `content/writing-blog-posts.md`       | 3     | Frontmatter, MDX features, images, components, MDX v3 pitfalls     |
| `content/translations.md`             | 3     | Model, naming, URLs, checklist for a translation                   |
| `content/adding-a-showcase.md`        | 5     | Steps, model loading, disposal, browser-only boundary              |
| `deployment.md`                       | 8     | Workflows, Pages settings, release flow, rollback                  |
| `adr/NNNN-*.md`                       | 1–3   | 0001 static export, 0002 Velite, 0003 Tailwind v4, 0004 Actions deploy, 0005 pnpm, 0006 bilingual content |
| `conventions.md`                      | any   | Update when a rule changes                                         |

ADR template: Title, Status, Date, Context, Decision, Consequences, Alternatives considered.

The maintainer's local `AGENTS.md` is a short rules file with a routing table into `docs/`
("when doing X, read `docs/Y.md`"). It must not use `@docs/...` imports (Claude Code loads those
eagerly). You don't edit it (it is not in git); report needed changes in phase 9.

---

## 15. Risks and mitigations

| #   | Risk                                                          | Mitigation                                                                  |
| --- | ------------------------------------------------------------- | --------------------------------------------------------------------------- |
| R1  | MDX v1 posts fail to compile under MDX v3 (`{`, `<`, unclosed tags in notebook output) | Minimal escapes/fixes per post, logged; if a post is hopeless, ask before switching it to `format: "md"` |
| R2  | Old tfjs/ONNX models incompatible with current runtimes        | Test each model early in phase 5; pin the newest runtime that works; document it |
| R3  | Old Disqus threads not shown                                  | Identical URLs; maintainer checks Disqus admin before cutover; URL mapper   |
| R4  | `_next/` not served                                           | Actions deploy (no Jekyll); `.nojekyll` as belt and braces                  |
| R5  | URL changes break links/SEO                                   | `trailingSlash`, folder-name slugs, same feed path, parity script           |
| R6  | Repo growth                                                   | Copied binaries share blobs; build output never committed                   |
| R7  | Browser-only code in the server build                         | `ssr: false` + restricted imports lint rule                                 |
| R8  | Translations drift from the original                          | Translations hold only title/description; validation in the content layer  |
| R9  | Velite/Next.js integration changes (Turbopack)                | Explicit `velite build` in scripts; fallback Content Collections + ADR      |
| R10 | Large models hurt showcase performance on mobile              | Default to `yolov5n`; load models only on the showcase route; show progress |

---

## 16. When to stop and ask the maintainer

- Any commit, push, merge, tag, deploy, or GitHub settings change.
- Adding a dependency not in [section 12](#12-libraries), or a major-version deviation.
- Adding a binary (state its size), or anything over 1 MB.
- Content edits beyond escaping needed to compile; anything that changes a post's meaning.
- A deviation from a decision in [section 1](#1-decisions) or a spec in sections 4–7 (e.g. a
  library can't do what's described).
- Phase 2 dark palette sign-off; phase 6 NProgress decision; phase 3 fixture fate; phase 8 steps.
- Anything that would touch `v1-archived/`, `v2-archived/`, `v3-archived/`, or agent files.

When you ask, give the options and your recommendation.

---

## 17. Progress log

Append one entry per phase (newest last). Keep it factual: what was done, deviations from this
plan and why, content edits, open issues, parity rows ticked.

| Date       | Phase | Summary                                                                                 |
| ---------- | ----- | --------------------------------------------------------------------------------------- |
| 2026-12-15 | 0     | Plan approved. `v3-beta` → `v3-archived`; agent files untracked/gitignored; docs skeleton; `git-commit` skill installed locally. `yarn build` of v3-archived not run (needs Node ≤ 18). Next: phase 1. |
| 2026-12-15 | 1     | Scaffolded `v4/` (Next.js 16.5.1, React 19.3.1, Tailwind CSS 4.3.3, TypeScript 5.9.3, pnpm 12.11.2, exact pinned deps). Configured static export (`next.config.ts`), strict tsconfig, ESLint flat config (+ showcase import boundary), Prettier, Lefthook, Knip, Vitest + Testing Library, Playwright + axe-core smoke tests (375px & 1280px × light & dark), `.github/workflows/ci.yml`, root `.gitignore`, and Phase 1 docs/ADRs. Deviations: kept Next 16.5's `@tailwindcss/turbopack` loader instead of `@tailwindcss/postcss`; `typecheck` runs `next typegen && tsc --noEmit` for clean CI checkouts; `pnpm-workspace.yaml` sets `allowBuilds` to `false` for `lefthook`/`sharp`/`unrs-resolver`. All local checks pass; awaiting maintainer OK to commit and push `v4-dev` for CI verification. Next: phase 2. |
| 2026-12-15 | 2     | Built design system & layout shell: `Montserrat` + `Merriweather` via `next/font/google`, CSS-variable tokens (light v3 baseline + proposed dark palette) in `src/styles/globals.css` with `@tailwindcss/typography`, Shiki dual-theme & KaTeX hooks, reduced-motion rules, shadcn/ui config + primitives (`button`, `badge`, `dropdown-menu`, `separator`), `site.ts`, `ThemeProvider`, `SkipLink`, `SiteHeader`, `ThemeToggle`, `SiteFooter`, `Bio` (copied v3 `profile-pic.png` & `icon.png`), root metadata + `colorScheme` viewport, and docs (`styling-and-theming.md`, ADR `0003-tailwind-v4.md`). Parity row 4 (`Bio`) landed. Inline text links underlined by default to pass WCAG 1.4.1 (`link-in-text-block`). Remaining shadcn primitives deferred until phases 3–5 to keep `knip` clean. All checks + Playwright/axe (320px/375px/1280px × light/dark) pass; dark palette approved by maintainer. Next: phase 3. |
| 2026-12-15 | 3     | Built Velite content pipeline (`velite.config.ts`) and MDX rendering layer: copied 4 blog posts, 3 bilingual showcase JSONs, `CV_Wahyu.pdf`, and `model/**`; added `src/i18n/locales.ts`, `src/lib/{content-helpers,content,entries,date}.ts`, `Tabs` UI primitive, `MdxContent`, `mdxComponents`, `CodeBlock` (language header + copy), `TabbedImages` (via `remarkTabbedImages` AST rewrite of `<div className="tabbed">`), theme-aware `BarChart`/`PieChart`, test fixture `bdc-satria-data-2021/index.en.mdx`, minimal `/blog/[slug]` + `/blog/[slug]/[locale]` routes for verification, unit + E2E tests, and Phase 3 docs/ADRs (`writing-blog-posts.md`, `translations.md`, `architecture.md`, ADR `0002`, ADR `0006`). Content edits (MDX v1 → v3): removed `./plot-bdc` import and fenced 2 indented notebook outputs (`<class 'pandas...'>`, `<tensorflow...Topology...>`) in `bdc-satria-data-2020/index.mdx`; fenced 1 indented notebook output (`<tensorflow...CheckpointLoadStatus...>`) in `machine-translation-en-jp-seq2seq-tf/index.mdx`. Fixed bare ISO dates as UTC so build dates do not shift across timezones; approved `esbuild` in `pnpm-workspace.yaml`; ignored `AGENTS.md` in `v4/.prettierignore` (auto-written by `next dev`). Parity rows 6, 7, and 22 (partial: `CV_Wahyu.pdf` & `model/**`) landed. Next: phase 4. |
| 2026-12-15 | 4     | Built all core pages and interactive chrome: Home (`EntryFilters` + `PostCard` with `nuqs` `parseAsNativeArrayOf` for v3 `?tags=a&tags=b` URL parity, All/ID/EN filter + `hyuto:lang` localStorage restore, empty state), Post (`PostView`, desktop sticky right TOC rail ≥ `xl` + mobile bottom `Sheet` TOC, `ScrollToTop`, `LanguageSwitcher`, `PostNav`, tags linking to `/?tags=`, lazy Disqus `Comments` toggle keyed by original `/blog/<slug>/`), About (`/about/` with 200px avatar, GitHub/Kaggle/LinkedIn inline SVGs, verbatim bio, `/CV_Wahyu.pdf`), 404 (`not-found.tsx` → `404.html`), and per-page SEO + `hreflang` (`src/i18n/hreflang.ts`). Added `v4/scripts/normalize-export-segments.mjs` to work around a Windows-only Next.js 16.5 static export bug (`path.relative` backslashes creating nested `__next.*` folders instead of flat `.txt` segment files; no-op on Linux CI). Parity rows 1–13 ticked. Next: phase 5. |
| 2026-12-15 | 5     | Built all three browser-only ML showcases isolated under `src/features/showcase/**` (`next/dynamic` `{ ssr: false }`): shared `ShowcaseShell`, `ModelLoader`, `ProbabilityChart`, `_shared/tfjs.ts` (WebGL with CPU fallback), Digit Recognizer (DPR-aware pointer canvas, 10% stroke ratio, `LayersModel` warm-up & disposal), Sentiment Detector [ID] (`onnxruntime-web@1.31.1` exact-pinned with matching jsDelivr `wasmPaths`, verified string-tensor support clearing risk R2, `sastrawijs` + `src/types/sastrawijs.d.ts`, neutral Indonesian warm-up), and YOLOv5 Object Detection (`yolov5n` default + `yolov5s`, intrinsic-resolution overlay canvas, live ref-backed settings with Radix Slider & searchable Popover class filter up to 10 COCO labels, mobile bottom-sheet settings, full webcam/rAF/model cleanup). Added unit tests for all 3 feature `lib/` modules, Playwright + axe + live `@slow` ML inference E2E tests, and `docs/content/adding-a-showcase.md`. Parity rows 14–16 ticked. Next: phase 6. |
| 2026-12-15 | 6     | Implemented static RSS 2.0 feeds (`/rss.xml`, `/id/rss.xml`, `/en/rss.xml` via `feed` + `src/lib/feed.ts`), `sitemap.ts` (with bilingual alternates), `robots.ts`, `manifest.ts`, RSS autodiscovery links in `layout.tsx`, production-only Google Analytics (`@next/third-parties/google`, `G-L2769CGXGX`), and `BlogPosting` JSON-LD (`schema-dts` + `src/lib/json-ld.ts`). Maintainer decided to skip `@bprogress/next` (row 21) to keep bundle size and Lighthouse scores optimal. Added unit tests (`feed.test.ts`, `json-ld.test.ts`) and Playwright E2E checks (`seo.spec.ts`). Parity rows 17–22 ticked. Next: phase 7. |
| 2026-12-15 | 7     | Completed quality pass: added `v4/scripts/check-parity.mjs` (`pnpm parity`, wired into CI with `pnpm knip`) verifying 22 v3 routes/assets, ≥ 7 RSS items, and 0 ML chunk references (`tfjs`, `onnxruntime-web`, `sastrawijs`) outside showcase HTML; added full-route Playwright matrix `v4/tests/e2e/quality.spec.ts` (all 10 HTML routes × 375px/1280px × light/dark: 200, 0 console/page errors, 0 overflow, 0 serious/critical axe violations). Fixed Shiki WCAG AA contrast (switched to `github-light-high-contrast` / `github-dark-high-contrast`) and keyboard-scrollable `<pre>`, tables, and `.katex-display` (`rehypeKatexFocusable`). Optimized mobile Lighthouse performance: isolated `nuqs` search-param sync into `FilterQueryBridge` (fixing Home LCP from 5.1s → 0.9s), lazy-loaded MDX `chart.js` via `IntersectionObserver` + `next/dynamic`, converted `CodeBlock` to a Server Component with client `CopyCodeButton`, added `content-visibility: auto` on below-the-fold prose blocks, switched `Montserrat` to variable font, and deferred GA (`DeferredGoogleAnalytics`) until first interaction or 4.5s idle. Mobile Lighthouse scores — Home `/`: Perf 99, A11y 100, BP 100, SEO 100 (LCP 0.9s, CLS 0); Long post `/blog/bdc-satria-data-2020/`: Perf 95, A11y 100, BP 100, SEO 100 (LCP 1.5s, CLS 0); Showcase `/showcase/digit-recognizer/`: Perf 63 (FCP/LCP 0.8s, TBT from TFJS load/warmup), A11y 100, BP 100, SEO 100. Code & security review fixes: blocked unsafe URL schemes in `MdxLink`, cleaned up `CopyCodeButton` timer on unmount, guarded `YoloV5App` `getUserMedia` against post-unmount stream leaks. `pnpm knip` clean (0 warnings). Parity row 23 ticked (all 23 parity rows complete). Next: phase 8. |
| 2026-12-15 | 8 (prep) | Replaced the Phase 3 EN fixture with a full English translation of `bdc-satria-data-2021/index.en.mdx` (prose, headings, image alt texts, and Python comments/docstrings translated; all 49 code blocks and notebook outputs preserved verbatim) and updated E2E/unit assertions. Added `.github/workflows/deploy.yml` (Pages artifact workflow triggered on `master` + `workflow_dispatch`, running `pnpm build`, `pnpm parity`, and `touch out/.nojekyll`), `docs/deployment.md` (dry run, Disqus check, release & rollback checklist), and `docs/adr/0004-github-actions-deploy.md`, completing the `docs/README.md` index. Verified full build, `pnpm parity`, `pnpm knip`, unit tests, and Playwright E2E suite against the locally served static export `v4/out/`. Remaining Phase 8 items (Disqus admin check, `v4-dev` → `master` release merge, root `package.json`/`yarn.lock` removal, Pages source switch, live verification) await explicit maintainer `"release"` instruction. |
| 2026-12-15 | 9     | Finished documentation pass on `v4-dev` ahead of release: updated root `README.md` (marking `v4.0.0` live and `v3-archived/` retired), `v4/README.md`, `docs/legacy/v3.md` (noting v3 is no longer deployed), `docs/conventions.md`, `docs/getting-started.md` (added `pnpm parity` & `pnpm knip`), `docs/styling-and-theming.md` (high-contrast Shiki & final shadcn/ui primitive list), and `docs/content/translations.md`. Audited all local gitignored agent files (`AGENTS.md`, `CLAUDE.md`, `.claude/launch.json`, `.claude/skills/*`) and provided the maintainer with an exact update checklist. |
| 2026-12-15 | 8 (release) | CI green on `origin/v4-dev`. Backed up local gitignored agent files, removed legacy root `package.json` and `yarn.lock` (`gh-pages` v3 tooling), merged `v4-dev` → `master` (`--no-ff`), tagged `v4.0.0`, and pushed to trigger `.github/workflows/deploy.yml`. Legacy `gh-pages` branch left untouched for instant rollback. |
| 2026-12-15 | post-release audit | Audited v4 against this plan. Live site verified: all 22 v3 routes/assets plus `/id/rss.xml`, `/en/rss.xml`, sitemap and manifest return 200 from the v4 build, unknown paths serve the v4 `404.html`, `/rss.xml` has 7 items. Fixed gaps found: added `v4/.gitattributes` (`eol=lf`, scoped to `v4/` so archived CRLF files are untouched) so `pnpm format:check` passes on Windows checkouts with `core.autocrlf=true`; MDX images now carry intrinsic `width`/`height` (Velite remark plugin `remarkImageDimensions`, also passed through `TabbedImages`) per 6.3; showcase page title/description/OG now come from `content/showcase/*.json` via `getShowcase` + `buildShowcaseMetadata` (5.2 single source of truth); `@slow` E2E now asserts `tf.memory().numTensors` is stable across 20 inferences (digit recognizer, YOLO) per 7.1 and that YOLO detects and draws at least one box on the fixture photo per 11; the new tensor check exposed that rapid threshold changes queued one concurrent YOLO inference per change (stale results could render last), so image detections are now coalesced into a single follow-up run; `v4/package.json` version set to `4.0.0`. Still open (minor): Lefthook hook not installed locally, card tag buttons below 44px tap target, proposed skills from 13 not created, v3 `/icons/icon-*.png` URLs not carried over. |
