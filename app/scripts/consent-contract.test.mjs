/**
 * Cookie-notice contract.
 *
 * The notice used to be mounted only inside /classic, while /legal/privacy-policy
 * promised it was available "at any time". These assertions keep the notice
 * global, single-instance, reopenable from both footers, and the privacy copy
 * honest about what is actually stored.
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
const read = (p) => readFileSync(path.join(appRoot, p), "utf8");

test("the cookie notice is mounted once, globally, outside the route tree", () => {
  const app = read("src/App.tsx");
  const home = read("src/pages/Home.tsx");
  assert.match(app, /import CookieBanner from "\.\/components\/CookieBanner"/);
  assert.equal((app.match(/<CookieBanner\s*\/>/g) ?? []).length, 1);
  assert.doesNotMatch(home, /<CookieBanner\s*\/>/);
});

test("both footers expose a way to reopen the notice", () => {
  assert.match(read("src/components/glass/sections-b.tsx"), /openCookiePreferences/);
  assert.match(read("src/components/Footer.tsx"), /openCookiePreferences/);
});

test("privacy copy describes actual local storage, not non-essential cookies", () => {
  const legal = read("src/pages/Legal.tsx");
  assert.doesNotMatch(legal, /at any time through the banner/);
  assert.doesNotMatch(legal, /28[–-]35%/);
  assert.doesNotMatch(legal, /are guaranteed only where/);
  assert.match(legal, /do not set analytics or advertising cookies/i);
  assert.match(legal, /reopen/i);
});
