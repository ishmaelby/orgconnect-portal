// End-to-end browser tests for the OrgConnect Portal (Playwright)
// Run locally:      npm run test:e2e
// Run against AWS:  BASE_URL=http://<website-endpoint> npm run test:e2e
// Author: BYAKATONDA ISHMAEL - MAY24/BCS/4377U
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const version = JSON.parse(readFileSync(new URL("../../app/version.json", import.meta.url), "utf8"));

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (err) => { throw err; }); // fail on any JavaScript error
  await page.goto("/");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test("homepage loads and explains the purpose", async ({ page }) => {
  await expect(page).toHaveTitle(/OrgConnect Portal/);
  await expect(page.locator("#page-home h1")).toHaveText("Welcome to the OrgConnect Portal");
  await expect(page.locator(".hero")).toContainText("publishes information, announcements and resources");
});

test("developer details are visible", async ({ page }) => {
  await expect(page.locator(".author-badge")).toContainText("BYAKATONDA ISHMAEL");
  await expect(page.locator(".author-badge")).toContainText("MAY24/BCS/4377U");
  await expect(page.locator("footer")).toContainText("MAY24/BCS/4377U");
});

test("deployed build identifier matches version.json", async ({ page }) => {
  await expect(page.locator("#ftVer")).toHaveText(`v${version.version}`);
  await expect(page.locator("#ftBuild")).toHaveText(version.build);
});

test("navigation opens every section", async ({ page }) => {
  for (const [link, heading] of [
    ["Announcements", "Announcements"],
    ["Resources", "Resources"],
    ["Information", "Organisation information"],
    ["About", "About this application"],
  ]) {
    await page.locator("#navLinks a", { hasText: link }).click();
    await expect(page.locator(".page.active h1")).toContainText(heading);
  }
});

test("announcements can be filtered and marked as read", async ({ page }) => {
  await page.goto("/#announcements");
  await expect(page.locator("#unreadBadge")).toHaveText("4");
  await page.locator("#annChips .chip", { hasText: "Event" }).click();
  await expect(page.locator("#annList .ann")).toHaveCount(1);
  await page.locator("#annList .ann").first().click();
  await expect(page.locator("#annList .ann").first()).toHaveClass(/open/);
  await expect(page.locator("#unreadBadge")).toHaveText("3");
});

test("announcement search works", async ({ page }) => {
  await page.goto("/#announcements");
  await page.fill("#annSearch", "training");
  await expect(page.locator("#annList .ann")).toHaveCount(1);
  await expect(page.locator("#annList .ann")).toContainText("digital skills");
});

test("a resource can be downloaded", async ({ page }) => {
  await page.goto("/#resources");
  const download = page.waitForEvent("download");
  await page.locator("#resList .card", { hasText: "Membership Registration Form" }).locator("button").click();
  expect((await download).suggestedFilename()).toBe("Membership_Registration_Form.txt");
});

test("admin rejects a wrong passcode", async ({ page }) => {
  await page.goto("/#admin");
  await page.fill("#pin", "wrong");
  await page.click("#loginForm button");
  await expect(page.locator("#adminArea")).toBeHidden();
});

test("admin can publish a pinned announcement that users see", async ({ page }) => {
  await page.goto("/#admin");
  await page.fill("#pin", "admin2026");
  await page.click("#loginForm button");
  await page.fill("#annTitle", "Automated test notice");
  await page.fill("#annBody", "Published by the automated test suite.");
  await page.check("#annPin");
  await page.click("#annSubmit");
  await page.goto("/#home");
  await expect(page.locator("#tickerText")).toContainText("Automated test notice");
  await expect(page.locator("#sAnn")).toHaveText("5");
});

test("mobile layout shows the hamburger menu", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#menuBtn")).toBeVisible();
  await expect(page.locator("#navLinks")).toBeHidden();
  await page.click("#menuBtn");
  await expect(page.locator("#navLinks")).toBeVisible();
});
