# Sites live audit — 2026-12-10

Scope: read-only real-browser audit of the live ChatGPT Sites deployment,
plus the Phase 1 candidate fixes listed at the end. No live-site, deploy,
merge-to-master, or indexing changes were made.

- Live base: https://netso-cinematic-review-oct23.taz-buildz.chatgpt.site/
- Local migration source: `netso-v60-integrated-candidate` (branch
  `work/netso-v60-integrated-candidate`); `app/src/App.tsx` serves `Glass`
  at `/`. Legacy `Home`/`CanvasHero` code is preserved but not publicly
  routable (see `Glass.tsx` header).
- Method: Chromium via agent-browser 0.43.0 (session
  `netso-audit-a6e4615a97ca`, closed after audit), desktop 1440x900 and
  mobile 390x844. Personal contact details redacted during extraction.
  Text/metadata/DOM evidence, not legal review.
- Evidence: `verification/evidence-2026-12-10/` (MD5s below).

## P0-01 Homepage fallback: NOT reproduced

The 2026-11-09 TinyFish fetch returned "This page couldn't load" for `/`.
In a real browser today `/` renders fully: approved H1 "Your roof. A new
energy asset.", cinematic canvas advances on scroll, navigation and CTAs
present. Session network: 389 requests, 0 non-200, 0 failures; console
produced no output. Cloudflare challenge scripts are served and pass in a
real browser, consistent with an automated-fetch-only failure on 2026-11-09.
Caveat: single headless run per viewport, not continuous monitoring.

## P0-02 Legal entity: appears resolved on live

Every audited route's rendered DOM at load contains "Transo" (legal pages:
"TRANSO LTD, TRADING AS NETSO ENERGY", updated October 22, 2026) and zero
occurrences of "Netso Energy Limited" or standalone "Netso Energy Ltd".
Caveat: routes were not scrolled to lazy footers; a full scroll-through
copy audit remains a pre-launch gate.

## Routes audited (all rendered, distinct titles)

`/` (homepage), `/contact`, `/request-assessment`, `/solutions`,
`/capex`, `/opex`, `/how-it-works`, `/calculator`, `/home-pergola`,
`/about`, `/partners`, `/licenses`, `/insights`, `/careers`,
`/legal/terms-of-service`, `/legal/privacy-policy`.

Three routes initially matched a naive fallback regex (`/calculator`,
`/licenses`, `/legal/terms-of-service`) — false positives: genuine content
containing "This page..." (e.g. "This page does not attest to any
registration, licence, approval or lender commitment.").

Homepage accessibility basics at load: 33 headings, 16 images with
0 missing alt attributes, 14 buttons. Daylight/Dusk toggle correctly flips
`aria-pressed`. Mobile: no horizontal overflow at 390px, hamburger nav,
hero wraps correctly (`home-390-ready.png`).

## Metadata and indexing (environment distinction — decision)

- Live preview tenant: `<title>`/OG "Your roof. An energy asset. | Netso
  Energy" (mismatches the approved on-page hero "A new energy asset."),
  `noindex,follow`, `robots.txt` Disallow `/`, `sitemap.xml` present but
  empty, no `og:image`, `twitter:card=summary`. Correct posture for a
  preview host; do not index the tenant.
- Candidate (production `netsoenergy.com` per its own `robots.txt`):
  indexable `Allow: /` with a populated sitemap. Keep this distinction:
  flip indexing per environment at launch, never by copying preview
  `noindex` into production source or vice versa.

## Performance observations

Headless desktop, single run: DOMContentLoaded 9.4s, load 14.6s. Largest
transfer: hero `preview-native.bin` 1,925KB; JS bundle 607KB raw
(199KB transferred). On mobile the `#netso-boot` loader was still covering
the screen after hero DOM text existed (`home-390-top.png`, 3,288B) and
cleared once media was ready (`home-390-ready.png`). Treat headless
timings as directional; set a real perf budget before launch optimisation
(hero media weight first).

## Provenance

Live build matches no local tree's `index.html` exactly (title, theme,
boot loader, fonts, noindex). The candidate `Glass` homepage is nevertheless
the faithful local port: its H1 and subcopy match the live hero verbatim
(`app/src/components/glass/sections-a.tsx`). Live source of truth remains
the ChatGPT Sites workspace; candidate trees are migration sources.

