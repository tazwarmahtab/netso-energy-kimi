import { existsSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const indexHtml = read("../index.html");
const sectionsA = read("../src/components/glass/sections-a.tsx");

function jpegSize(buf) {
  assert.equal(buf[0], 0xff);
  assert.equal(buf[1], 0xd8);
  let off = 2;
  while (off < buf.length) {
    if (buf[off] !== 0xff) break;
    const marker = buf[off + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      return { height: buf.readUInt16BE(off + 5), width: buf.readUInt16BE(off + 7) };
    }
    const len = buf.readUInt16BE(off + 2);
    off += 2 + len;
  }
  throw new Error("no SOF marker found");
}

test("og:image is an absolute 1200x630 jpg (not the small mark)", () => {
  assert.match(indexHtml, /property="og:image" content="https:\/\/netsoenergy\.com\/og-image\.jpg"/);
  assert.match(indexHtml, /name="twitter:image" content="https:\/\/netsoenergy\.com\/og-image\.jpg"/);
  const ogPath = new URL("../public/og-image.jpg", import.meta.url);
  assert.ok(existsSync(ogPath), "public/og-image.jpg must exist");
  const buf = readFileSync(ogPath);
  assert.deepEqual(jpegSize(buf), { width: 1200, height: 630 });
  const kb = statSync(ogPath).size / 1024;
  assert.ok(kb > 20 && kb < 400, `og-image.jpg should be a real image under 400KB, got ${kb.toFixed(0)}KB`);
});

test("dead legacy media is quarantined out of the deployable public dir", () => {
  const pub = (rel) => new URL(`../public/${rel}`, import.meta.url);
  assert.equal(existsSync(pub("assets/frames")), false, "legacy frames must not ship in dist");
  assert.equal(existsSync(pub("assets/ops-frames")), false, "legacy ops-frames must not ship in dist");
  assert.equal(existsSync(pub("assets/netso-operations.mp4")), false, "unreferenced mp4 must not ship");
  const quarantined = new URL("../../legacy-assets/quarantine-2026-12-10/frames/f001.jpg", import.meta.url);
  assert.ok(existsSync(quarantined), "quarantined frames must be preserved for restore");
});

test("FeasibilityModal is lazy-loaded, not in the initial bundle graph", () => {
  const glass = read("../src/pages/Glass.tsx");
  const shell = read("../src/components/glass/shell.tsx");
  assert.match(glass, /lazy\(\(\) => import\("\.\.\/components\/FeasibilityModal"\)\)/);
  assert.match(shell, /lazy\(\(\) => import\("\.\.\/FeasibilityModal"\)\)/);
});

test("FloatingWhatsApp (framer-motion) is lazy, not in the initial bundle graph", () => {
  const app = read("../src/App.tsx");
  assert.doesNotMatch(app, /^import \{ FloatingWhatsApp \} from/m);
  assert.match(app, /const FloatingWhatsApp = lazy\(/);
});

test("hero and section photos ship as WebP within size budgets", () => {
  assert.match(sectionsA, /solar-roof-dusk\.webp/);
  const budgets = [
    ["../src/assets/solar-roof-dusk.webp", 170],
    ["../src/assets/bangladeshi-solar-hq-day.webp", 500],
    ["../src/assets/bangladeshi-solar-hq-dusk.webp", 560],
    ["../src/assets/neighborhood-aerial.webp", 280],
    ["../src/assets/panels-closeup.webp", 220],
    ["../src/assets/battery-wall.webp", 170],
    ["../src/assets/hero-house.webp", 280],
  ];
  for (const [rel, maxKb] of budgets) {
    const p = new URL(rel, import.meta.url);
    assert.ok(existsSync(p), `${rel} must exist`);
    const kb = statSync(p).size / 1024;
    assert.ok(kb < maxKb, `${rel} should be under ${maxKb}KB, got ${kb.toFixed(0)}KB`);
  }
});
