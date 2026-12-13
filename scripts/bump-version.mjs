// Updates the version and build ID in every place they appear.
// Usage: node scripts/bump-version.mjs 1.1.0 2026.12.20-002 "Short description of the change"
import { readFileSync, writeFileSync } from "node:fs";

const [version, build, note = "Updated release."] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version || "") || !/^\d{4}\.\d{2}\.\d{2}-\d{3}$/.test(build || "")) {
  console.error('Usage: node scripts/bump-version.mjs <MAJOR.MINOR.PATCH> <YYYY.MM.DD-NNN> "change note"');
  process.exit(1);
}
const [y, m, d] = build.slice(0, 10).split(".");
const months = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const prettyDate = `${Number(d)} ${months[Number(m) - 1]} ${y}`;
const file = (p) => new URL(`../app/${p}`, import.meta.url);

let html = readFileSync(file("index.html"), "utf8");
html = html
  .replace(/(<meta name="app-version" content=")[^"]+/, `$1${version}`)
  .replace(/(<meta name="app-build" content=")[^"]+/, `$1${build}`)
  .replace(/(\n  version: ")[^"]+/, `$1${version}`)
  .replace(/(\n  build: ")[^"]+/, `$1${build}`)
  .replace(/(\n  buildDate: ")[^"]+/, `$1${prettyDate}`)
  .replace(/(<h3>Changelog<\/h3>\s*<ul>)/, `$1<li><strong>v${version}</strong> (Build ${build}): ${note}</li>`);
writeFileSync(file("index.html"), html);

const v = JSON.parse(readFileSync(file("version.json"), "utf8"));
Object.assign(v, { version, build, buildDate: `${y}-${m}-${d}` });
writeFileSync(file("version.json"), JSON.stringify(v, null, 2) + "\n");

const mf = JSON.parse(readFileSync(file("manifest.json"), "utf8"));
mf.version = version;
writeFileSync(file("manifest.json"), JSON.stringify(mf, null, 2) + "\n");

const sw = readFileSync(file("sw.js"), "utf8").replace(/CACHE_VERSION = "[^"]+"/, `CACHE_VERSION = "orgconnect-v${version}-${build}"`);
writeFileSync(file("sw.js"), sw);

console.log(`Version set to ${version}, build ${build}`);
