// Static checks for the OrgConnect Portal (Node.js built-in test runner, no extra packages)
// Run with: npm run test:static
// Author: BYAKATONDA ISHMAEL - MAY24/BCS/4377U
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (p) => readFileSync(new URL(`../../${p}`, import.meta.url), "utf8");
const html = read("app/index.html");
const version = JSON.parse(read("app/version.json"));
const manifest = JSON.parse(read("app/manifest.json"));
const sw = read("app/sw.js");

test("all required application files exist", () => {
  for (const f of ["index.html", "sw.js", "manifest.json", "icon.svg", "version.json"]) {
    assert.ok(existsSync(new URL(`../../app/${f}`, import.meta.url)), `missing app/${f}`);
  }
});

test("homepage states the purpose of the portal", () => {
  assert.match(html, /publishes information, announcements and resources/i);
});

test("developer name and registration number are shown", () => {
  assert.match(html, /BYAKATONDA ISHMAEL/);
  assert.match(html, /MAY24\/BCS\/4377U/);
});

test("the three main sections and admin panel exist", () => {
  for (const id of ["page-home", "page-announcements", "page-resources", "page-info", "page-admin", "page-about"]) {
    assert.match(html, new RegExp(`id="${id}"`), `section ${id} missing`);
  }
});

test("navigation links point to every section", () => {
  for (const p of ["home", "announcements", "resources", "info", "admin", "about"]) {
    assert.match(html, new RegExp(`href="#${p}" data-page="${p}"`), `nav link to ${p} missing`);
  }
});

test("page is responsive (viewport meta tag and media queries)", () => {
  assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1.0">/);
  assert.match(html, /@media \(max-width:760px\)/);
});

test("version.json is well formed", () => {
  assert.match(version.version, /^\d+\.\d+\.\d+$/, "version must be MAJOR.MINOR.PATCH");
  assert.match(version.build, /^\d{4}\.\d{2}\.\d{2}-\d{3}$/, "build must be YYYY.MM.DD-NNN");
});

test("version and build ID are identical in every file", () => {
  const appVersion = html.match(/version: "([^"]+)"/)[1];
  const appBuild = html.match(/build: "([^"]+)"/)[1];
  const metaVersion = html.match(/<meta name="app-version" content="([^"]+)">/)[1];
  const metaBuild = html.match(/<meta name="app-build" content="([^"]+)">/)[1];
  const cache = sw.match(/CACHE_VERSION = "([^"]+)"/)[1];

  assert.equal(appVersion, version.version, "APP.version differs from version.json");
  assert.equal(metaVersion, version.version, "app-version meta tag differs from version.json");
  assert.equal(appBuild, version.build, "APP.build differs from version.json");
  assert.equal(metaBuild, version.build, "app-build meta tag differs from version.json");
  assert.equal(manifest.version, version.version, "manifest.json version differs from version.json");
  assert.equal(cache, `orgconnect-v${version.version}-${version.build}`, "sw.js CACHE_VERSION differs from version.json");
});

test("changelog mentions the current version", () => {
  assert.match(html, new RegExp(`<strong>v${version.version.replace(/\./g, "\\.")}</strong> \\(Build ${version.build}\\)`));
});

test("no external scripts or stylesheets (portal must work offline)", () => {
  assert.doesNotMatch(html, /<script[^>]+src="https?:/i);
  assert.doesNotMatch(html, /<link[^>]+href="https?:/i);
});
