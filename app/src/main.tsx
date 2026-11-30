import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.tsx'

/**
 * Route chunks are content-hashed, so a visitor who keeps an old index.html
 * open (or a tab from before a deploy) will ask for a chunk that no longer
 * exists and get a 404 — the dynamic import rejects and the route never
 * renders. Vite emits `vite:preloadError` for exactly this; a single reload
 * picks up the new asset manifest.
 *
 * The old guard was a permanent session flag: once set, a second stale-chunk
 * event later in the same tab could never recover. It now uses a 60-second
 * cooldown instead, so a later deploy can be picked up while a persistently
 * broken chunk still cannot put the tab into an endless reload loop.
 */
const RELOAD_KEY = 'netso:chunk-reload'
const RELOAD_COOLDOWN_MS = 60_000

window.addEventListener('vite:preloadError', () => {
  try {
    const last = Number(sessionStorage.getItem(RELOAD_KEY) ?? 0)
    const now = Date.now()
    if (Number.isFinite(last) && now - last < RELOAD_COOLDOWN_MS) return
    sessionStorage.setItem(RELOAD_KEY, String(now))
    window.location.reload()
  } catch {
    // sessionStorage unavailable (private mode): without a cooldown we cannot
    // guard against a reload loop, so fail closed and leave the tab alone.
  }
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
