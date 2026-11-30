/** Shared event name + helper so footers can reopen the site-wide notice
 *  without importing the component itself (and tripping Fast Refresh rules). */
export const OPEN_COOKIE_PREFERENCES_EVENT = "netso:open-cookie-preferences";

export function openCookiePreferences() {
  window.dispatchEvent(new Event(OPEN_COOKIE_PREFERENCES_EVENT));
}
