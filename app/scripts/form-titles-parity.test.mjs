import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { scanClaims } from "../../verification/claims.mjs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");
const contact = read("../src/pages/Contact.tsx");
const app = read("../src/App.tsx");

test("assessment form carries live field parity (route select, site info, draft opt-in)", () => {
  assert.match(contact, /Which rooftop solar option interests you\?/);
  assert.match(contact, /CAPEX — own the plant/);
  assert.match(contact, /OPEX — buy the power/);
  assert.match(contact, /Not sure — help me choose/);
  assert.match(contact, /id="contact-lane"/);
  assert.match(contact, /Add site information \(optional\)/);
  assert.match(contact, /Approximate roof area \(sq ft, optional\)/);
  assert.match(contact, /Monthly electricity bill \(BDT, optional\)/);
  assert.match(contact, /id="assessment-roof"/);
  assert.match(contact, /id="assessment-spend"/);
  assert.match(contact, /Save a draft on this device \(optional\)/);
  assert.match(contact, /Your message and assessment goals/);
  assert.match(contact, /Review your enquiry/);
});

test("assessment validation needs only one contact channel; default contact unchanged", () => {
  assert.match(contact, /Enter an email address or WhatsApp phone number\. Only one is needed\./);
  assert.match(contact, /!email\.trim\(\) && !phone\.trim\(\)/);
  assert.match(contact, /saveDraft/);
  assert.match(contact, /Dispatch feasibility request/);
  assert.match(contact, /Request an executive briefing/);
  assert.deepEqual(scanClaims(contact, "Contact.tsx"), []);
});

test("per-route document titles are managed from the route table", () => {
  assert.match(app, /ROUTE_TITLES/);
  assert.match(app, /document\.title\s*=/);
  for (const title of [
    "How a Netso solar project works | Netso Energy",
    "Request a roof assessment | Netso Energy",
    "Contact Netso Energy | Netso Energy",
    "Illustrative solar calculator | Netso Energy",
    "CAPEX, OPEX and home pergola solutions | Netso Energy",
    "Privacy notice | Netso Energy",
    "Website terms | Netso Energy",
    "Page not found | Netso Energy",
  ]) {
    assert.ok(app.includes(title), `missing route title: ${title}`);
  }
});
