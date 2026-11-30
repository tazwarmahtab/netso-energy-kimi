/**
 * Claims contract — guards the commercial language this repository is allowed
 * to ship.
 *
 * Netso's standing rules (ROADMAP.md → "Company Ground Truth"):
 *   1. Never publish a per-unit / per-kWh electricity rate.
 *   2. IDCOL financing is *applied for / under appraisal* — never "qualified",
 *      "approved", "secured", "executed" or "in place".
 *   3. Headline performance, telemetry and savings figures are illustrative
 *      unless an executed agreement is cited.
 *   4. Savings are never described as "guaranteed" or "locked" in marketing
 *      copy — an executed agreement may contain a guarantee, a page may not
 *      promise one.
 *   5. Regulatory/filing statuses must be hedged; no page may present a
 *      pending or unverified filing as settled.
 *   6. First-party text must not link to developer-machine absolute paths.
 *
 * Scope: every first-party text file that can reach a reader — root docs,
 * `docs/**`, `app/**` source/markup/CSS, `app/index.html`, `app/public/*.xml`,
 * and `scripts/*.mjs`. Vendored `.agents/skills/**`, generated `dist`,
 * `node_modules`, binary assets and the test files themselves are excluded.
 * Historical audit quotations can opt out of one named rule with
 * `claims-guard: allow <rule-id>`; a bare `claims-guard: allow` no longer
 * exempts anything.
 *
 * Run with: npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url)); // app/scripts
const appRoot = path.resolve(here, ".."); // app/
const repoRoot = path.resolve(appRoot, ".."); // repo root

const SKIP_DIRS = new Set([
  ".git",
  ".agents", // vendored third-party skills, not published copy
  "node_modules",
  "dist",
  "coverage",
  "build",
  "out",
  ".cache",
  ".next",
  "app/public/assets",
  "app/src/assets",
]);
const SCAN_EXTENSIONS = new Set([
  ".md",
  ".html",
  ".xml",
  ".txt",
  ".css",
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
]);
const TEST_FILES = new Set([
  "app/scripts/claims-contract.test.mjs",
  "app/scripts/route-contract.test.mjs",
  "app/scripts/consent-contract.test.mjs",
  "app/scripts/dev-server-contract.test.mjs",
  "app/scripts/lead-contract.test.mjs",
]);

/** All first-party text files that can reach a reader. */
function collectTextFiles() {
  const found = [];
  const walk = (dir, rel = "") => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const relPath = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) {
        if (SKIP_DIRS.has(entry.name) || SKIP_DIRS.has(relPath)) continue;
        walk(path.join(dir, entry.name), relPath);
      } else if (entry.isFile() && SCAN_EXTENSIONS.has(path.extname(entry.name))) {
        if (TEST_FILES.has(relPath)) continue;
        found.push(path.join(dir, entry.name));
      }
    }
  };
  walk(repoRoot);
  return found;
}

const PUBLISHED = collectTextFiles();

const DOCS = [
  "README.md",
  "ROADMAP.md",
  "VISUAL-CONTINUITY.md",
  "app/README.md",
  "app/info.md",
].map((name) => path.join(repoRoot, name));

const docsDir = path.join(repoRoot, "docs");
if (existsSync(docsDir)) {
  for (const entry of readdirSync(docsDir, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith(".md")) {
      DOCS.push(path.join(docsDir, entry.name));
    }
  }
}

/**
 * A marker is scoped to one or more named rules:
 *   `claims-guard: allow performance, guarantee`
 * A legacy bare `claims-guard: allow` deliberately matches nothing, so it can
 * no longer hide an unrelated violation on the same line.
 */
function isAllowed(text, ruleId) {
  const marker = /claims-guard:\s*allow\s+([a-z0-9-]+(?:\s*,\s*[a-z0-9-]+)*)/i.exec(text);
  if (!marker) return false;
  return marker[1]
    .toLowerCase()
    .split(/\s*,\s*/)
    .includes(ruleId.toLowerCase());
}

/**
 * Returns `{ file, line, text }` for every line that matches `pattern` and is
 * not opted out for `ruleId`.
 *
 * The regex is recompiled without the `g` flag: a stateful global regex reused
 * across lines leaks `lastIndex` and can silently miss a later matching line
 * (regression covered by the stateless-scanner test below).
 */
