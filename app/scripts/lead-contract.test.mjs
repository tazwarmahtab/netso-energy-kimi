/**
 * Lead-handoff contract.
 *
 * The old forms said "Dispatched", "queued for the desk", "48 hours" and
 * "satellite shadow profiling" while the code only wrote to localStorage.
 * This test keeps the lead surfaces honest and guarantees a real WhatsApp
 * handoff exists on every form that collects details.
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

const sources = {
  "notion.ts": read("src/lib/notion.ts"),
  "FeasibilityModal.tsx": read("src/components/FeasibilityModal.tsx"),
  "Contact.tsx": read("src/pages/Contact.tsx"),
  "Partners.tsx": read("src/pages/Partners.tsx"),
  "Calculator.tsx": read("src/pages/Calculator.tsx"),
  "SavingsCalculator.tsx": read("src/components/SavingsCalculator.tsx"),
};

test("no lead surface claims a CRM sync, a queue, or an unverified response", () => {
  const banned = [
    /syncedToNotion\s*:\s*true/i,
    /Ready for Netso dispatch/i,
    /Logged to Netso Dispatch Ledger/i,
    /queued for the desk/i,
    /queued for review/i,
    /ledger copy is still queued/i,
    /within 48 hours/i,
    /24–48 hours/i,
    /under 48 hours/i,
    /instant satellite/i,
    /satellite shadow profiling/i,
    /3D solar model/i,
    /Request recorded/i,
    /Application recorded/i,
    /The desk has your details/i,
    /Feasibility Request Dispatched/i,
    /Priority Review/i,
  ];
  for (const [name, source] of Object.entries(sources)) {
    for (const pattern of banned) {
      assert.doesNotMatch(source, pattern, `${name} still contains: ${pattern}`);
    }
  }
});

test("all three lead forms offer a real WhatsApp handoff", () => {
  for (const name of ["FeasibilityModal.tsx", "Contact.tsx", "Partners.tsx"]) {
    const source = sources[name];
    assert.match(source, /getNetsoWhatsAppUrl\(/, `${name} has no WhatsApp handoff`);
    assert.match(source, /target="_blank"/, `${name} handoff is not an external link`);
    assert.match(source, /rel="noopener noreferrer"/, `${name} handoff is missing rel`);
    assert.match(
      source,
      /Netso has not received|have not been sent to\s+Netso/i,
      `${name} must say Netso has not received the enquiry`,
    );
  }
});

test("Partners no longer stores PII locally or opens a popup", () => {
  const source = sources["Partners.tsx"];
  assert.doesNotMatch(source, /recordLeadForDispatch|window\.open|localStorage/i);
  assert.match(source, /Your details were not saved on this device/);
  assert.match(source, /Continue in WhatsApp/);
});

test("the local ledger reports storage success without claiming delivery", () => {
  const source = sources["notion.ts"];
  assert.match(source, /storedLocally/);
  assert.match(source, /Draft saved on this device\. Send via WhatsApp to contact Netso\./);
  assert.doesNotMatch(source, /syncedToNotion/);
});
