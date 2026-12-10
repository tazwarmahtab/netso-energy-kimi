import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import Glass from "./pages/Glass";

/**
 * Route table.
 *
 * The homepage is imported eagerly — it is the one route that has to paint on
 * the first frame. Everything else is a dynamic import, which keeps Three.js
 * previously used by the archived classic page), the calculator, and long
 * copy pages out of the initial chunk.
 */
const Product = lazy(() => import("./pages/Product"));
const SolutionsPage = lazy(() => import("./pages/Solutions"));
const CalculatorPage = lazy(() => import("./pages/Calculator"));
const Partners = lazy(() => import("./pages/Partners"));
const About = lazy(() => import("./pages/About"));
const Brand = lazy(() => import("./pages/Brand"));
const InsightsPage = lazy(() => import("./pages/Insights"));
const CareersPage = lazy(() => import("./pages/Careers"));
const ContactPage = lazy(() => import("./pages/Contact"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorks"));
const FloatingWhatsApp = lazy(() =>
  import("./components/FloatingWhatsApp").then((m) => ({ default: m.FloatingWhatsApp })),
);
const Licenses = lazy(() => import("./pages/Licenses"));
const Legal = lazy(() => import("./pages/Legal"));
const NotFound = lazy(() => import("./pages/NotFound"));

/** How long to keep looking for a `#anchor` target before giving up. A lazy
 *  route has to download its chunk before the target can exist, so the old
 *  30-frame window (~500ms) was too tight on a slow connection. */
const ANCHOR_RETRY_MS = 4000;

/** Per-route document titles. Values mirror the live Sites titles captured
 *  2026-12-10; candidate-only routes follow the same pattern. */
const ROUTE_TITLES: Record<string, string> = {
  "/": "Your roof. A new energy asset. | Netso Energy",
  "/glass": "Your roof. A new energy asset. | Netso Energy",
  "/classic": "Your roof. A new energy asset. | Netso Energy",
  "/product": "Product | Netso Energy",
  "/solutions": "CAPEX, OPEX and home pergola solutions | Netso Energy",
  "/capex": "Own it — CAPEX | Netso Energy",
  "/opex": "Buy the power — OPEX | Netso Energy",
  "/homes": "Home rooftop — pergola | Netso Energy",
  "/home-pergola": "Home rooftop — pergola | Netso Energy",
  "/how-it-works": "How a Netso solar project works | Netso Energy",
  "/request-assessment": "Request a roof assessment | Netso Energy",
  "/calculator": "Illustrative solar calculator | Netso Energy",
  "/partners": "Partner with Netso Energy | Netso Energy",
  "/about": "About Netso Energy | Netso Energy",
  "/brand": "Brand | Netso Energy",
  "/insights": "Solar insights | Netso Energy",
  "/careers": "Careers at Netso Energy | Netso Energy",
  "/contact": "Contact Netso Energy | Netso Energy",
  "/support": "Contact Netso Energy | Netso Energy",
  "/licenses": "Project due diligence | Netso Energy",
  "/legal/privacy-policy": "Privacy notice | Netso Energy",
  "/legal/terms-of-service": "Website terms | Netso Energy",
  "*": "Page not found | Netso Energy",
};

function ScrollManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    document.title = ROUTE_TITLES[normalized] ?? ROUTE_TITLES["*"];

    if (hash) {
      let raf = 0;
      let cancelled = false;
      const started = performance.now();

      // A malformed hash (e.g. "#100%") is not a valid selector. Treat it as
      // "no anchor" rather than throwing inside the animation frame.
      const selector = (() => {
        try {
          document.querySelector(hash);
          return hash;
        } catch {
          return null;
        }
      })();

      const seek = () => {
        if (cancelled) return;
        const el = selector ? document.querySelector(selector) : null;
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
          return;
        }
        if (performance.now() - started < ANCHOR_RETRY_MS) {
          raf = requestAnimationFrame(seek);
          return;
        }
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      };

      raf = requestAnimationFrame(seek);
      return () => {
        cancelled = true;
        cancelAnimationFrame(raf);
      };
    }
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [pathname, hash]);

  return null;
}

/** Visible, accessible route loading state instead of a blank first screen. */
function RouteFallback() {
  return (
    <div className="g-root g-canvas flex min-h-[100svh] items-center justify-center px-6" role="status" aria-live="polite" aria-busy="true">
      <div className="text-center">
        <p className="font-mono text-xs uppercase tracking-[0.3em] text-[var(--g-gold)]">NETSO ENERGY</p>
        <p className="mt-5 text-sm text-[#fffaf0]">Loading your page…</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <ScrollManager />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Glass is canonical. Legacy classic remains in Git history only.
              Old classic bookmarks redirect to the homepage. */}
          <Route path="/" element={<Glass />} />
          <Route path="/glass" element={<Glass />} />
          <Route path="/classic" element={<Navigate to="/" replace />} />
          <Route path="/product" element={<Product />} />
          <Route path="/solutions" element={<SolutionsPage />} />
          <Route path="/capex" element={<SolutionsPage route="capex" />} />
          <Route path="/opex" element={<SolutionsPage route="opex" />} />
          <Route path="/homes" element={<SolutionsPage route="homes" />} />
          <Route path="/home-pergola" element={<SolutionsPage route="homes" />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/request-assessment" element={<ContactPage variant="assessment" />} />
          <Route path="/calculator" element={<CalculatorPage />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/about" element={<About />} />
          <Route path="/brand" element={<Brand />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/careers" element={<CareersPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/support" element={<ContactPage />} />
          <Route path="/licenses" element={<Licenses />} />
          <Route path="/legal/privacy-policy" element={<Legal kind="privacy" />} />
          <Route path="/legal/terms-of-service" element={<Legal kind="terms" />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      <Suspense fallback={null}>
        <FloatingWhatsApp />
      </Suspense>
    </>
  );
}