function findViolations(files, pattern, ruleId) {
  const linePattern = new RegExp(pattern.source, pattern.flags.replace("g", ""));
  const violations = [];
  for (const file of files) {
    const contents = readFileSync(file, "utf8");
    contents.split("\n").forEach((text, index) => {
      if (!linePattern.test(text)) return;
      if (isAllowed(text, ruleId)) return;
      violations.push({
        file: path.relative(repoRoot, file),
        line: index + 1,
        text: text.trim(),
      });
    });
  }
  return violations;
}

function format(violations) {
  return violations.map((v) => `  ${v.file}:${v.line}\n    ${v.text}`).join("\n");
}

const RATE =
  /(?:৳|Tk\.?|BDT)?\s*\d[\d,]*(?:\.\d+)?\s*(?:\/|per\s+)\s*kWh/gi;

test("no per-unit / per-kWh electricity rate is published", () => {
  const violations = findViolations(PUBLISHED, RATE, "per-kwh");
  assert.equal(
    violations.length,
    0,
    `Banned per-kWh rate found — express the discount as a percentage of the applicable grid tariff instead:\n${format(violations)}`,
  );
});

test("IDCOL financing is described as applied / under appraisal, never as secured", () => {
  const unhedged = [
    /qualified (?:for|under)\s+(?:the\s+)?IDCOL/i,
    /IDCOL[^.\n]{0,40}\bqualified\b/i,
    /IDCOL-backed agreement/i,
    /IDCOL[^.\n]{0,30}\b(?:approved|secured|committed)\b/i,
  ];
  for (const pattern of unhedged) {
    const violations = findViolations(PUBLISHED, pattern, "idcol");
    assert.equal(
      violations.length,
      0,
      `Unhedged IDCOL financing claim — use "applied for / under appraisal":\n${format(violations)}`,
    );
  }

  // Documentation is the canonical statement of record, so every IDCOL
  // mention carrying a facility figure must sit next to a hedge on the same
  // line. App copy is covered by the hard bans above and the per-kWh rule.
  const hedge =
    /appl(?:ied|ication)|apprais|awaiting|indicative|under review|pending|not (?:a )?committed|no rates? (?:are )?disclosed/i;
  const facilityClaim =
    /IDCOL[^.\n]{0,60}(?:80%|senior[- ]debt|senior[- ]debt facility|\d\.\d%[^.\n]{0,10}\d\.\d%)/i;

  const violations = [];
  for (const file of DOCS) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((text, index) => {
        if (!facilityClaim.test(text)) return;
        if (hedge.test(text)) return;
        if (isAllowed(text, "idcol")) return;
        violations.push({ file: path.relative(repoRoot, file), line: index + 1, text: text.trim() });
      });
  }
  assert.equal(
    violations.length,
    0,
    `IDCOL facility figure without an appraisal hedge on the same line:\n${format(violations)}`,
  );
});

test("IDCOL is never described as compliant, executed or in place", () => {
  const patterns = [
    /IDCOL[- ]compliant/i,
    /executed[^.\n]{0,25}IDCOL/i,
    /IDCOL[^.\n]{0,25}executed/i,
    /IDCOL[^.\n]{0,25}\bin place\b/i,
  ];
  for (const pattern of patterns) {
    const violations = findViolations(PUBLISHED, pattern, "idcol-settled");
    assert.equal(
      violations.length,
      0,
      `IDCOL described as concluded — use "applied for / under appraisal":\n${format(violations)}`,
    );
  }
});

test("headline performance and telemetry figures are labelled illustrative", () => {
  // A line may cite a headline performance number only if the same line
  // qualifies it. Keeps "98% load match" from reading as a measured result.
  const figure = /(?:^|[^a-z\d])(?:98(?:\.\d+)?%|104(?:\.\d+)?%|81\.4%|64\.8 kW)/i;
  const qualifier =
    /illustrative|modelled|modeled|target|indicative|concept|assum(?:ed|ption)|site-dependent|sample|example/i;

  const violations = [];
  for (const file of PUBLISHED) {
    readFileSync(file, "utf8")
      .split("\n")
      .forEach((text, index) => {
        if (!figure.test(text)) return;
        if (qualifier.test(text)) return;
        if (isAllowed(text, "performance")) return;
        violations.push({ file: path.relative(repoRoot, file), line: index + 1, text: text.trim() });
      });
  }
  assert.equal(
    violations.length,
    0,
    `Unqualified performance figure — label it illustrative or modelled:\n${format(violations)}`,
  );
});

