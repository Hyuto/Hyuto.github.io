# v3 → v4 Migration Plan

> Status: **approved** (all open decisions confirmed on 2026-12-15). Phase 0 in progress.
> Created: 2026-12-15 · Last updated: 2026-12-15

## 1. Decisions at a glance

| #   | Requirement                 | Decision                                                                                       |
| --- | --------------------------- | ---------------------------------------------------------------------------------------------- |
| 1   | Archive v3                  | `git mv v3-beta v3-archived` (does not affect the live site, which is served from `gh-pages`)  |
| 2   | v4 folder name              | **`v4/`** (rationale below)                                                                    |
| 3   | Stack                       | Next.js (App Router, latest stable) + React 19 + Tailwind CSS v4 + TypeScript                  |
| 4   | UI concept                  | Same as v3 (single-column blog, serif body, Montserrat headings), rebuilt mobile-first        |
| 5   | GitHub Pages friendly       | `output: "export"` (static HTML), `trailingSlash: true`, deployed with GitHub Actions          |
| 6   | Feature parity with v3      | Checklist in [section 5](#5-v3--v4-parity-checklist); must be green before cutover             |
| 7   | Senior-level code           | Strict TS, typed and validated content layer, clear server/client boundary, CI, tests         |
| 8   | Light & dark mode           | `next-themes` + CSS-variable design tokens + Tailwind `dark:` variant; defaults to system      |
| 9   | Skills & libraries          | [Section 7](#7-proposed-libraries) and [section 8](#8-agent-skills)                            |
| 10  | TypeScript                  | `strict: true` + `noUncheckedIndexedAccess`                                                    |
| 11  | Package manager             | pnpm, pinned through the `packageManager` field + Corepack                                     |
| 12  | Documentation               | `docs/` at the repo root; lean `AGENTS.md` that routes to it ([section 9](#9-documentation))   |
| 13  | Language                    | Code, comments, docs, commit messages: **English**. Content: **Indonesian and English**, reader-selectable ([section 3](#3-bilingual-content-id--en)) |
| 14  | Commits                     | Always through the `git-commit` skill (Conventional Commits, English) ([section 8](#8-agent-skills)) |
| 15  | Branches                    | `master` is release-only; v4 is developed on `v4-dev` and merged when releasing ([conventions](../conventions.md#branches)) |
| 16  | Agent files                 | `AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`, `skills-lock.json` are gitignored and kept local; commits carry no `Co-Authored-By` / AI attribution lines |

### Why `v4/` (not `v4-beta` / `v4-next`)

- The other folders follow `vN-<status>`; "live" status belongs in the README and `AGENTS.md`.
  A bare name never needs another rename once v4 is stable (v3 kept its `-beta` suffix for years
  while being the live site).
- Short, stable paths for CI, skills, and `launch.json`.
- When v5 comes, it is `git mv v4 v4-archived`, exactly like today.

## 2. v3 inventory (what must move)

**Routes**

| Route                         | v3 source                                      | Notes                                                                 |
| ----------------------------- | ---------------------------------------------- | --------------------------------------------------------------------- |
| `/`                           | `pages/index.js`                               | Merged blog + showcase list sorted by date, AND tag filter `?tags=a&tags=b`, "Showcase" badge, language badge, RSS link |
| `/about/`                     | `pages/about/index.js`                         | Profile picture, socials (GitHub, Kaggle, LinkedIn), bio, CV link     |
| `/blog/<slug>/`               | `templates/blog-post.js` + MDX                 | TOC, scroll-to-top, tags linking to `/?tags=`, bio, prev/next, Disqus behind a show/hide button |
| `/showcase/digit-recognizer/` | tfjs + react-sketch-canvas + chart.js          | Model in `static/model/digit-recognizer/`                             |
| `/showcase/sa-corona/`        | onnxruntime-web (CDN) + sastrawijs + chart.js  | ONNX model in `static/model/sa-model/`, string-tensor input           |
| `/showcase/yolov5-tfjs/`      | tfjs + webcam/image + multiselect              | yolov5n and yolov5s models in `static/model/`, labels JSON            |
| `/404`                        | `pages/404.js`                                 | GitHub Pages serves `404.html`                                        |
| `/rss.xml`                    | `gatsby-plugin-feed`                           | Blog + showcase combined                                              |
| `/CV_Wahyu.pdf`, `/robots.txt`, `/model/**` | `static/`                        | Models total ~40 MB                                                   |

**MDX features** (4 posts, 388–2714 lines each, converted from notebooks): math (`remark-math` +
KaTeX), Prism highlighting with a language label, responsive tables, `<div className="tabbed">`
image tabs, relative images (max 630px), responsive iframes, heading anchors, TOC (depth 2), and a
local component (`bdc-satria-data-2020/plot-bdc.js`, chart.js).

**Other:** Google Analytics (`G-L2769CGXGX`), Disqus (`hyuto`), web manifest + icon, NProgress,
Montserrat + Merriweather fonts, `siteMetadata` (title, author, socials).

**Found during the inventory (fixed in v4, not carried over):**

- `components/pyodide-loader.js` is not used by any page.
- onnxruntime-web is loaded from a CDN **without a pinned version**
  (`onnxruntime-web/dist/ort.min.js`), so any new release can break the showcase.
- The TOC uses `window.screen.width` instead of the viewport width: wrong in non-maximised
  windows and not responsive.
- The Disqus `identifier` is `location.key` (random / `"initial"`), not the slug. Check in the
  Disqus dashboard how existing threads are mapped (risk R3).
- `useEffect(async () => ...)` in showcases, many inline styles, hard-coded black colours (not
  dark-mode ready).

## 3. Bilingual content (ID / EN)

Goal: every piece of content can exist in Indonesian, English, or both, and readers choose the
language. Translations are optional, so the 4 existing single-language posts stay valid.

**Scope.** Content is bilingual: blog posts and showcase metadata (title, description). The UI
chrome (navigation, buttons, labels) and showcase app UI are English, matching the code language
(see open decision 5).

**Content model.**

```
content/blog/<slug>/
├─ index.mdx        # original version, frontmatter `lang: id | en` (required, as in v3)
├─ index.en.mdx     # optional translation (filename locale must differ from the original)
└─ *.png            # images shared by all language versions
content/showcase/<slug>.json
  { "slug", "date", "tags", "title": { "en": "...", "id": "..." }, "description": { ... } }
  # plain strings are still accepted and treated as English
```

The Velite schema validates this: a translation must have a matching original, its locale must be
`id` or `en`, and `date`/`tags` come from the original so the versions never drift.

**URLs** (v3 URLs stay unchanged, which keeps SEO, links, and Disqus intact):

| URL                        | Serves                                                  |
| -------------------------- | ------------------------------------------------------- |
| `/blog/<slug>/`            | Original version (as today)                             |
| `/blog/<slug>/<locale>/`   | Translation, only generated when the file exists        |
| `/?lang=en` / `/?lang=id`  | Home list filtered by language (combinable with `tags`) |
| `/rss.xml`                 | All originals (unchanged feed)                          |
| `/en/rss.xml`, `/id/rss.xml` | Per-language feeds including translations             |

**Reader experience.**

- Language switcher on posts that have more than one version (links between the versions).
- Home: language filter chips next to the tag filter; each card shows the available languages.
- The reader's choice is remembered in `localStorage`; links on the home page then point to the
  reader's language when a translation exists. It never redirects on page load (static export,
  and redirects would hurt SEO and the back button).
- SEO: `<link rel="alternate" hreflang>` between versions, `x-default` = original, `lang`
  attribute on the `<article>` element, per-locale `og:locale`.
- Disqus: one thread per post shared by all language versions (identifier = slug).

**Static export notes.** No middleware or Next.js i18n routing is needed: translation routes are
plain `generateStaticParams` output, and the language filter is client-side URL state (`nuqs`).

## 4. v4 architecture

### 4.1 Folder layout

```
v4/
├─ content/
│  ├─ blog/<slug>/index[.<locale>].mdx   # + images next to them
│  └─ showcase/<slug>.json
├─ public/
│  ├─ CV_Wahyu.pdf
│  └─ model/**                    # copied from v3 (same git blobs, so the repo does not grow)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx               # fonts, ThemeProvider, GA, header/footer
│  │  ├─ page.tsx                 # home: list + tag/language filter
│  │  ├─ about/page.tsx
│  │  ├─ blog/[slug]/page.tsx     # original version
│  │  ├─ blog/[slug]/[locale]/page.tsx   # translations
│  │  ├─ showcase/<slug>/page.tsx # server: metadata; renders the client app
│  │  ├─ not-found.tsx            # -> 404.html
│  │  ├─ rss.xml/route.ts, [locale]/rss.xml/route.ts   # force-static
│  │  └─ sitemap.ts, robots.ts, manifest.ts
│  ├─ components/
│  │  ├─ ui/                      # primitives (shadcn/ui: button, badge, sheet, tabs, ...)
│  │  ├─ layout/                  # site-header, site-footer, theme-toggle, bio
│  │  ├─ post/                    # post-card, filters, toc, post-nav, language-switcher, comments
│  │  └─ mdx/                     # mdx-components, tabbed-images, code-block, charts
│  ├─ features/showcase/<slug>/   # client app + hooks + lib (inference, pre/post-processing)
│  ├─ i18n/                       # locale list, labels, hreflang helpers
│  ├─ lib/                        # content.ts (queries), date.ts, cn.ts, feed.ts
│  ├─ config/site.ts              # replaces siteMetadata (values unchanged)
│  └─ styles/globals.css          # Tailwind v4 @theme + light/dark tokens + prose
├─ velite.config.ts               # content schema (zod) + MDX pipeline
├─ next.config.ts, tsconfig.json, eslint.config.mjs, prettier.config.mjs
├─ vitest.config.ts, playwright.config.ts
└─ package.json                   # "packageManager": "pnpm@<version>"
```

Rules this layout enforces:

- **Server Components by default.** Only interactive pieces (`filters`, `theme-toggle`, mobile
  `toc`, `comments`, `language-switcher`, showcase apps) are `"use client"`.
- **Browser-only libraries** (tfjs, onnxruntime-web, camera, canvas) are imported only inside
  `features/showcase/**`, through `next/dynamic` with `{ ssr: false }` from a client wrapper. They
  never run during the build and never land in other pages' bundles (enforced with ESLint
  `no-restricted-imports`).
- **Pure logic is separate from UI** (pre/post-processing, YOLO NMS, tokenisation, sorting and
  filtering entries) and lives in `lib/` or `features/**/lib`, so Vitest can test it without a
  browser.
- **One source of truth for content**: pages, RSS, and sitemap all read the typed content layer.

### 4.2 Content pipeline (MDX)

- **Velite** as the content layer: zod schema for the frontmatter (same fields as v3: `title,
  date, description, lang, tags`); a validation error fails the build; produces typed data and
  copies relative images into `public/` with width/height (no layout shift). Fallback if Velite
  does not work with the current Next.js release: Content Collections.
- Plugins: `remark-gfm`, `remark-math` + `rehype-katex` (rendered at build time, no KaTeX JS in
  the browser), `rehype-slug` + `rehype-autolink-headings`, `rehype-pretty-code` (Shiki, **dual
  light/dark theme**, language label), TOC from Velite.
- `tags` stays a `"a, b, c"` string in frontmatter so posts need no edits; it is transformed into
  an array while parsing.
- MDX v3 is stricter than MDX v1 (`{`, `<` in text, unclosed HTML). Post edits are **minimal** and
  limited to what breaks the build.
- `<div className="tabbed">` keeps working through a `div` component override (no post edits),
  rendered with an accessible Tabs component (keyboard, ARIA).
- The local component (`plot-bdc`) moves to `src/components/mdx/` and is registered as an MDX
  component; the `import` line in the post is removed (one-line diff).

### 4.3 UI, mobile, and theming

The v3 look stays: ~42rem reading column, serif body (Merriweather), sans headings (Montserrat),
`#005b99` accent, "Showcase" and language badges. What changes:

- **Fonts** through `next/font/google` (self-hosted at build time, no layout shift).
- **Semantic colour tokens** (`--background`, `--foreground`, `--muted`, `--primary`, `--border`,
  `--code-bg`, ...) for light and dark, mapped into Tailwind with `@theme`. No hard-coded colours
  in components.
- **Dark mode**: `next-themes` (`attribute="class"`, default `system`, no flash), three-state toggle
  (light / dark / system) in the header. Shiki dual theme; KaTeX and chart.js follow the tokens.
- **Typography**: `@tailwindcss/typography` (`prose` + `dark:prose-invert`), tuned to match v3.
- **Mobile-first**:
  - Compact header with theme and language controls; tap targets ≥ 44px; `safe-area-inset`.
  - TOC: sticky right sidebar at `xl`; on mobile an "On this page" button opening a bottom sheet
    (instead of a floating hamburger covering the content).
  - Code blocks and tables scroll horizontally inside their own container so the page never
    widens; images and iframes are responsive (`aspect-video`).
  - Tags and languages are wrapping chips; active filters can be cleared one by one or all at once.
  - Showcases: the digit canvas fits the screen width and uses pointer events with
    `touch-action: none` (drawing with a finger does not scroll the page); YOLO uses the rear
    camera on phones (`facingMode: "environment"`), `playsInline`, settings in a sheet.
- **Accessibility**: landmarks, skip link, focus rings, `prefers-reduced-motion`, AA contrast in
  both themes (checked automatically with axe in Playwright).

### 4.4 Static export & GitHub Pages

- `next.config.ts`: `output: "export"`, `trailingSlash: true` (URLs identical to Gatsby's
  `/blog/<slug>/`), `images: { unoptimized: true }`. This is a user page (`hyuto.github.io`), so
  **no `basePath`**.
- Static export limits respected: no middleware, no runtime dynamic routes, route handlers are
  static GETs only, `useSearchParams` wrapped in `<Suspense>`.
- **Deploy with GitHub Actions** (`actions/upload-pages-artifact` + `actions/deploy-pages`):
  - Push to `v4-dev` and pull requests → lint, typecheck, test, build (no deploy).
  - Push to `master` (release merges only, see [branching](../conventions.md#branches)) → build →
    deploy.
  - No Jekyll step, so `_next/` is served correctly (if the `gh-pages` branch is kept instead,
    `.nojekyll` is required).
  - Build output never enters git history (better than `--no-history`).
  - One manual step for the repo owner: Settings → Pages → Source = "GitHub Actions".
- Production browser source maps stay off (Next.js default).
- `@next/bundle-analyzer` replaces `build-report.html`.

## 5. v3 → v4 parity checklist

| v3 feature                                         | v4 implementation                                              |
| -------------------------------------------------- | -------------------------------------------------------------- |
| Merged blog + showcase list sorted by date         | `lib/content.ts` `getAllEntries()` (server, at build time)     |
| Tag filter `?tags=a&tags=b` (AND)                  | `nuqs` (typed URL state), same query format so old links work  |
| Showcase and language badges, date format          | `Badge` + `Intl.DateTimeFormat` ("MMMM DD, YYYY")              |
| Bio + About link                                   | `components/layout/bio.tsx`                                    |
| About page + socials + CV                          | `app/about/page.tsx`, inline brand SVG icons                   |
| MDX: math, code, tables, tabbed images, iframes, anchors, images | Velite pipeline (4.2)                            |
| Chart component inside a post                      | `components/mdx/charts.tsx` (chart.js, theme-aware)            |
| TOC                                                | `xl` sidebar + mobile bottom sheet                             |
| Scroll to top                                      | Button after 300px, respects `prefers-reduced-motion`          |
| Post tags → `/?tags=`                              | Same                                                           |
| Prev / next post                                   | From date order in the content layer                           |
| Disqus, hidden until clicked                       | `disqus-react`, script loaded only when the button is clicked  |
| 3 showcases                                        | `features/showcase/*`, same behaviour, responsive UI           |
| RSS `/rss.xml` (blog + showcase)                   | `app/rss.xml/route.ts` + `feed` (plus per-language feeds)      |
| GA `G-L2769CGXGX`                                  | `@next/third-parties/google`                                   |
| Manifest + icon                                    | `app/manifest.ts`, `app/icon.png`                              |
| Navigation progress bar                            | `@bprogress/next` (optional, small)                            |
| 404                                                | `app/not-found.tsx`                                            |
| `/CV_Wahyu.pdf`, `/robots.txt`, `/model/**`        | `public/` + `app/robots.ts`                                    |
| SEO (title template, OG, Twitter)                  | Metadata API + `sitemap.ts` (new) + JSON-LD Article (new) + hreflang (new) |

Automated verification: a script that diffs the list of routes/HTML files produced by the v3 and
v4 builds, plus Playwright smoke tests for every route at mobile and desktop widths in light and
dark mode.

## 6. Phases

All work happens on `v4-dev`; `master` is release-only and receives no commits until the phase 8
cutover merge. The live site stays v3 until then.

| Phase | Scope                                                                                       | Done when                                         |
| ----- | ------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| 0     | `git mv v3-beta v3-archived`; move v3 details out of `AGENTS.md` into `docs/legacy/v3.md`; rewrite `AGENTS.md` as the lean rules file; create `docs/README.md`; install the `git-commit` skill at project level; update `launch.json` and project skills to the new paths | v3-archived still runs `yarn build`; `AGENTS.md` ≤ ~100 lines |
| 1     | Scaffold `v4/` (create-next-app: TS, Tailwind, App Router, `src/`, pnpm), ESLint/Prettier, strict tsconfig, Vitest, Playwright, lefthook, CI (lint + typecheck + test + build) | `pnpm lint && pnpm typecheck && pnpm test && pnpm build` green |
| 2     | Design tokens, fonts, `globals.css`, ThemeProvider + toggle, layout (header, footer, bio), `ui/` primitives | Empty shell correct in all 4 combinations (mobile/desktop × light/dark) |
| 3     | Velite + MDX pipeline + bilingual content schema; copy content and images; fix posts that fail to compile | All 4 posts render; math/code/tabs/images correct; a sample translation renders |
| 4     | Home with tag + language filters, About, post page (TOC, prev/next, tags, scroll-up, language switcher, comments), 404 | Parity rows 1–13 green                        |
| 5     | Showcases: digit-recognizer → sa-corona → yolov5-tfjs (simplest first); tfjs 4.x, onnxruntime-web from npm (pinned version, versioned wasm CDN path) | All 3 run on desktop Chrome and a phone, no tensor leaks |
| 6     | RSS (global + per-language), sitemap, robots, manifest, GA, metadata/OG, hreflang, JSON-LD  | Feed and metadata validators pass                 |
| 7     | QA: Playwright + axe, Lighthouse (target ≥ 95 performance/a11y/SEO on mobile), bundle review | All checks green                                 |
| 8     | Actions deploy workflow, switch the Pages source, cutover = first release merge `v4-dev` → `master` + tag `v4.0.0`; verify old URLs and Disqus threads | Live site is v4, every old URL returns 200       |
| 9     | Fill in `docs/` (written incrementally from phase 1), README, `CLAUDE.md`, project skills   | A newcomer can set up and deploy from the docs alone |

## 7. Proposed libraries

**Core**

| Need                 | Library                                                                  |
| -------------------- | ------------------------------------------------------------------------ |
| Framework            | `next`, `react`, `react-dom`, `typescript`                               |
| Styling              | `tailwindcss` v4, `@tailwindcss/typography`, `clsx` + `tailwind-merge` (`cn()`), `class-variance-authority` |
| UI components        | shadcn/ui (Radix primitives, source copied into the repo and owned by us) |
| Icons                | `lucide-react` (+ 3 inline brand SVGs: GitHub, Kaggle, LinkedIn)         |
| Theme                | `next-themes`                                                            |
| Content              | `velite`, `remark-gfm`, `remark-math`, `rehype-katex`, `rehype-slug`, `rehype-autolink-headings`, `rehype-pretty-code`, `shiki` |
| URL state            | `nuqs`                                                                   |
| SEO / feeds          | Built-in Metadata API, `feed`, `schema-dts` (JSON-LD types)              |
| Analytics / comments | `@next/third-parties`, `disqus-react`                                    |
| Showcases            | `@tensorflow/tfjs` 4.x, `onnxruntime-web`, `chart.js` + `react-chartjs-2`, `sastrawijs` |

Removed: `react-helmet`, `gatsby-*`, `hamburger-react`, `multiselect-react-dropdown` (→ shadcn
Popover + Command), `react-sketch-canvas` (→ ~60-line pointer-events canvas, better on touch
screens), `@react-icons/all-files`, `typeface-*`, `use-query-params`.

No i18n framework (`next-intl` etc.): the UI chrome is English and content translations are
files, so a small `src/i18n/` module is enough. Revisit if the UI itself becomes bilingual.

**Dev tooling**

| Need                 | Library                                                          |
| -------------------- | ---------------------------------------------------------------- |
| Lint                 | ESLint 9 flat config + `eslint-config-next` + `typescript-eslint` |
| Format               | Prettier + `prettier-plugin-tailwindcss` (consistent class order) |
| Git hooks            | `lefthook` (format + lint staged files)                          |
| Unit tests           | `vitest` + `@testing-library/react`                              |
| E2E / visual / a11y  | `@playwright/test` + `@axe-core/playwright`                      |
| Bundle               | `@next/bundle-analyzer`                                          |
| Dead code / deps     | `knip` (unused files, exports, dependencies)                     |
| Node version         | `.nvmrc` (Node LTS) + `engines` in `package.json`                |
| Optional             | Lighthouse CI in GitHub Actions; Renovate for dependency updates |

## 8. Agent skills

**Commit skill (required).** All commits go through the `git-commit` skill from
[`Hyuto/skills`](https://github.com/Hyuto/skills): it groups changes into logical commits, writes
Conventional Commit messages in English, shows the plan, and commits only after explicit
confirmation. Never runs `--no-verify`.

```sh
npx skills add Hyuto/skills --skill git-commit
```

Current state: installed user-level at `~/.agents/skills/git-commit`, which Claude Code does not
read (it reads `~/.claude/skills/` and `.claude/skills/`). Phase 0 installs it at project level
so every agent working in this checkout gets it (`.claude/skills/` for Claude Code, `.agents/skills/` for
other agents; these folders are gitignored, decision 16; check `npx skills add --help` for the agent/scope flags). This also changes the
repo's commit style from free-form messages to Conventional Commits.

**Update existing project skills** (`.claude/skills/`) to v4 + pnpm:

- `/check` → `pnpm format:check && pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
- `/new-blog-post` → frontmatter per the Velite schema, MDX v3 rules, optional translation file.
- `/new-showcase` → JSON (bilingual title/description) + `app/showcase/<slug>/page.tsx` +
  `features/showcase/<slug>/`.
- `/deploy` → deploys happen through Actions; the skill only triggers `workflow_dispatch` or
  reports status (still manual-only).

**New skills:**

- `/translate-post` - create `index.<locale>.mdx` for an existing post: translate prose only,
  keep code, math, image paths, and component markup byte-identical, then build.
- `/migrate-post` - port one v3 post (MDX v1) to v4 (MDX v3): fix rejected syntax with a minimal
  diff, build, and compare the render.
- `/ui-review` - open routes in the browser pane in 4 combinations (viewport × theme), take
  screenshots, check the console and axe, report issues.
- `/parity-check` - diff v3 vs v4 route/file output and RSS items.
- `/new-adr` - create an Architecture Decision Record in `docs/adr/` from a fixed template.

**Built-in skills useful during the work:** `frontend-design` (visual direction, typography),
`code-review` and `simplify` (per-phase review), `security-review` (before cutover), `dataviz`
(charts in showcases and posts that work in light and dark).

## 9. Documentation

### 9.1 Principle: lean `AGENTS.md`, details lazy-loaded from `docs/`

> `AGENTS.md`, `CLAUDE.md`, and `.claude/` are local, gitignored files (decision 16). The rules
> below describe how they are written; everything a human contributor needs is in `docs/`.

`AGENTS.md` is loaded into every agent session (Claude Code loads it through `@AGENTS.md` in
`CLAUDE.md`), so it only holds what an agent must know **every time**. Everything else lives in
`docs/` and is read only when the task needs it.

`AGENTS.md` contains (target ≤ ~100 lines):

1. What the repo is and which folder is live (one table).
2. Language rules: code, comments, docs, commits in English; content in `id` and/or `en`.
3. Essential commands (`pnpm dev | build | lint | typecheck | test`, run from `v4/`).
4. Hard rules: work in `v4/` only, never touch archived folders unasked, browser-only code
   boundary, never commit build output or large binaries, never change GA/Disqus/site metadata
   unasked, deploy only when asked, commits only through the `git-commit` skill.
5. Definition of done.
6. A **routing table**: "when doing X, read `docs/Y.md`".

Routing uses plain Markdown links, **not** `@docs/...` imports: `@` imports are loaded eagerly
by Claude Code and would defeat the lazy loading.

### 9.2 `docs/` layout

```
docs/
├─ README.md                    # index (mirrors the AGENTS.md routing table)
├─ getting-started.md           # Node, Corepack/pnpm, dev/build/test commands
├─ architecture.md              # folder layout, server/client boundary, content layer
├─ conventions.md               # code style, naming, language rules, commits
├─ content/
│  ├─ writing-blog-posts.md     # frontmatter, MDX features, images, components, MDX v3 rules
│  ├─ translations.md           # bilingual model, file naming, URLs, translation checklist
│  └─ adding-a-showcase.md      # steps, model-loading pattern, tensor disposal
├─ styling-and-theming.md       # tokens, dark mode, ui components, mobile rules
├─ testing.md                   # vitest, playwright, axe
├─ deployment.md                # Actions, Pages settings, rollback
├─ legacy/v3.md                 # v3 (Gatsby) notes, moved out of today's AGENTS.md
├─ adr/                         # 0001-nextjs-static-export, 0002-velite, 0003-tailwind-v4,
│                               # 0004-github-actions-deploy, 0005-pnpm, 0006-bilingual-content
└─ plans/v4-migration.md        # this document
```

Also updated: root README (versions table: v1/v2/v3 archived, v4 live), `CLAUDE.md` (Claude-only
specifics, still `@AGENTS.md`), `.claude/launch.json` (`next-dev`, port 3000).

## 10. Risks & mitigations

| #   | Risk                                                                  | Mitigation                                                                |
| --- | --------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| R1  | MDX v1 posts fail to compile under MDX v3                             | Fix per post with minimal diffs; fallback: `format: "md"` + limited components |
| R2  | Old tfjs/ONNX models incompatible with newer runtimes                 | Test each model in phase 5; if one fails, pin the runtime version that works |
| R3  | Old Disqus threads missing (v3 identifier = `location.key`)           | Keep URLs identical; check the Disqus dashboard before cutover; use Disqus URL Mapper if needed |
| R4  | `_next/` ignored by Jekyll                                            | Deploy with Actions (no Jekyll), or `.nojekyll` if the branch is kept     |
| R5  | URL changes break links and SEO                                       | `trailingSlash: true`, slug = folder name, `/rss.xml` kept; automated parity check |
| R6  | Repo growth                                                           | Binaries are copied (identical git blobs add nothing); build output is never committed |
| R7  | Browser-only libraries leak into the server build                     | `ssr: false` dynamic imports + ESLint `no-restricted-imports` outside `features/showcase` |
| R8  | Translations drift from the original (dates, tags, code)              | Schema takes `date`/`tags` from the original; `/translate-post` keeps code/math identical |

## 11. Decisions (confirmed 2026-12-15)

All six were accepted as recommended.

1. Folder name **`v4/`**.
2. Deploy moves to **GitHub Actions** (requires changing Settings → Pages → Source). The root
   `package.json`, `yarn.lock`, and `gh-pages` can then be deleted.
3. Content and models are **copied** into `v4/` (v3-archived stays intact and buildable), not moved.
4. Comments stay on **Disqus** (alternative: Giscus on GitHub Discussions, no ads/trackers, but old
   threads would not carry over).
5. UI chrome stays **English only**; only content is bilingual. (Alternative: bilingual UI too,
   which needs per-locale route trees or `next-intl` and changes the URL scheme.)
6. Translation URLs use the **`/blog/<slug>/<locale>/`** suffix so v3 URLs stay unchanged.
   (Alternative: `/<locale>/blog/<slug>/` prefixes for everything, which changes existing URLs.)