## Phase 1 changes made in this candidate (2026-12-10)

1. `app/index.html`: `<title>` and `og:title` aligned to the approved hero
   ("Your roof. A new energy asset. | Netso Energy"); description and
   `og:description` aligned to the captured live meta; added
   `twitter:title`/`twitter:description`; `og:image` made absolute
   (`https://netsoenergy.com/netso-mark.png`, domain from candidate
   `robots.txt`). The live tenant's mismatched `<title>` cannot be fixed
   from here — it needs the Sites source export.
2. `app/public/sitemap.xml`: added canonical `/solutions`, `/capex`,
   `/opex`, `/home-pergola` from the candidate router (`App.tsx`); aliases
   `/glass`, `/homes`, `/support`, `/classic` deliberately excluded.
   `lastmod` 2026-12-10 only where content changed/was added. XML parses;
   16 URLs.
3. This audit and its screenshots.

Verification: `npm ci` (lockfile; `node_modules` was empty in this tree —
pre-existing, unrelated to the edits), `npm test` 17/17 pass,
`node --test verification/*.test.mjs` 25/25 pass, `npm run build` passes
(21.7s; pre-existing >500KB chunk warning on the main bundle). Dist output
verified for new title/OG/sitemap. `npm ci` reported 3 audit
vulnerabilities (1 low, 1 high, 1 critical) — triage separately, not fixed
here.

## Backlog (prioritised)

- P0: Export/recover live Sites source; fix live `<title>` mismatch there
  or cut over to candidate deployment under the release gates in
  `SITES-ROUTE-AUDIT-2026-11-09.md`.
- P0: Candidate router lacks live routes `/how-it-works` and
  `/request-assessment` — port or explicitly redirect; do not silently 404.
- P0: Public `/brand` route still presents "Your roof. Now an energy
  asset." as the sample/framing (`app/src/pages/Brand.tsx`) — brand
  authority decision vs. approved hero; annotate or update.
- P1: Proper 1200x630 `og:image` asset (mark is a placeholder; live has
  none and uses `twitter:card=summary`).
- P1: Perf budget: hero media (live 1.9MB bin; candidate main chunk 675KB
  / 220KB gzip) and mobile boot-loader duration.
- P1: Canonical trailing-slash policy on the production host (candidate
  sitemap is slash-less; Sites canonicalises with trailing slash).
- P1: Scroll-through legal/copy audit per route (P0-02 residual) and
  calculator test-first math (existing P0-04).
- P1: Triage `npm audit` findings from the 2026-12-10 install.

Release gates unchanged: no publish or merge to master without verified
browser parity, independent tests, and explicit release approval.

## Evidence MD5s

- `home-1440-top.png` 2f338860bee4b62a86607fb6718a414e
- `home-1440-scrolled.png` 97a88fbd9b0e7702d041c8f59a2633c8
- `home-390-ready.png` 6a42dcd79a23a7d386e27721e8931a1c
- `home-390-top.png` (boot-loader frame) 20026b51789ed90d0b4c29e6edea09f0

## Phase 2 implementation (2026-12-10, candidate branch only)

Route parity and brand alignment, test-first (`app/scripts/routes-parity.test.mjs`,
red: 17 pass / 5 fail before implementation):

- New `app/src/pages/HowItWorks.tsx` at `/how-it-works`: live process
  structure (Assess, Agree the commercial lane with CAPEX/OPEX lender order,
  Design and build, Operate), semantic responsibilities table, closing
  links to `/request-assessment` and `/home-pergola`. Copy qualified;
  passes the claims gate (`verification/claims.mjs`).
