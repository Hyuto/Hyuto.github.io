import fs from "node:fs";
import path from "node:path";

/**
 * Workaround for a Windows-only Next.js 16.5 static export bug where `path.relative`
 * returns backslash separators and `convertSegmentPathToStaticExportFilename` only
 * replaces forward slashes, emitting nested `__next.<seg>/.../__PAGE__.txt` directories
 * instead of flat `__next.<seg>....__PAGE__.txt` files.
 *
 * On POSIX (Linux CI / GitHub Pages), no `__next.*` directories exist so this is a no-op.
 */
const outDir = path.resolve(import.meta.dirname, "../out");

function flattenNestedSegmentDir(parentDir, segmentDirName) {
  const segmentRoot = path.join(parentDir, segmentDirName);

  function walkFiles(currentDir, relativeParts) {
    for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
      const fullPath = path.join(currentDir, entry.name);
      if (entry.isDirectory()) {
        walkFiles(fullPath, [...relativeParts, entry.name]);
      } else {
        const flatName = [segmentDirName, ...relativeParts, entry.name].join(".");
        const targetPath = path.join(parentDir, flatName);
        fs.renameSync(fullPath, targetPath);
      }
    }
  }

  walkFiles(segmentRoot, []);
  fs.rmSync(segmentRoot, { recursive: true, force: true });
}

function scanDirectory(dir) {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.name.startsWith("__next.")) {
      flattenNestedSegmentDir(dir, entry.name);
    } else {
      scanDirectory(fullPath);
    }
  }
}

scanDirectory(outDir);
