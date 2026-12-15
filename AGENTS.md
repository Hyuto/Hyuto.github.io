# AGENTS.md

Guidance for AI coding agents (Claude Code, Codex, Cursor, etc.) working in this repository.

## What this repo is

Personal blog and ML showcase for <https://hyuto.github.io/>, served by GitHub Pages from the
`gh-pages` branch. The repo holds three generations of the site:

| Folder         | Status   | Stack                                    |
| -------------- | -------- | ---------------------------------------- |
| `v1-archived/` | Archived | Plain HTML/CSS/JS                        |
| `v2-archived/` | Archived | TypeScript + Sass + Parcel               |
| `v3-beta/`     | **Live** | Gatsby 4, React 17, MDX v1, Sass modules |

**Work in `v3-beta/` only.** Do not edit the archived folders unless explicitly asked.

## Commands

Run everything from `v3-beta/` with **yarn** (there is a `yarn.lock`; `package-lock.json` is
gitignored, so don't use npm to install).

```sh
yarn install         # install deps
yarn start           # dev server on http://localhost:8000 (GraphiQL at /___graphql)
yarn build           # production build -> v3-beta/public/ (also writes v3-beta/build-report.html)
yarn serve           # serve the production build on http://localhost:9000
yarn lint            # eslint over src/**/*.{js,jsx,md,mdx}
yarn format          # prettier --write (printWidth 100, semicolons, double quotes)
yarn clean           # gatsby clean - run this when GraphQL/schema/cache errors look stale
```

There is no test suite. "Done" means: `yarn lint` passes, `yarn build` succeeds, and the changed
page renders correctly in `yarn start` (check the browser console for errors).

Toolchain notes:

- Gatsby 4 targets Node 14-18. Newer Node versions may fail on native deps (`sharp`, `lmdb`).
  If install/build fails for that reason, use Node 18 (e.g. via `nvm`/`fnm`/`volta`) rather than
  upgrading Gatsby as a side effect.
- Don't bump major versions (Gatsby, React, MDX v1 -> v2, Chart.js, tfjs) as part of unrelated
  work. `@mdx-js/*` is pinned to v1 and `remark-math` to 3.0.1 on purpose: newer ones break
  `gatsby-plugin-mdx` 3.

## Layout of `v3-beta/`

```
gatsby-config.js     site metadata, plugins, import aliases, RSS feed (blog + showcase)
gatsby-node.js       creates /blog/<slug>/ pages from MDX; GraphQL schema for frontmatter
gatsby-browser.js    global CSS imports, use-query-params wrapper
src/
  pages/             file-based routes: index.js, 404.js, about/, showcase/<slug>/index.js
  templates/         blog-post.js (MDX post page), showcase.js (Layout for showcase pages)
  components/        bio, layout, seo, comments (Disqus), markdown (MDX renderer), loaders...
  content/blog/<slug>/index.mdx   blog posts, with their images next to them
  content/showcase/<slug>.json    showcase metadata (title, description, date, tags)
  style/             global CSS + shared SCSS modules
  images/            site icon, profile picture
static/              copied verbatim to the site root (CV PDF, ML models under static/model/)
```

### Import aliases (from `gatsby-plugin-root-import`)

Use these instead of long relative paths:

| Alias        | Path                    |
| ------------ | ----------------------- |
| `main`       | `src/`                  |
| `components` | `src/components/`       |
| `templates`  | `src/templates/`        |
| `style`      | `src/style/`            |
| `showcase`   | `src/content/showcase/` |

ESLint doesn't resolve these aliases; that's expected.

## Conventions

- **Code style:** Prettier (`.prettierrc`: printWidth 100, semi) + ESLint (`eslint:recommended`,
  `react`, `mdx`, `prettier`). `react/prop-types` is off. Function components + hooks only.
- **Styling:** per-component Sass modules named `<name>.module.scss`, imported as
  `import * as style from "./x.module.scss"` (Gatsby 4 CSS modules are named exports - default
  imports won't work). Global styles live in `src/style/style.css`. New styles should be SCSS
  (the README's to-do is to move CSS to SCSS).
- **Icons:** `@react-icons/all-files/<set>/<Icon>` with per-icon imports (keeps bundles small).
- **Anything in `src/pages/` that is a `.js` file becomes a route.** Put helpers for a showcase
  in `src/components/` or a non-`.js` file (e.g. `labels.json`), never as a sibling `.js` file.
- **Browser-only code:** Gatsby renders pages in Node during `gatsby build`. Never touch
  `window`, `document`, `navigator`, tfjs backends, or canvas at module top level or during
  render - do it in `useEffect`/event handlers, or guard with `typeof window !== "undefined"`.
  This is the most common cause of "works in `yarn start`, fails in `yarn build`".
- **Runtime libraries from CDN:** `onnxruntime-web` and Pyodide are loaded with `<Helmet>` script
  tags (`components/ort-loader.js`, `components/pyodide-loader.js`) because bundling them broke.
  They expose the globals `ort` and `loadPyodide` (declared in `.eslintrc.js`). Use the loader
  component and wait for its `setLoad("loaded")` callback before using the global.
- **ML models** go in `static/model/<name>/` and are fetched at runtime with
  `` `${window.location.origin}/model/<name>/model.json` ``. Dispose tfjs tensors/models
  (`tf.dispose`, `tf.tidy`) to avoid GPU memory leaks in the showcase apps.

## Content

### Blog post (`src/content/blog/<slug>/index.mdx`)

The folder name is the URL slug (`/blog/<slug>/`). Frontmatter (all fields are used):

```yaml
---
title: Post Title
date: "2022-01-31T10:00:00"
description: One-sentence summary used for SEO and the RSS feed
lang: id # or en
tags: tensorflow, python, nlp # comma + space separated string, not a YAML list
---
```

MDX features wired up in `components/markdown/markdown.js`:

- Math with `remark-math`: `$inline$` and `$$ block $$` (rendered by KaTeX).
- Fenced code blocks with a language get Prism highlighting.
- Image tabs: `<div className="tabbed"><img src="./a.png" alt="..." /> ...</div>`.
- Local React components can be imported at the top of the MDX file
  (see `bdc-satria-data-2020/plot-bdc.js`). Keep these next to the post, not in `src/pages/`.
- Images are referenced relatively (`![alt](./output_12_0.png)`) and processed by
  `gatsby-remark-images` (max width 630px).

Posts are mostly Kaggle/Jupyter notebooks converted to MDX; output images are named
`output_<cell>_<n>.png`. Most posts are in Indonesian (`lang: id`).

### Showcase app

A showcase is an interactive, in-browser ML demo. It needs three pieces:

1. `src/content/showcase/<slug>.json` - `{ slug, title, description, date, tags: [] }`. This feeds
   the home page list and the RSS feed.
2. `src/pages/showcase/<slug>/index.js` - the page, wrapped in `Layout` from
   `templates/showcase`, reading its title/description from the JSON via the `showcase` alias.
3. `src/pages/showcase/<slug>/README.md` - project description with badges and used technology.

Optional: `<slug>.module.scss` next to the page, model files under `static/model/`.

## Deployment

The live site is the `gh-pages` branch, which contains the Gatsby build output. The root
`package.json` has `yarn deploy` = `gh-pages -d build --no-history`, which publishes a `build/`
folder at the repo root (gitignored). The flow is: `yarn build` in `v3-beta/`, copy
`v3-beta/public/` to `./build/`, then `yarn deploy` from the repo root.

Keeping the repo small:

- `--no-history` force-pushes `gh-pages` as a single commit every deploy. Keep it: with history,
  every deploy adds megabytes of hashed bundles to the repo forever.
- Production source maps are disabled in `gatsby-node.js` (`onCreateWebpackConfig`). Don't
  re-enable them for the deployed build.
- Blobs committed to `master` stay in history forever, even after deletion. Never commit
  `node_modules/`, build output, notebooks, or large test media. Think twice before adding
  more model files.

Deploying publishes the live site - only do it when the user explicitly asks.

## Don'ts

- Don't commit `public/`, `.cache/`, `build/`, `node_modules/`, or `build-report.html`.
- Don't change the Google Analytics ID, Disqus shortname, or `siteMetadata` without being asked.
- Don't reformat whole blog posts as a side effect - they are large; keep diffs focused.
- Don't add large binary files (models, images) without mentioning their size to the user.
