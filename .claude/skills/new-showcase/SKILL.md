---
name: new-showcase
description: Scaffold a new interactive in-browser ML showcase app (tensorflow.js, onnxruntime-web, or Pyodide) in the v3-beta Gatsby site - metadata JSON, page, README, styles, and model location. Use when the user wants to add a demo, showcase, or ML web app to the site.
argument-hint: "<slug> <short description>"
---

# New showcase

A showcase is made of these files (`<slug>` is kebab-case and must match everywhere):

| File                                                   | Purpose                                |
| ------------------------------------------------------ | -------------------------------------- |
| `v3-beta/src/content/showcase/<slug>.json`             | metadata for home page list + RSS feed |
| `v3-beta/src/pages/showcase/<slug>/index.js`           | the page (route `/showcase/<slug>/`)   |
| `v3-beta/src/pages/showcase/<slug>/README.md`          | project write-up with badges           |
| `v3-beta/src/pages/showcase/<slug>/<slug>.module.scss` | page styles                            |
| `v3-beta/static/model/<model-name>/...`                | model files (served at `/model/...`)   |

Read an existing showcase first to match its style: `yolov5-tfjs` (tfjs graph model + webcam),
`digit-recognizer` (tfjs layers model + canvas), `sa-corona` (onnxruntime-web from CDN).

## 1. Metadata JSON

```json
{
  "slug": "<slug>",
  "title": "<Title>",
  "description": "<one sentence>",
  "date": "<YYYY-MM-DD>T10:00:00",
  "tags": ["tensorflow.js", "javascript"]
}
```

Here `tags` **is** an array (unlike blog frontmatter).

## 2. Page skeleton

```js
import React, { useState, useEffect } from "react";
import Layout from "templates/showcase";
import Loader from "components/loader/loader";
import metadata from "showcase/<slug>.json";
import * as style from "./<slug>.module.scss";

const MyShowcase = () => {
  const [loading, setLoading] = useState({
    state: true,
    message: "Loading model...",
  });
  const [model, setModel] = useState(null);

  useEffect(() => {
    // Browser-only work goes here: load model, access window/navigator/canvas.
  }, []);

  return (
    <Layout title={metadata.title} description={metadata.description}>
      {loading.state && <Loader>{loading.message}</Loader>}
      <div className={style.content}>
        <h2>{metadata.title}</h2>
        <p>{metadata.description}</p>
        {/* app UI */}
      </div>
    </Layout>
  );
};

export default MyShowcase;
```

Check `components/loader/loader.js` for its actual props before using it.

## 3. Runtime choice

- **tensorflow.js** (bundled): `import * as tf from "@tensorflow/tfjs";` Load with
  `` tf.loadGraphModel(`${window.location.origin}/model/<name>/model.json`, { onProgress }) ``
  inside `useEffect`. Warm up once with a dummy tensor, wrap inference in `tf.tidy`, and
  `tf.dispose` the old model when switching models or unmounting.
- **onnxruntime-web** (CDN global `ort`): render `<ORTLoader setLoad={setDeps} />` from
  `components/ort-loader`, and only call `ort.InferenceSession.create(...)` after
  `deps === "loaded"`.
- **Pyodide** (CDN global `loadPyodide`): same pattern with `components/pyodide-loader`.

## 4. Rules

- No `window`/`document`/`navigator` at module top level or during render - `gatsby build`
  server-renders the page and will crash.
- Only `index.js` may be a `.js` file inside `src/pages/showcase/<slug>/`; any other `.js`
  there becomes a broken route. Put helpers in `src/components/` or a `.json` file.
- Tell the user the size of model files you add to `static/model/` (they ship with the site).

## 5. README.md

Follow the existing ones: `# <Title>`, shields.io badges for the stack, a short description,
`## Used Technology`, and `## Repository` linking the training repo if there is one.

## 6. Verify

`yarn lint`, then `yarn start` and open `/showcase/<slug>/`: model loads, inference works, no
console errors. Also confirm the showcase appears on the home page list. Finish with
`yarn build` to catch SSR errors.