- `/request-assessment` as a `variant="assessment"` of the existing
  privacy-first `ContactPage` (live-matched hero, form heading, submit
  label, and no-send note). Mechanism unchanged: local draft, then
  WhatsApp handoff. Default `/contact` framing verified intact.
  Known remaining field-parity gaps vs live: route-select field,
  one-of email/phone validation, optional site-information toggles.
- `Brand.tsx` sample/tagline and root `README.md` tagline aligned to the
  approved hero ("Your roof. A new energy asset."). Legacy unrouted
  `Home`/`CanvasHero` copy left untouched (preserved in git history).
- Discoverability: footer Platform links, Solutions "Request assessment"
  CTA now targets `/request-assessment`, sitemap gained `/how-it-works`
  and `/request-assessment`, staging QA/observatory route lists updated.
- Candidate-wide known gap (unchanged): static single `<title>` for all
  routes; live has per-route titles. Needs a title-manager pass.

Verification: app tests 22/22, verification tests 25/25, `npm run build`
passes, ESLint clean on changed files. Browser QA against the local
production build (vite preview): `/how-it-works`, `/request-assessment`,
`/contact`, `/brand`, `/` render with correct H1s, no horizontal overflow
at 1440px or 390px, responsibility table legible, no non-200 requests in
session. Desktop hero title blur in one early capture was reveal-animation
timing (settled frame: opacity 1, filter none).

Phase 2 evidence (`verification/evidence-phase2-2026-12-10/`):

- `how-it-works-1440-settled.png` 1adf4318a3398d7ec95971214e0c25fb
- `how-it-works-1440-table.png` 7473c15f718c53febb40c76ccebb7581
- `how-it-works-390.png` a36f71f8ce4274fa4d0a995d957a5783
- `request-assessment-1440.png` d7ac1c3ed567d6ee986fb7d1b491ab90

## Phase 3 implementation (2026-12-10, candidate branch only)

Form-field parity and per-route titles, test-first
(`app/scripts/form-titles-parity.test.mjs`, red: 22 pass / 3 fail before):

- Assessment variant now carries the live form contract: route select
  (`contact-lane`: CAPEX / OPEX / Home pergola / Not sure), one-of
  email-or-WhatsApp validation with the live helper/error copy, optional
  organisation, expandable site-information fields (`assessment-roof`
  sq ft, `assessment-spend` BDT) with the live estimates helper, live
  message label/placeholder, and opt-in device-draft checkbox linking the
  privacy policy. Unchecked draft skips local recording entirely and goes
  straight to a review summary (route, contact channels, site info,
  message) with the WhatsApp handoff; checked or default `/contact`
  keeps the existing local-ledger behaviour. Default `/contact` labels
  and validation unchanged.
- Per-route `document.title` management in `App.tsx` (trailing-slash
  normalised), using live-captured titles for ported routes and the same
  pattern for candidate-only routes; unmatched paths get
  "Page not found | Netso Energy".

Verification: app tests 25/25, verification tests 25/25, build passes,
ESLint clean on changed files. Browser QA on the local production build:
all sampled titles correct (8 routes incl. 404); name-only submit shows
the one-of error; email-only submit reaches review with route/roof/spend
shown and no localStorage ledger entry; with the draft box checked the
ledger receives exactly one entry (test entry removed afterwards).
Initial site-info toggle QA failures were harness targeting (CSS
uppercases the button label, breaking case-sensitive text search);
verified working via snapshot/DOM click on the button itself.
Evidence (`verification/evidence-phase3-2026-12-10/`, test data only):

- `assessment-form-expanded-scoped.png` a3572ba27fd199ba0c95213aba6d4a1c

## Phase 4 implementation (2026-12-10, candidate branch only)

OG asset and photo-weight pass, test-first
(`app/scripts/og-perf-parity.test.mjs`, red: 25 pass / 2 fail before):

