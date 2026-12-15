# Adding a Showcase (v4)

How to add an interactive in-browser ML showcase to `v4/`.

## 1. Register metadata

Create `v4/content/showcase/<slug>.json`:

```json
{
  "slug": "my-demo",
  "date": "2026-12-15T10:00:00",
  "tags": ["tensorflow.js", "javascript"],
  "title": {
    "en": "My Interactive Demo"
  },
  "description": {
    "en": "One-sentence summary shown on the home page, metadata, and RSS."
  }
}
```

`title` and `description` accept either a plain string (treated as `en`) or `{ "en": "...", "id": "..." }`.
Velite picks up the JSON file automatically so the showcase appears on `/` and in RSS feeds.

## 2. Place model files (if needed)

Put static model assets under `v4/public/model/<name>/` and reference them from `/model/<name>/...`.
Always state the size of any new binary before committing it (and keep large models opt-in or use
the smallest variant by default).

## 3. Respect the browser-only boundary

Browser-only ML runtimes (`@tensorflow/tfjs`, `onnxruntime-web`, `sastrawijs`) are **forbidden**
outside `v4/src/features/showcase/**` (enforced by ESLint `no-restricted-imports`).

Create four files:

1. `v4/src/features/showcase/<slug>/lib/*.ts` — pure preprocessing, post-processing, scaling, and
   validation helpers with matching `*.test.ts` Vitest unit tests.
2. `v4/src/features/showcase/<slug>/app.tsx` (`"use client"`) — the interactive UI.
3. `v4/src/features/showcase/<slug>/loader.tsx` (`"use client"`) — dynamically loads `app.tsx` with
   `next/dynamic(..., { ssr: false })` and a `<ModelLoader />` fallback.
4. `v4/src/app/showcase/<slug>/page.tsx` (Server Component) — exports page `metadata` and wraps
   `<Loader />` inside [`ShowcaseShell`](../../v4/src/components/showcase/showcase-shell.tsx).

## 4. Runtime best practices

- **TensorFlow.js:** call `await ensureTfReady()` from
  [`src/features/showcase/_shared/tfjs.ts`](../../v4/src/features/showcase/_shared/tfjs.ts) (enables
  prod mode once, selects `webgl` with automatic fallback to `cpu`).
- **Warm-up & progress:** show [`ModelLoader`](../../v4/src/components/showcase/model-loader.tsx)
  using `onProgress` until both model download and a single dummy warm-up inference finish.
- **Memory & tensor disposal:** wrap synchronous inference in `tf.tidy(...)`, or dispose input and
  output tensors in a `try / finally` block for `executeAsync`. Always dispose models (`model.dispose()`
  or `session.release()`) on unmount and when switching models.
- **Webcam & timers:** store `MediaStream` and `requestAnimationFrame` IDs in refs (never on
  `window`). Stop all tracks and cancel animation frames on close, model switch, and unmount.
- **ONNX Runtime Web:** keep `onnxruntime-web` exact-pinned in `v4/package.json` and point
  `ort.env.wasm.wasmPaths` to the matching jsDelivr version URL so WASM binaries are not committed.
- **Errors & theming:** show inline `role="alert"` messages with a Retry button (never `alert()`).
  Use semantic Tailwind tokens and [`ProbabilityChart`](../../v4/src/components/showcase/probability-chart.tsx)
  so light and dark modes stay legible.
