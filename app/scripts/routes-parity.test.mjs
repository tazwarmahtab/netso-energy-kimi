import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { scanClaims } from "../../verification/claims.mjs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

const app = read("../src/App.tsx");
const contact = read("../src/pages/Contact.tsx");
const brand = read("../src/pages/Brand.tsx");
const solutions = read("../src/pages/Solutions.tsx");
const sectionsB = read("../src/components/glass/sections-b.tsx");
const sitemap = read("../public/sitemap.xml");
const howItWorksPath = new URL("../src/pages/HowItWorks.tsx", import.meta.url);
const howItWorks = existsSync(howItWorksPath) ? readFileSync(howItWorksPath, "utf8") : "";

test("live IA routes /how-it-works and /request-assessment are registered", () => {
  assert.match(app, /<Route path="\/how-it-works"/);
  assert.match(app, /<Route path="\/request-assessment"/);
  assert.match(app, /variant="assessment"/);
});

test("HowItWorks page carries the live process structure and qualified copy", () => {
  assert.ok(howItWorks, "HowItWorks.tsx must exist");
  assert.match(howItWorks, /How a factory rooftop solar project works\./);
  for (const step of [/Assess\./, /Agree the commercial lane\./, /Design and build\./, /Operate\./]) {
    assert.match(howItWorks, step, `missing step ${step}`);
  }
  assert.match(howItWorks, /Responsibilities, split by lane\./);
  assert.match(howItWorks, /lender-confirmed per site/);
  assert.match(howItWorks, /to="\/request-assessment"/);
  assert.match(howItWorks, /to="\/home-pergola"/);
  assert.deepEqual(scanClaims(howItWorks, "HowItWorks.tsx"), []);
});

test("assessment variant frames Contact as the live request-assessment desk", () => {
  assert.match(contact, /variant/);
  assert.match(contact, /Request Your/);
  assert.match(contact, /Prepare your assessment request/);
  assert.match(contact, /Review enquiry & contact options/);
  // Default /contact framing must remain intact.
  assert.match(contact, /Request an executive briefing/);
});

test("brand sample uses the approved hero, not the superseded framing", () => {
  assert.doesNotMatch(brand, /Now an energy asset/);
  assert.match(brand, /Your roof\. A new energy asset\./);
});

test("new routes are discoverable: footer, solutions CTA, sitemap, staging QA", () => {
  assert.match(sectionsB, /\/how-it-works/);
  assert.match(sectionsB, /\/request-assessment/);
  assert.match(solutions, /to="\/request-assessment"/);
  assert.match(sitemap, /https:\/\/netsoenergy\.com\/how-it-works<\/loc>/);
  assert.match(sitemap, /https:\/\/netsoenergy\.com\/request-assessment<\/loc>/);
});