- New `app/public/og-image.jpg` (1200x630, 101KB): browser-rendered card
  using the site's dusk pergola photo, Archivo headline "Your roof. A new
  energy asset.", brand line, and qualified subline. `og:image` and
  `twitter:image` now point at its absolute production URL; the small
  mark remains only as the favicon.
- All eight `app/src/assets/*.jpg` photos converted to WebP (quality 80,
  max width 1920) and imports rewired in 7 files; JPEGs removed.
  Source total 3,299KB -> 1,122KB (-66%). Largest wins:
  bangladeshi-solar-hq-dusk 895KB -> 141KB, day 794KB -> 161KB,
  solar-roof-dusk (homepage hero) 230KB -> 102KB.
- Remaining known weight (Phase 5 candidates, unchanged here): main JS
  chunk 677KB (220KB gzip, pre-existing >500KB warning), public
  `frames/` + `ops-frames/` (~30MB of sequence frames copied verbatim),
  `netso-operations.mp4` 1.7MB. Needs a streaming/poster/lazy strategy,
  not a blind conversion.

Verification: app tests 27/27, verification tests 25/25, build passes,
ESLint clean on changed files. Browser QA on the local production build:
0 broken images across `/`, `/product`, `/about`, `/brand`,
`/how-it-works`; WebP homepage hero visually identical; `og:image` /
`twitter:image` meta correct in DOM; `/og-image.jpg` served 200.
Evidence (`verification/evidence-phase4-2026-12-10/`):

- `home-1440-webp-hero.png` 6ae12cb1a0d2ea9013d57f40acd9c52e

## Phase 5 implementation (2026-12-10, candidate branch only)

Dead-media quarantine and modal code-splitting. Findings first: both
sequence-frame sets (`frames/` 240 JPGs, `ops-frames/` 236 JPGs) are
referenced only by the unrouted legacy `Home` page (`CanvasHero`,
`OperationsScroller`); neither MP4 (`netso-operations.mp4` public,
`pergola-dusk.mp4` in src assets) is referenced anywhere in `app/src`.
Vite nevertheless copied ~32MB of this into every build.

- Quarantined (moved, not deleted) to
  `legacy-assets/quarantine-2026-12-10/` with restore instructions in its
  `QUARANTINE-README.md`: `frames/`, `ops-frames/`,
  `netso-operations.mp4`, `pergola-dusk.mp4`. Git detects the moves as
  renames; recovery is a move back, or git history.
- `FeasibilityModal` (framer-motion + Radix Dialog) is now `React.lazy`
  in both mount points (`Glass.tsx`, `glass/shell.tsx`) and mounts only
  when opened. Trade-off: no exit animation on close (parent unmounts);
  Esc/close still work via Radix `onClose`.

Measured: `dist/` 34MB -> 2.4MB after a clean rebuild; main chunk
677KB -> 620KB (220KB -> 204KB gzip), with `FeasibilityModal` split into
its own 57KB (17KB gzip) async chunk. The >500KB main-chunk warning
remains: framer-motion/Reveal primitives are used across the Glass tree,
so further splitting needs a bundle-graph pass, not another lazy import.

Verification: app tests 29/29 (incl. quarantine + lazy assertions),
verification tests 25/25, build passes, ESLint clean on changed files.
Browser QA on the local production build: modal chunk absent from
performance resources before clicking "Assess my roof", present after;
dialog renders and Esc closes it, on both the Glass homepage and a shell
page (`/about`). Evidence:

- `verification/evidence-phase5-2026-12-10/home-modal-open.png` 6b0e3ef9a58f098dddd441d2465392bf

## Phase 6 implementation (2026-12-10, candidate branch only)

Bundle-graph pass on the main chunk (sourcemap analysis of the Phase 5
build, source sizes): react-dom 620KB, gsap 367KB, react-router 366KB,
motion-dom 344KB, framer-motion 120KB, tailwind-merge 103KB, app src
70KB, lenis 32KB. The Glass tree's own Reveal uses IntersectionObserver,
not framer-motion; the only eager framer-motion importer left in the
initial graph was the global `FloatingWhatsApp` pill (`App.tsx`).

