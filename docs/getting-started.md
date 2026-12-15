# Getting Started (v4)

How to set up and run the v4 site locally. All commands run from the `v4/` directory using **pnpm**
(never `npm` or `yarn` inside `v4/`).

## Prerequisites

- **Node.js 24+** (pinned in [`v4/.nvmrc`](../v4/.nvmrc)).
- **Corepack** enabled so the pinned pnpm version from `v4/package.json` (`packageManager`) is used
  automatically:

```sh
corepack enable
```

Verify both tools before installing:

```sh
node -v    # v24.x
pnpm -v    # matches v4/package.json packageManager
```

## Install

```sh
cd v4
pnpm install
```

### Pre-commit hooks (optional)

Lefthook runs Prettier and ESLint on staged files in `v4/`. Install the local git hook from the
repository root (setting `LEFTHOOK_CONFIG` so Lefthook reads `v4/lefthook.yml`):

```sh
pnpm --dir v4 exec cross-env LEFTHOOK_CONFIG=v4/lefthook.yml lefthook install
```

(Hooks are not installed automatically on `pnpm install` because `lefthook` install scripts are
disabled in `v4/pnpm-workspace.yaml`.)

## Common scripts

Run from `v4/`:

| Script               | Purpose                                                           | Port   |
| -------------------- | ----------------------------------------------------------------- | ------ |
| `pnpm dev`           | Start Next.js dev server and Velite content watcher               | `3000` |
| `pnpm build`         | Build static export into `v4/out/`                                | —      |
| `pnpm preview`       | Serve the static export `v4/out/` locally                         | `4173` |
| `pnpm lint`          | Run ESLint flat config across `v4/`                               | —      |
| `pnpm typecheck`     | Generate Next.js route types and run `tsc --noEmit`               | —      |
| `pnpm format`        | Format files in `v4/` with Prettier                               | —      |
| `pnpm format:check`  | Verify Prettier formatting (used in CI)                           | —      |
| `pnpm test`          | Run unit and component tests with Vitest                          | —      |
| `pnpm test:e2e`      | Build (locally) and run Playwright E2E tests against `v4/out/`    | `4173` |
| `pnpm analyze`       | Build with `@next/bundle-analyzer` enabled                        | —      |
| `pnpm parity`        | Verify v3 route/asset parity, RSS items, and ML chunk isolation   | —      |
| `pnpm knip`          | Check for unused files, exports, and dependencies                 | —      |

## Full local verification

Before asking to commit or open a PR, run the full verification sequence from `v4/`:

```sh
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm parity
pnpm knip
pnpm test:e2e
```

## Notes for Windows

- Scripts in `v4/package.json` are cross-platform (`cross-env`, `npm-run-all2`, Node tooling) and
  work in PowerShell, Command Prompt, and Git Bash.
- In Windows PowerShell 5.1, chain commands with `;` rather than `&&`.
- First-time Playwright runs require installing the Chromium browser binary:

```sh
pnpm exec playwright install chromium
```
