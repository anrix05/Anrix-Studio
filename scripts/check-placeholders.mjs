import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const IGNORE_DIRS = new Set(["node_modules", ".next", ".git"]);
const IGNORE_FILES = new Set(["package-lock.json", "check-placeholders.mjs"]);
const TEXT_EXTS = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".css",
  ".md",
  ".json",
  ".svg",
  ".example",
]);

function walk(dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walk(fullPath));
    } else if (
      !IGNORE_FILES.has(entry.name) &&
      (TEXT_EXTS.has(path.extname(entry.name)) || entry.name === ".env.example")
    ) {
      results.push(fullPath);
    }
  }
  return results;
}

const pattern = /(TODO|910000000000|\+910000000000|re_xxxxxxxxx|\[TODO[^\]]*\])/;
const files = walk(ROOT);
let count = 0;

for (const file of files) {
  const rel = path.relative(ROOT, file);
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
  lines.forEach((line, index) => {
    if (pattern.test(line)) {
      count += 1;
      console.log(`${rel}:${index + 1}: ${line.trim()}`);
    }
  });
}

console.log(`\nTotal placeholders/TODOs found: ${count}`);

