# Generator metadata (historical)

This file records the starter scaffold that produced `app/`. It is not a
current setup guide — see the root `README.md` for the supported Node version,
commands and route table, and `app/README.md` for app-local scripts.

- Current toolchain: `app/package.json` and `app/package-lock.json`.
- Build output: `app/dist/` (generated, gitignored).
- Dev server: `app/vite.config.ts` — port 3000, bound to `0.0.0.0` with an explicit Host allowlist.
- UI primitives: `app/src/components/ui/` now holds only `WhatsAppIcon.tsx` and
  `liquid-metal-button.tsx`; the other vendored shadcn files and their
  `src/lib/utils.ts` helper were unused and removed on 2026-11-26.
  `app/components.json` remains as configuration; restore the `cn` helper
  before regenerating a primitive.
- Sitemap: `app/public/sitemap.xml`; `app/scripts/route-contract.test.mjs`
  keeps it in sync with `app/src/App.tsx`.

No developer-machine paths or private credentials belong in this repository.
