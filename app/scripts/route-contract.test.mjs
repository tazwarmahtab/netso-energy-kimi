/**
 * Route / sitemap contract.
 *
 * The sitemap used to list 12 URLs while App.tsx also served /glass, /classic,
 * /support and a 404. This test derives the indexable set from the route table
 * so a new page cannot silently disappear from the sitemap (or a retired route
 * keep pointing crawlers at a duplicate).
 *
 * Run with: npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(here, "..");

const appSource = readFileSync(path.join(appRoot, "src/App.tsx"), "utf8");
const sitemap = readFileSync(path.join(appRoot, "public/sitemap.xml"), "utf8");
const robots = readFileSync(path.join(appRoot, "public/robots.txt"), "utf8");

const routes = [...appSource.matchAll(/<Route\s+path="([^"]+)"/g)].map((m) => m[1]);

// Aliases, the archived fallback and the catch-all are intentionally not
// indexed: they duplicate content or are not real destinations.
const NON_INDEXABLE = new Set(["/glass", "/classic", "/support", "*"]);
const expected = routes
  .filter((r) => !NON_INDEXABLE.has(r))
  .map((r) => r.replace(/\/$/, "") || "/");

const locs = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(
  (m) => m[1].replace(/\/$/, "") || "/",
);

test("every indexable route appears exactly once in the sitemap", () => {
  assert.deepEqual(
    [...locs].sort(),
    [...new Set(expected)].sort(),
    "Sitemap and App.tsx route table have drifted apart",
  );
  assert.equal(new Set(locs).size, locs.length, "Sitemap has duplicate <loc> entries");
});

test("sitemap URLs use the canonical origin and valid, non-future lastmod dates", () => {
  const origins = [...new Set([...sitemap.matchAll(/<loc>(https?:\/\/[^/]+)\//g)].map((m) => m[1]))];
  assert.deepEqual(origins, ["https://netsoenergy.com"]);

  const today = new Date();
  today.setHours(23, 59, 59, 999);
  const dates = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)];
  assert.ok(dates.length > 0, "Sitemap has no <lastmod> dates");
  for (const [, value] of dates) {
    const parsed = new Date(value);
    assert.ok(!Number.isNaN(parsed.getTime()), `Invalid <lastmod>: ${value}`);
    assert.ok(parsed <= today, `Future <lastmod>: ${value}`);
  }
});

test("robots.txt advertises the canonical sitemap", () => {
  assert.match(robots, /Sitemap:\s*https:\/\/netsoenergy\.com\/sitemap\.xml/);
});
