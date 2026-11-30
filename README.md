# NETSO°ENERGY

> **Your roof. Now an energy asset.**  
> Institutional C&I rooftop solar infrastructure for Bangladesh's industrial textile and manufacturing corridors.

This repository is the Vite/React source for the Netso marketing site. The
canonical homepage is Glass v3 at `/`; the earlier homepage is preserved at
`/classic`. Every command below runs from `app/`.

---

## Stack

| Tool | Version / range |
| :--- | :--- |
| Node.js | `^20.19.0 \|\| >=22.12.0` (Vite 7 minimum; the Vercel project uses 24.x) |
| Vite | `^7.2.4` (lock resolves 7.3.6) |
| React | `^19.2.0` |
| TypeScript | `~5.9.3` |
| Tailwind CSS | `^3.4.19` |
| Three.js | `^0.186.1` (legacy `/classic` only) |

---

## Company ground truth

- **Model:** Build-Own-Operate / RESCO. Client CAPEX is **৳0 upfront** under a 20-year agreement.
- **Commercial basis:** a floating discount to the applicable grid tariff, modelled at a **30% basis**. Savings are projected per facility and are not a fixed outcome.
- **Beth Doctrine:** the discount floats with the BERC schedule; `Utility Bill × 0.70` is a modelling basis, not a contractual floor.
- **Financing:** IDCOL 80% senior-debt facility — applied for and under appraisal (SREUP window; indicative 5.0%–5.5% range, not a committed term).
- **Regulatory frame:** SREDA Net Metering (NEM) Guidelines 2025 and BERC industrial tariff schedules are the reference frame; per-project interconnection is subject to approval.
- **RMG edge:** non-penetrative standing-seam clamps, installation sequenced around production, and modelled ~98% daytime load matching (illustrative, site-dependent).
- **Telemetry:** sample dashboards are illustrative, not live plant data.

---

## Layout

```text
netso-energy-kimi/
├── app/
│   ├── public/
│   │   ├── assets/frames/        # 240 hero JPEGs (legacy /classic)
│   │   ├── assets/ops-frames/    # 236 operations JPEGs (legacy /classic)
│   │   ├── robots.txt
│   │   └── sitemap.xml
│   ├── scripts/                  # node:test contracts + claims guard
│   ├── src/
│   │   ├── components/glass/     # v3 primitives, sections, shell
│   │   ├── components/ui/        # WhatsAppIcon + liquid-metal-button only
│   │   ├── pages/                # route components
│   │   ├── styles/glass.css
│   │   ├── App.tsx               # route table + site-wide cookie notice
│   │   └── main.tsx              # entry + stale-chunk recovery
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── docs/GLASS-AUDIT.md           # historical v3 decision record
├── scripts/verify-all-routes.mjs  # portable HTTP smoke test
├── README.md
├── ROADMAP.md
└── VISUAL-CONTINUITY.md
```

---

## Getting started

```bash
git clone https://github.com/tazwarmahtab/netso-energy-kimi.git
cd netso-energy-kimi/app
npm ci
npm run dev          # http://localhost:3000/
```

| Command | What it does |
| :--- | :--- |
| `npm run build` | `tsc -b && vite build` → `app/dist/` |
| `npm run lint` | ESLint flat config |
| `npm test` | claims, route/sitemap, consent and dev-server contracts |
| `npm run verify:routes` | HTTP smoke test against `BASE_URL` (defaults to the local dev server; start `npm run dev` first) |

`app/vite.config.ts` binds the dev server to `0.0.0.0` on port 3000 and keeps an
explicit Host allowlist (`.e2b.app` for preview proxies) instead of accepting
any Host header.

---

## Environment and lead capture

`app/.env.example` documents the environment shape. There is **no Notion/CRM
token and no server-side adapter in this build**: assessment and contact forms
keep a draft in the browser's `localStorage`, the partners form prepares a
reviewable draft without storing PII, and all three offer a WhatsApp handoff.
Netso receives nothing until the visitor presses Send in WhatsApp. A future CRM
adapter must run server-side with runtime-only credentials; never put a private
token in a `VITE_*` variable.

A single cookie notice is mounted in `app/src/App.tsx` so it appears on every
route. It describes what is actually stored and can be reopened from either
footer; `app/src/pages/Legal.tsx` matches that behaviour.

---

## Routes

| Route | Renders |
| :--- | :--- |
| `/` | Glass v3 homepage |
| `/glass` | alias of `/` |
| `/classic` | archived homepage (legacy frame sequences + Three.js) |
| `/product` · `/calculator` · `/partners` · `/about` · `/brand` · `/insights` · `/careers` · `/licenses` | Glass v3 inner pages |
| `/contact` · `/support` | contact page (`/support` is an alias) |
| `/legal/privacy-policy` · `/legal/terms-of-service` | legal pages |
| `*` | Glass v3 404 |

`app/public/sitemap.xml` lists the 12 indexable destinations. `/glass`,
`/classic`, `/support` and the catch-all are intentionally excluded to avoid
duplicate indexing; `app/scripts/route-contract.test.mjs` enforces parity with
`app/src/App.tsx`. The Vercel project for this repository uses the Vite
framework preset with root directory `app`, which supplies SPA fallback for
deep links.

---

## Claims guard

`npm test` runs `app/scripts/claims-contract.test.mjs` across every published
text file, not just three docs. It bans per-kWh rates, settled IDCOL wording,
unlabelled headline figures, fixed-outcome savings promises, unhedged filing
statuses and developer-machine absolute paths. Historical audit quotes opt out
of one named rule with `claims-guard: allow <rule-id>`; a bare marker no longer
exempts anything.

`app/scripts/lead-contract.test.mjs` separately guards the lead-handoff wording.

There is **no hosted CI on `master`**. These checks are local until a passing
workflow is merged; see `ROADMAP.md`.

---

## Disclaimers

1. Floating discounts are indexed to the applicable BERC/PDB industrial schedule; commercial terms are set only in an executed agreement.
2. IDCOL financing is applied for and under appraisal; indicative terms are not committed.
3. Savings models, telemetry read-outs and per-facility figures are illustrative unless explicitly attributed to an executed agreement.
4. Netso Energy Ltd. All rights reserved.
