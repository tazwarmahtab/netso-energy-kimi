# Quarantine — 2026-12-10

Legacy media moved out of the deployable tree in the Phase 5 perf pass.
Nothing in the current routed site references these files: the frame
sequences were used only by the unrouted legacy `Home` page
(`CanvasHero` / `OperationsScroller`), and neither MP4 is referenced
anywhere in `app/src`.

Contents (original locations):

- `frames/` (240 JPGs) — was `app/public/assets/frames/`
- `ops-frames/` (236 JPGs) — was `app/public/assets/ops-frames/`
- `netso-operations.mp4` — was `app/public/assets/netso-operations.mp4`
- `pergola-dusk.mp4` — was `app/src/assets/pergola-dusk.mp4`

Restore: move back to the original paths above. Alternatively recover
from git history (parent of the Phase 5 commit on
`work/netso-v60-integrated-candidate`). Nothing here is copied into
`dist/` while it lives in this folder.