- `FloatingWhatsApp` is now `React.lazy` in `App.tsx` (Suspense null
  fallback). Its framer-motion stack moved to an async shared chunk
  (`proxy-*.js`, 125KB) fetched with the pill after first paint.
  Measured clean rebuild: main chunk 620KB -> 487KB raw
  (204KB -> 159KB gzip), now under the 500KB warning threshold.
  GSAP stays in the initial chunk legitimately (hero parallax in
  `sections-a.tsx` + smooth-scroll hook); lazy-loading Lenis alone
  would save only ~10KB minified and was not done.
- Behaviour unchanged: the pill still appears only after scrolling past
  300px (existing component logic), verified in browser QA.

Verification: app tests 30/30 (incl. lazy-pill assertion), verification
tests 25/25, build passes with no chunk-size warning, ESLint clean on
changed files. Browser QA on the local production build: homepage hero
and title intact, pill absent at top and present after scrolling 700px,
assessment modal still opens and Esc closes. Evidence:

- `verification/evidence-phase6-2026-12-10/home-scrolled-pill.png` 4a8ba2b05ed2c52c5b2e9b6ccb78c2ac

## Phase 7 implementation (2026-12-10, candidate branch only)

Pre-launch gates: scroll-through legal/copy audit, canonical decision,
calculator posture, dependency triage. Test-first
(`app/scripts/prelaunch-parity.test.mjs`, red: 30 pass / 2 fail before):

- Footer legal identity aligned: `© 2026 Transo Ltd, trading as Netso
  Energy. All rights reserved.` (was `© 2026 Netso Energy · Bangladesh`),
  matching the legal pages and live footer. Calculator CTA now targets
  `/request-assessment` (was `/contact`), consistent with the live IA.
- Calculator posture pinned by test: it remains an honest placeholder
  ("No generic tariff, savings percentage or payback estimate is
  offered", interactive model only after independent verification) with
  no numeric inputs or percentage figures. There is no calculator math
  to audit yet; building one remains gated on verified assumptions
  (existing P0-04), not this pass.
- `npm audit fix` applied (lockfile-only patch bumps, `package.json`
  unchanged): cross-spawn (critical, dev transitive), react-router
  (high, SSR advisories — candidate is a client SPA), minimatch (low,
  dev transitive). Recount: 0 vulnerabilities. Tests/build re-verified
  after the fix.
- Canonical decision (recorded, not yet enforced): slash-less URLs are
  canonical (sitemap and all internal links already slash-less).
  `vercel.json` rewrites serve both slash variants as 200 today, so at
  cutover the production host must 308-redirect slashed -> slash-less
  (or the sitemap must flip) and be verified with `curl -I` on both
  variants before launch. No config change made now: the deploy target
  (Vercel vs Sites export) is not yet confirmed.

Scroll audit (local production build, all 18 sitemap routes, desktop;
mobile spot-checks on `/` and `/legal/privacy-policy`): every route
renders its intended H1 with no horizontal overflow. Legal-entity scan:
zero "Netso Energy Limited" / standalone "Netso Energy Ltd" on any route;
footer identity verified present (case-insensitive — the footer is
CSS-uppercased, which also caused a first-pass false negative, as with
the Phase 3 toggle). Claims scan: no 30% discount, no "Netso
finances/funds/owns", no payback offers. Residual hits are all qualified
lane language or negations ("No method or existing roof warranty is
guaranteed in advance", "not guaranteed by a generic webpage", calculator
payback disclaimer). This is a text scan, not legal review; the
scroll-through legal audit remains a launch gate with counsel.

Verification: app tests 32/32, verification tests 25/25, build passes,
ESLint clean on changed files, `npm audit` 0 vulnerabilities.
