import fs from "node:fs";
import path from "node:path";

const outDir = path.resolve(import.meta.dirname, "../out");

const REQUIRED_V3_PATHS = [
  "index.html",
  "about/index.html",
  "404.html",
  "rss.xml",
  "id/rss.xml",
  "en/rss.xml",
  "sitemap.xml",
  "robots.txt",
  "manifest.webmanifest",
  "CV_Wahyu.pdf",
  "blog/bdc-satria-data-2020/index.html",
  "blog/bdc-satria-data-2021/index.html",
  "blog/bdc-satria-data-2021/en/index.html",
  "blog/cnn-keras-cv-0-996-tpu/index.html",
  "blog/machine-translation-en-jp-seq2seq-tf/index.html",
  "showcase/digit-recognizer/index.html",
  "showcase/sa-corona/index.html",
  "showcase/yolov5-tfjs/index.html",
  "model/digit-recognizer/model.json",
  "model/sa-model/model.onnx",
  "model/yolov5n_web_model/model.json",
  "model/yolov5s_web_model/model.json",
];

const NON_SHOWCASE_HTML = [
  "index.html",
  "about/index.html",
  "about/id/index.html",
  "404.html",
  "blog/bdc-satria-data-2020/index.html",
  "blog/bdc-satria-data-2021/index.html",
  "blog/bdc-satria-data-2021/en/index.html",
  "blog/cnn-keras-cv-0-996-tpu/index.html",
  "blog/machine-translation-en-jp-seq2seq-tf/index.html",
];

const ML_CHUNK_MARKERS = [
  "tfjs",
  "loadGraphModel",
  "webgl_util",
  "onnxruntime-web",
  "InferenceSession",
  "sastrawijs",
];

function assert(condition, message) {
  if (!condition) {
    console.error(`PARITY FAILED: ${message}`);
    process.exit(1);
  }
}

assert(
  fs.existsSync(outDir),
  `Static export directory missing: ${outDir}. Run "pnpm build" first.`,
);

// 1. Check all required v3 routes and assets exist in v4/out/
const missing = REQUIRED_V3_PATHS.filter((rel) => !fs.existsSync(path.join(outDir, rel)));
assert(missing.length === 0, `Missing exported routes/assets:\n  - ${missing.join("\n  - ")}`);

// 2. Check RSS item count >= v3 (4 posts + 3 showcases = 7)
const rssContent = fs.readFileSync(path.join(outDir, "rss.xml"), "utf8");
const rssItems = (rssContent.match(/<item>/g) ?? []).length;
assert(rssItems >= 7, `Expected >= 7 items in /rss.xml, found ${rssItems}`);

// 3. Check bundle isolation: non-showcase pages must not preload/load ML chunks
const chunksDir = path.join(outDir, "_next/static/chunks");
const mlChunks = new Set();
if (fs.existsSync(chunksDir)) {
  for (const file of fs.readdirSync(chunksDir)) {
    if (!file.endsWith(".js")) continue;
    const content = fs.readFileSync(path.join(chunksDir, file), "utf8");
    if (ML_CHUNK_MARKERS.some((marker) => content.includes(marker))) {
      mlChunks.add(file);
    }
  }
}

for (const htmlRel of NON_SHOWCASE_HTML) {
  const html = fs.readFileSync(path.join(outDir, htmlRel), "utf8");
  for (const mlChunk of mlChunks) {
    assert(
      !html.includes(mlChunk),
      `Non-showcase page "${htmlRel}" references ML chunk "${mlChunk}"`,
    );
  }
}

console.log(
  `Parity OK: ${REQUIRED_V3_PATHS.length} routes/assets verified, ${rssItems} RSS items, ${mlChunks.size} ML chunks isolated to showcase routes.`,
);
