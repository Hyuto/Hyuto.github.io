# Testing (v4)

Testing strategy and commands for `v4/`. All commands run from `v4/`.

## Test layers

| Layer         | Tool                             | Location                         | Command          |
| ------------- | -------------------------------- | -------------------------------- | ---------------- |
| Unit          | Vitest                           | `src/**/*.test.ts`               | `pnpm test`      |
| Component     | Vitest + Testing Library (jsdom) | `src/**/*.test.tsx`              | `pnpm test`      |
| E2E & A11y    | Playwright + `@axe-core/playwright` | `tests/e2e/**/*.spec.ts`      | `pnpm test:e2e`  |
| Route Parity  | Node verification script         | `scripts/check-parity.mjs`       | `pnpm parity`    |

## Running tests

### Unit & component tests (Vitest)

```sh
pnpm test
```

Run in watch mode during development:

```sh
pnpm exec vitest
```

Run a single test file:

```sh
pnpm exec vitest run src/app/page.test.tsx
```

### End-to-end & accessibility tests (Playwright)

Install Chromium once on a new machine:

```sh
pnpm exec playwright install chromium
```

Run the suite:

```sh
pnpm test:e2e
```

Playwright serves the static export (`v4/out/`) on `http://127.0.0.1:4173` via its `webServer`
configuration:

- **Locally:** builds `v4/out/` and starts `pnpm preview` (reusing an existing server on port 4173
  if one is already running).
- **In CI:** reuses the `v4/out/` directory built in the previous workflow step and runs
  `pnpm preview`.

Open the HTML report after a run:

```sh
pnpm exec playwright show-report
```

### Route parity & ML bundle isolation

After `pnpm build`, verify every v3 URL/asset exists in `v4/out/`, `/rss.xml` has all expected
entries, and ML chunks (`tfjs`, `onnxruntime-web`, `sastrawijs`) are never referenced from
non-showcase HTML routes:

```sh
pnpm parity
```

## Writing tests

### Unit & component tests

- Place tests next to the module they cover (`*.test.ts` or `*.test.tsx`).
- Keep pure logic (parsing, sorting, filtering, preprocessing) in `lib/` modules so it can be tested
  without mounting React trees.
- Call `cleanup()` in `afterEach` when rendering React components in jsdom.
- Prefer accessible queries (`getByRole`, `getByLabelText`, `getByText`) over test IDs.

### Playwright tests

- Place E2E specs under `v4/tests/e2e/*.spec.ts`.
- Verify both mobile (`375×812`) and desktop (`1280×720`) viewports, and both light and dark themes.
- Add new routes to `ALL_ROUTES` in `quality.spec.ts`. It also checks, at 320, 375, 768, and 1280px,
  that no element sticks out of its parent
  ([`findEscapingElements`](../v4/tests/e2e/helpers/containment.ts)). A page-level overflow check
  misses those, because a child can leave its card without making the page scroll.
- Assert zero `console` errors, zero uncaught `pageerror` events, and no horizontal overflow
  (`document.documentElement.scrollWidth <= window.innerWidth`).
- Use `AxeBuilder` from `@axe-core/playwright` to fail on any `serious` or `critical` accessibility
  violations.
- Posts skip layout for blocks far below the screen (`content-visibility: auto`). Before measuring
  them, scroll to the block or set `content-visibility: visible` in the test.
- Google Analytics loads only on the live hostname, so previews and tests send no visits. A test that
  opens that hostname must stub the Google hosts, as `seo.spec.ts` does.
- Tag heavy ML model inference tests (added in phase 5) with `@slow` so fast CI checks can filter
  them if needed.
