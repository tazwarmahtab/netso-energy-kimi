import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router";
import { OPEN_COOKIE_PREFERENCES_EVENT } from "../lib/cookiePreferences";

const KEY = "netso-cookie-consent";

function hasStoredChoice() {
  try {
    return Boolean(localStorage.getItem(KEY));
  } catch {
    // Storage blocked (private mode): treat as "no choice yet" and prompt.
    return false;
  }
}

/**
 * A single, site-wide notice. It describes what this build actually stores:
 * a local preference and any assessment-form draft. There is no analytics or
 * advertising cookie, so the old "Accept / Reject / Customize" categories were
 * controls for scripts that do not exist.
 */
export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let revealTimer: number | undefined;
    if (!hasStoredChoice()) {
      revealTimer = window.setTimeout(() => setVisible(true), 1200);
    }
    const reopen = () => setVisible(true);
    window.addEventListener(OPEN_COOKIE_PREFERENCES_EVENT, reopen);
    return () => {
      if (revealTimer !== undefined) window.clearTimeout(revealTimer);
      window.removeEventListener(OPEN_COOKIE_PREFERENCES_EVENT, reopen);
    };
  }, []);

  const storeChoice = (value: string) => {
    try {
      localStorage.setItem(KEY, value);
    } catch {
      /* private mode: the notice simply stays dismissed for this page view */
    }
    setVisible(false);
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="dialog"
          aria-label="Cookie notice"
          aria-modal="false"
          aria-live="polite"
          className="fixed inset-x-0 bottom-0 z-[60] px-4"
          style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
          initial={{ y: 120, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 120, opacity: 0 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="glass-chip-light mx-auto max-w-3xl rounded-2xl p-5 shadow-2xl md:p-6">
            <p className="text-[14px] leading-relaxed text-ink/80">
              We store a cookie-notice preference and, if you start an assessment or contact form,
              a draft of your details in this browser&apos;s local storage. We do not set analytics or
              advertising cookies, and form details are not sent to Netso unless you choose the
              WhatsApp handoff. Read our{" "}
              <Link to="/legal/privacy-policy" className="font-medium text-ink underline underline-offset-2">
                privacy policy
              </Link>
              .
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => storeChoice("essential")}
                className="h-11 rounded-full bg-ink px-6 text-[14px] font-semibold text-cream transition-transform hover:scale-[1.03] active:scale-[0.97]"
              >
                Got it
              </button>
              <button
                type="button"
                onClick={() => setVisible(false)}
                className="h-11 rounded-full border border-ink/20 px-6 text-[14px] font-semibold text-ink transition-colors hover:bg-ink/5"
              >
                Close
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
