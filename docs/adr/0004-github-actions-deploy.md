# ADR 0004: Deploy via GitHub Actions Pages Artifact

- **Status:** Accepted
- **Date:** 2026-12-15

## Context

In v3 (`v3-archived/`), deploying <https://hyuto.github.io/> relied on a local `yarn deploy` command
(driven by a root `package.json` with `gh-pages`) that built the site on the maintainer's machine
and force-pushed compiled static output to the `gh-pages` branch.

That workflow has three drawbacks for v4:

1. **Local environment coupling:** Production artifacts depend on the local OS, Node version, and
   uncommitted working tree state (including Windows path quirks).
2. **Git history bloat:** Pushing compiled bundles and static assets into a git branch bloats the
   repository over time and risks leaking local files.
3. **Jekyll interference:** Branch-based GitHub Pages runs Jekyll by default unless `.nojekyll` is
   managed manually, which strips Next.js's `_next/` directory.

## Decision

Deploy v4 using **GitHub Actions** (`.github/workflows/deploy.yml`) with the official Pages
artifact actions (`actions/configure-pages`, `actions/upload-pages-artifact`,
`actions/deploy-pages`):

- Trigger on pushes to `master` (filtered to `v4/**` and `.github/workflows/deploy.yml`) and
  `workflow_dispatch`.
- Run `pnpm install --frozen-lockfile`, `pnpm build`, and `pnpm parity` in a clean Linux runner
  (`ubuntu-latest`, Node pinned via `v4/.nvmrc`, pnpm pinned to `12.11.2`).
- Write an empty `v4/out/.nojekyll` as belt-and-braces protection for `_next/`.
- Upload `v4/out` as a Pages artifact and deploy it to the `github-pages` environment with
  least-privilege permissions (`contents: read`, `pages: write`, `id-token: write`) and
  `concurrency: { group: pages, cancel-in-progress: false }`.
- Leave the legacy `gh-pages` branch untouched as an instant rollback target during v4 cutover.

## Consequences

### Positive

- Reproducible builds in a clean Linux CI environment with no local machine drift.
- Zero compiled build artifacts committed to any git branch.
- `_next/` is served reliably without Jekyll stripping underscore-prefixed paths.
- Instant rollback by switching GitHub Pages source back to the untouched `gh-pages` branch.
- Route parity and ML bundle isolation (`pnpm parity`) act as a release gate before upload.

### Negative / Constraints

- Requires a one-time maintainer change in GitHub repository settings (**Settings → Pages → Source
  = GitHub Actions**).
- Releases are tied to merging/pushing `master` (or manually triggering `workflow_dispatch`).

## Alternatives considered

- **Keep pushing `v4/out/` to `gh-pages` via `gh-pages` CLI:** Continues bloating git history and
  depends on local machine state.
- **GitHub Actions pushing to `gh-pages` branch (`peaceiris/actions-gh-pages`):** Solves local
  reproducibility, but still stores generated build output in git and requires `contents: write`
  instead of GitHub's native artifact-based Pages deployment.
