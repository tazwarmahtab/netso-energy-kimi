import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const sectionsB = read("../src/components/glass/sections-b.tsx");
const calculator = read("../src/pages/Calculator.tsx");

test("footer carries the approved legal identity", () => {
  assert.match(sectionsB, /© 2026 Transo Ltd, trading as Netso Energy/);
  assert.doesNotMatch(sectionsB, /© 2026 Netso Energy · Bangladesh/);
});

test("calculator stays a verified-assumptions placeholder with no figures", () => {
  assert.match(calculator, /No generic tariff, savings percentage or payback estimate is offered/);
  assert.match(calculator, /independently verified/);
  assert.doesNotMatch(calculator, /type="number"/);
  assert.doesNotMatch(calculator, /\b\d+\s*%/);
  assert.match(calculator, /to="\/request-assessment"/);
});
