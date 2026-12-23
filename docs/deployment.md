# Deployment & Release Guide (v4)

`https://hyuto.github.io/` is deployed from the static export (`v4/out/`) via GitHub Actions using
the official GitHub Pages artifact workflow. See
[ADR 0004](adr/0004-github-actions-deploy.md) for why v4 replaced the legacy `gh-pages` branch
push.

## Workflows

Both workflows live in repo-root `.github/workflows/` and run with `working-directory: v4`.

| Workflow | File | Triggers | Purpose |
| --- | --- | --- | --- |
| **CI (v4)** | `.github/workflows/ci.yml` | Push to `v4-dev`, PRs touching `v4/**`, manual `workflow_dispatch` | Runs `format:check`, `lint`, `typecheck`, `test`, `build`, `parity`, `knip`, and Playwright E2E (`@slow` ML inference tests included on `workflow_dispatch`) |
| **Deploy (v4)** | `.github/workflows/deploy.yml` | Push to `master` touching `v4/**` or `deploy.yml`, manual `workflow_dispatch` | Builds `v4/out/`, runs `pnpm parity`, writes `out/.nojekyll`, uploads the Pages artifact, and deploys to the `github-pages` environment |

- `deploy.yml` uses least-privilege permissions (`contents: read`, `pages: write`,
  `id-token: write`) and `concurrency: { group: pages, cancel-in-progress: false }` so in-flight
  deploys finish instead of leaving a partial state.
- `master` is **release-only**; all day-to-day v4 work happens on `v4-dev`.

## Local Dry Run

Before any release, verify the exact static bundle that GitHub Pages will serve:

```sh
cd v4
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm parity
pnpm knip
pnpm preview   # serves v4/out/ at http://127.0.0.1:4173
```

Open `http://127.0.0.1:4173` and spot-check:

- `/` (filters, `?tags=` URL state, All/ID/EN toggle, light/dark toggle)
- `/blog/bdc-satria-data-2021/` and `/blog/bdc-satria-data-2021/en/` (language switcher, TOC, images)
- `/blog/bdc-satria-data-2020/` (lazy charts on scroll, code blocks, KaTeX math)
- `/about/` and `/CV_Wahyu.pdf`, `/about/id/` and `/CV_Wahyu_ID.pdf`
- `/showcase/digit-recognizer/`, `/showcase/sa-corona/`, `/showcase/yolov5-tfjs/`
- `/rss.xml`, `/id/rss.xml`, `/en/rss.xml`, `/sitemap.xml`, `/robots.txt`, `/404.html`

## Pre-Cutover Checklist (v3 → v4)

Complete these maintainer checks **before** merging `v4-dev` into `master`:

1. **Disqus thread continuity:** Sign in to Disqus Admin for shortname `hyuto` and check how
   existing comment threads are keyed. v4 sets `identifier` to the canonical original permalink
   (`/blog/<slug>/`) and keeps identical post URLs. If any legacy threads used a different
   identifier or URL, prepare a Disqus URL Mapper CSV before cutover.
2. **Back up local gitignored agent files:** Before switching branches (`git checkout master`), back
   up any local untracked/gitignored agent files (`AGENTS.md`, `CLAUDE.md`, `.claude/`, `.agents/`,
   `skills-lock.json`) in case branch switch touches ignored paths.
3. **Verify CI is green on `v4-dev`:** Push `v4-dev` and confirm `.github/workflows/ci.yml` passes
   on GitHub Actions (including a manual `workflow_dispatch` run with `@slow` ML tests if desired).
4. **Confirm legacy root tooling removal:** In the release commit/merge, remove the root
   `package.json` and `yarn.lock` that only existed to run `gh-pages` for v3.
5. **Switch GitHub Pages source:** In the repository **Settings → Pages → Build and deployment**,
   change **Source** from `Deploy from a branch` (`gh-pages`) to **`GitHub Actions`**.

## Release / Cutover Steps

Only run when the maintainer explicitly decides to release:

```sh
git checkout master
git pull --ff-only origin master
git merge --no-ff v4-dev -m "chore(release): release v4.0.0"
git tag -a v4.0.0 -m "v4.0.0"
git push origin master --follow-tags
```

Monitor the **Deploy (v4)** workflow in the repository's **Actions** tab until both `build` and
`deploy` jobs turn green.

## Post-Deploy Verification

Check the live site at <https://hyuto.github.io/>:

- [ ] Home `/` returns 200; tag filters (`/?tags=python`) and All/ID/EN filter work.
- [ ] Every legacy v3 blog URL returns 200:
  - `/blog/bdc-satria-data-2021/` (and `/blog/bdc-satria-data-2021/en/`)
  - `/blog/bdc-satria-data-2020/`
  - `/blog/cnn-keras-cv-0-996-tpu/`
  - `/blog/machine-translation-en-jp-seq2seq-tf/`
- [ ] Disqus comments load on toggle for an existing post without console errors.
- [ ] All three showcases load their models and produce predictions:
  - `/showcase/digit-recognizer/`
  - `/showcase/sa-corona/`
  - `/showcase/yolov5-tfjs/` (including webcam permission & cleanup)
- [ ] `/about/` and `/CV_Wahyu.pdf` open cleanly.
- [ ] `/rss.xml`, `/id/rss.xml`, `/en/rss.xml`, `/sitemap.xml`, `/robots.txt`, and
  `/manifest.webmanifest` return 200 with valid content.
- [ ] Light and dark modes persist across navigation.
- [ ] Unknown URL (e.g. `/does-not-exist/`) serves the v4 `404.html` page.

## Rollback Plan

The previous v3 production build remains untouched on the **`gh-pages`** branch.

To roll back immediately (< 1 minute, no git revert required):

1. Open repository **Settings → Pages → Build and deployment**.
2. Change **Source** from `GitHub Actions` back to **`Deploy from a branch`**.
3. Select branch **`gh-pages`** and folder **`/ (root)`**, then click **Save**.
4. Wait ~1 minute and verify <https://hyuto.github.io/> serves v3 again.
