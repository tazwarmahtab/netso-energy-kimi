/**
 * Dev-server contract.
 *
 * `host: true` + `allowedHosts: true` exposed the dev server on every interface
 * while accepting any Host header. The preview proxy needs 0.0.0.0, but it does
 * not need a wildcard allowlist. This test blocks a regression to either flag.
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
const config = readFileSync(path.join(appRoot, "vite.config.ts"), "utf8");

test("the dev server binds all interfaces but keeps an explicit Host allowlist", () => {
  assert.match(config, /host:\s*["']0\.0\.0\.0["']/);
  assert.doesNotMatch(config, /^\s*host:\s*true\s*,/m);
  assert.doesNotMatch(config, /^\s*allowedHosts:\s*true\s*,/m);
  assert.match(config, /allowedHosts:\s*\[[^\]]*["']\.e2b\.app["']/);
});
