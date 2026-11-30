# Netso Energy web app

Vite + React + TypeScript SPA. Run every command from this directory.

| Command | What it does |
| :--- | :--- |
| `npm ci` | clean install from `package-lock.json` |
| `npm run dev` | dev server on `http://localhost:3000/` |
| `npm run build` | `tsc -b && vite build` → `dist/` |
| `npm run lint` | ESLint flat config |
| `npm test` | `node --test scripts/*.test.mjs` — claims, lead-handoff, route/sitemap, consent and dev-server contracts |
| `npm run verify:routes` | HTTP smoke test against `BASE_URL` (defaults to the local dev server; start `npm run dev` first) |

`vite.config.ts` binds to `0.0.0.0` on port 3000 with an explicit Host
allowlist (`.e2b.app` for preview proxies) instead of accepting any Host
header. `src/main.tsx` → `src/App.tsx` is the entry and route table.

`src/components/ui/` contains only the two primitives actually imported
(`WhatsAppIcon.tsx` and `liquid-metal-button.tsx`). `components.json` remains
as configuration; before regenerating a shadcn/ui primitive, restore the `cn`
helper at `src/lib/utils.ts` (removed with the unused primitives).

See the root `README.md` for ground truth, routes, lead-capture behaviour and
the claims guard; `app/scripts/claims-contract.test.mjs` scans published text
across the whole repository, not just this folder.