test("savings and returns are never described as guaranteed", () => {
  const patterns = [
    /\bguarantee(?:d|s)?\b[^.\n]{0,40}?\b(?:savings?|discounts?|reductions?|returns?|yields?|uptime|generation|tariff)\b/i,
    /\b(?:savings?|discounts?|reductions?)\b[^.\n]{0,40}?\bguarantee(?:d)?\b/i,
    /\b(?:savings?|discount|return)\s+guarantee\b/i,
    /\bguaranteed\s+(?:reduction|discount|savings|hedge)\b/i,
    /\bcontractually[- ]guaranteed\b/i,
    /\b30%\s*guaranteed\b/i,
  ];
  for (const pattern of patterns) {
    const violations = findViolations(PUBLISHED, pattern, "guarantee");
    assert.equal(
      violations.length,
      0,
      `Guarantee language attached to a savings claim — say "discount basis" or "modelled" instead:\n${format(violations)}`,
    );
  }
});

test("regulatory and filing statuses are hedged in user-facing copy", () => {
  // These exact phrases previously presented unverified filings as settled
  // facts on /licenses, /product and /legal/terms-of-service.
  const patterns = [
    /ref:\s*"On file"/i,
    /ref:\s*"Per site"/i,
    /ref:\s*"Workflow established"/i,
    /ref:\s*"Dossier filed"/i,
    /ref:\s*"Jun 2026 order"/i,
    /\bSREDA Net Metering \(NEM 2025\) compliant\b/i,
    /\b28[–-]35%/i,
    /\bIDCOL Senior Debt Backed\b/i,
  ];
  for (const pattern of patterns) {
    const violations = findViolations(PUBLISHED, pattern, "regulatory");
    assert.equal(
      violations.length,
      0,
      `Unhedged regulatory or savings status — describe it as pending, per-project, or reference-only:\n${format(violations)}`,
    );
  }
});

test("first-party text does not link to developer-machine absolute paths", () => {
  const violations = findViolations(
    PUBLISHED,
    /file:\/\/\/|\/Users\/[^\s'"`]+\/|\/home\/[^\s'"`]+\/|\/mnt\/[^\s'"`]+|[A-Za-z]:\\/i,
    "absolute-path",
  );
  assert.equal(
    violations.length,
    0,
    `Absolute local path in first-party text — use a repository-relative link:\n${format(violations)}`,
  );
});

test("no oversized media is committed to the app", () => {
  const LIMIT_BYTES = 10 * 1024 * 1024; // 10 MB
  const roots = [path.join(appRoot, "public"), path.join(appRoot, "src", "assets")];
  const oversized = [];

  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const absolute = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        walk(absolute);
      } else {
        const { size } = statSync(absolute);
        if (size > LIMIT_BYTES) {
          oversized.push(
            `  ${path.relative(repoRoot, absolute)} — ${(size / 1024 / 1024).toFixed(1)} MB`,
          );
        }
      }
    }
  };

  roots.forEach(walk);
  assert.equal(
    oversized.length,
    0,
    `Media over 10 MB should be split into smaller segments or served outside the bundle; this codebase has no VITE_NETSO_ASSET_BASE_URL support:\n${oversized.join("\n")}`,
  );
});

test("the scanner is stateless: a global regex cannot hide a later line", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "netso-claims-"));
  const file = path.join(dir, "rates.txt");
  writeFileSync(file, "notes: 12/kWh is the old figure\n9/kWh is also a rate\n");
  try {
    const found = findViolations([file], RATE, "per-kwh");
    assert.equal(
      found.length,
      2,
      `Both rate lines must be reported; the old /g reuse missed the second one:\n${format(found)}`,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("claims-guard allow markers are scoped to a named rule", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "netso-claims-allow-"));
  const scoped = path.join(dir, "scoped.txt");
  const legacy = path.join(dir, "legacy.txt");
  writeFileSync(
    scoped,
    "12/kWh <!-- claims-guard: allow per-kwh -->\n" +
      "13/kWh <!-- claims-guard: allow guarantee -->\n" +
      "14/kWh\n",
  );
  writeFileSync(legacy, "15/kWh <!-- claims-guard: allow -->\n");
  try {
    assert.equal(findViolations([scoped], RATE, "per-kwh").length, 2);
    assert.equal(findViolations([scoped], /guarantee/i, "guarantee").length, 0);
    assert.equal(
      findViolations([legacy], RATE, "per-kwh").length,
      1,
      "A bare claims-guard: allow must not exempt a line any more",
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
