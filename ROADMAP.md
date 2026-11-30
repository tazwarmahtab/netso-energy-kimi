# Netso Energy — Delivery Roadmap & Ground Truth

This file is the current status ledger for the Netso web property. The older
version of this document recorded every milestone as "100% Green deployed",
claimed a live Notion CRM integration and said the claims rules ran in CI.
None of those statements matched `master`, so the ledger has been rewritten.

---

## 🏛️ Company ground truth

- **Core model:** distributed C&I rooftop solar, RESCO/BOO, **৳0 customer CAPEX**, 20-year PPAs.
- **Commercial anchor:** a **floating discount to the applicable grid tariff**, modelled at a **30% basis**. Cumulative savings are projections from that basis and are illustrative of one facility profile — never a fixed outcome.
- **Strict commercial discipline:** no per-unit / per-kWh electricity rate is published anywhere. Offers express the discount as a percentage of the applicable grid tariff, never as a flat per-kWh rate.
- **Financing:** IDCOL 80% senior-debt facility — applied for and under appraisal (SREUP window; indicative 5.0%–5.5% range, not a committed term).
- **Regulations:** SREDA NEM 2025 and BERC industrial tariff schedules are the reference frame; per-project interconnection is subject to approval.
- **Financing status must always be described as applied / under appraisal** — never as concluded.
- **Checks:** these rules are enforced locally by `npm test` (`app/scripts/claims-contract.test.mjs`). **There is no hosted CI on `master`** yet; see "Still open" below.

---

## 📋 Current state (2026-11-26)

- `origin/master` and this branch are at `c1a6dbfd0cb88fc7f99a16fc6c1dd5ac21c5fc26`; the last merge was 2026-10-23.
- 16 pull requests are open. PR #21 is an explicitly blocked **draft** whose base is `staging/netso-delivery-control`, not `master`; its body says keep it draft until hosted CI, an exact-SHA preview and owner approval are complete.
- On this branch: `npm ci`, `npm run lint`, `npm test` and `npm run build` pass. `npm audit` still reports 10 vulnerabilities (2 high, 8 moderate); patched lockfiles live in unmerged PRs #17/#19.
- Lead capture is honest: assessment and contact forms keep a local draft, the partners form prepares a reviewable draft without storing PII, and all three offer a WhatsApp handoff. There is **no Notion/CRM token, no `/api/notion` proxy and no server-side adapter** in this build.
- The site's cookie notice is now mounted on every route, and the privacy copy describes the actual local-storage behaviour.

---

## ✅ Resolved in this pass (2026-11-26)

- **Lead handoff / privacy:** `notion.ts` now records a local draft only (`storedLocally`), with no CRM sync field. `FeasibilityModal.tsx` and `Contact.tsx` say Netso has not received the enquiry and provide a prefilled WhatsApp handoff; `Partners.tsx` no longer stores PII or opens a popup — it prepares a reviewable draft. Removed "dispatched / queued / response-time / satellite profiling / locked savings" wording across the four lead surfaces plus `Calculator.tsx` and `SavingsCalculator.tsx`. `app/scripts/lead-contract.test.mjs` guards the wording.
- **Consent:** `CookieBanner` is mounted once in `App.tsx` (not only `/classic`), is reopenable from both footers, and no longer offers "Accept / Reject / Customize" controls for analytics or advertising cookies that do not exist. `Legal.tsx` privacy and terms copy now matches the implementation; the unsupported savings range and fixed-outcome wording were removed.
- **Claims contract:** `app/scripts/claims-contract.test.mjs` now scans every published text file (root docs, `docs/**`, `app/index.html`, `app/public/*.xml`, CSS, TS/JS, `scripts/*.mjs`), recompiles regexes without `/g` so `lastIndex` cannot hide a later line, replaces whole-line opt-outs with rule-scoped `claims-guard: allow <rule-id>`, and adds a rule for hedged regulatory/filing statuses. Two self-tests cover the scanner regressions.
- **Docs / sitemap:** stale version badges, Node/port instructions, Notion-token claims and "enforced in CI" claims were corrected. `app/public/sitemap.xml` dates were refreshed and `app/scripts/route-contract.test.mjs` enforces parity with `App.tsx`. `scripts/verify-all-routes.mjs` is now a portable, Chrome-free HTTP smoke test wired to `npm run verify:routes`.
- **Dead code:** unused starter CSS, the unused visual-evidence manifest, three unreferenced components, 54 unused vendored `ui` primitives, their unused helper modules and two unreferenced MP4s were removed. `eslint.config.js`, `components.json`, `app/info.md` and the root docs were updated to match. `AppMock.tsx` now uses `useId()` for its SVG gradient.
- **Dev server / entry:** `vite.config.ts` binds explicitly to `0.0.0.0` and allows only the preview-proxy suffix instead of every Host header. `main.tsx` replaced the permanent chunk-reload flag with a 60-second cooldown. `app/scripts/dev-server-contract.test.mjs` guards both.

---

## 🔄 Still open (highest value first)

1. **A real server-side delivery adapter.** All three forms now hand off through WhatsApp, but there is still no protected endpoint or CRM connector. Landing one requires runtime-only credentials and a backend; it is intentionally out of this local-only pass.
2. **A real passing CI gate.** `master` has no `.circleci/` or `.github/workflows/`. PR #21 adds workflows but `app-build` and `charter-and-gaps` fail at startup with zero runner steps, and its Vercel preview check is blocked by an account deployment restriction. Do not merge or deploy it while it is a failing draft.
3. **Dependency patches.** Land the security updates from #17/#19 (or equivalent) and get `npm audit` clean; this branch still resolves `vite 7.3.6`, `zod 4.6.5` and `typescript-eslint 8.71.0`.
4. **Hosted verification.** Exact-SHA Vercel preview, full visual/animation certification, iOS Safari, keyboard/accessibility sweep, performance audit, SPA deep-link check, Vercel/Sites provenance and a rollback drill.
5. **Legacy media and preloading.** `app/public/assets/frames/` (240 JPEGs) and `app/public/assets/ops-frames/` (236 JPEGs) are used only by `/classic`; `CanvasHero.tsx` and `OperationsScroller.tsx` still have uncancelled preload chains.
6. **Vendored skills.** `.agents/skills/autoplan/bin/phase-publication-hook.ts` imports three modules that are not present in this checkout; `scroll-craft/scripts/kie.mjs` reads `KIE_AI_API_KEY` and calls an external API.

---

## 📜 Disclaimers

1. Floating discounts are indexed to the applicable BERC/PDB industrial schedule; commercial terms are set only in an executed agreement.
2. IDCOL financing is applied for and under appraisal; indicative terms are not committed.
3. Savings models, telemetry read-outs and per-facility figures are illustrative unless explicitly attributed to an executed agreement.
