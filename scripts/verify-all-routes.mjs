/**
 * Portable route smoke test for a running dev server (or any deployed origin).
 *
 *   cd app && npm run dev
 *   cd app && npm run verify:routes
 *   BASE_URL=https://your-preview.example npm run verify:routes
 *
 * The route list is derived from app/public/sitemap.xml, so it cannot drift
 * from the crawler-facing URLs. No Chrome, no macOS paths, no screenshot
 * output and no developer-machine state are required.
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(here, "..");
const sitemap = readFileSync(path.join(repoRoot, "app/public/sitemap.xml"), "utf8");

const BASE_URL = (process.env.BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const routes = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map(
  (m) => m[1].replace(/\/$/, "") || "/",
);

let failures = 0;
for (const route of routes) {
  const url = `${BASE_URL}${route}`;
  try {
    const res = await fetch(url, { redirect: "manual" });
    const body = await res.text();
    const ok = res.status === 200 && body.includes('<div id="root">');
    console.log(`${ok ? "✓" : "✗"} ${route} — ${res.status}${ok ? "" : " (missing SPA shell)"}`);
    if (!ok) failures += 1;
  } catch (error) {
    console.error(`✗ ${route} — ${error.message}`);
    failures += 1;
  }
}

console.log(`${routes.length - failures}/${routes.length} routes served an SPA shell from ${BASE_URL}`);
if (failures) process.exitCode = 1;
