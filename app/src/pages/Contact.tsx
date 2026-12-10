import { useState } from "react";
import { Link } from "react-router";
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
} from "lucide-react";
import { Panel, Reveal } from "../components/glass/primitives";
import { GlassShell, PageHero } from "../components/glass/shell";
import { getNetsoWhatsAppUrl, WhatsAppIcon } from "../components/ui/WhatsAppIcon";
import { recordLeadForDispatch } from "../lib/notion";

const FIELD =
  "w-full rounded-xl border border-[rgba(255,250,240,0.14)] bg-[rgba(4,13,9,0.55)] px-4 py-3 font-sans text-[14px] text-[#fffaf0] placeholder:text-[rgba(255,250,240,0.28)] transition-colors focus:border-[rgba(198,161,91,0.7)] focus:outline-none";

const LABEL = "mb-1.5 block font-mono text-[10px] uppercase tracking-[0.14em] text-[rgba(255,250,240,0.55)]";

const ROUTE_OPTIONS = [
  { value: "capex", label: "CAPEX — own the plant" },
  { value: "opex", label: "OPEX — buy the power" },
  { value: "home-pergola", label: "Home pergola" },
  { value: "not-sure", label: "Not sure — help me choose" },
] as const;

export default function ContactPage({
  variant = "contact",
}: {
  variant?: "contact" | "assessment";
}) {
  const isAssessment = variant === "assessment";
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [orgName, setOrgName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [routeInterest, setRouteInterest] = useState("");
  const [showSiteInfo, setShowSiteInfo] = useState(false);
  const [roofArea, setRoofArea] = useState("");
  const [monthlySpend, setMonthlySpend] = useState("");
  const [saveDraft, setSaveDraft] = useState(false);

  const routeLabel =
    ROUTE_OPTIONS.find((o) => o.value === routeInterest)?.label ?? routeInterest;

  const whatsappMessage = [
    "Rooftop assessment enquiry",
    `Name: ${name}`,
    orgName ? `Organisation: ${orgName}` : null,
    email ? `Email: ${email}` : null,
    phone ? `Phone: ${phone}` : null,
    isAssessment && routeInterest ? `Route: ${routeLabel}` : null,
    isAssessment && roofArea ? `Approximate roof area (sq ft): ${roofArea}` : null,
    isAssessment && monthlySpend ? `Monthly electricity bill (BDT): ${monthlySpend}` : null,
    `Message: ${message}`,
  ]
    .filter(Boolean)
    .join("\n");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isAssessment && !email.trim() && !phone.trim()) {
      setSubmitError("Enter an email address or WhatsApp phone number. Only one is needed.");
      return;
    }
    setLoading(true);
    setSubmitError("");

    try {
      if (!(isAssessment && !saveDraft)) {
        const result = await recordLeadForDispatch({
          contactName: name,
          orgName: orgName || "Contact Inquiry",
          email,
          phone,
          facilityType: isAssessment && routeInterest ? routeInterest : "commercial",
          roofArea: isAssessment ? roofArea : "",
          monthlySpend: isAssessment ? monthlySpend : "",
          notes: message,
        });
        if (!result.success) throw new Error(result.message);
      }
      setSubmitted(true);
    } catch (err) {
      console.error("Submission failed", err);
      setSubmitted(false);
      setSubmitError("Could not save the draft on this device. Please use the WhatsApp link to contact Netso directly.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <GlassShell onAssess={() => setModalOpen(true)} modalOpen={modalOpen} closeModal={() => setModalOpen(false)}>
      <PageHero
        compact
        eyebrow={isAssessment ? "Rooftop assessment" : "Origination & operations desk"}
        title={
          isAssessment ? (
            <>
              Request Your <em>Roof Assessment.</em>
            </>
          ) : (
            <>
              A direct line to the <em>people who build it.</em>
            </>
          )
        }
        lede={
          isAssessment ? (
            <>
              Tell us about your roof. Review your request, then send it to Netso through
              WhatsApp or email.
            </>
          ) : (
            <>
              Commercial structuring, utility interconnection and field engineering — one desk,
              with project-specific follow-up after your enquiry is received.
            </>
          )
        }
        actions={
          isAssessment ? (
            <a href="#dispatch" className="g-btn">
              Prepare your assessment request
            </a>
          ) : (
            <>
              <a href="#dispatch" className="g-btn">
                Request a briefing
              </a>
              <a
                href={getNetsoWhatsAppUrl(
                  "Hello Tazwar, reaching out from the Netso contact page to discuss our industrial rooftop solar requirements.",
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="g-btn g-btn--ghost"
              >
                <WhatsAppIcon className="h-4 w-4 shrink-0" />
                WhatsApp the desk
              </a>
            </>
          )
        }
        meta={
          <>
            <span className="g-chip">
              <span className="g-dot" aria-hidden="true" />
              Project-specific follow-up
            </span>
            <span className="g-chip">Mutual NDA on request</span>
          </>
        }
      />

      <section className="g-section--tight g-section">
        <div className="g-wrap grid gap-6 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          {/* Coordinates */}
          <div className="space-y-4">
            <Reveal>
              <Panel className="p-7">
                <h2 className="g-display text-[22px]">
                  {isAssessment ? "Contact Netso directly" : "Contact Netso Energy"}
                </h2>
                <p className="g-label mt-2 !text-[9px] text-[rgba(255,250,240,0.45)]">
                  Transo Ltd trading as Netso Energy
                </p>

                <div className="mt-7 space-y-5">
                  <Row icon={<MapPin className="h-4 w-4" />} label="Service area">
                    Bangladesh — site visits by arrangement
                  </Row>

                  <Row icon={<Phone className="h-4 w-4" />} label="Origination desk">
                    <a href="tel:+8801791222777" className="transition-colors hover:text-[var(--g-gold-hi)]">
                      +880 1791-222777 · Tazwar Mahtab
                    </a>
                  </Row>

                  <Row icon={<Mail className="h-4 w-4" />} label="Written enquiries">
                    <a
                      href="mailto:tazwar@netsoenergy.com"
                      className="block transition-colors hover:text-[var(--g-gold-hi)]"
                    >
                      tazwar@netsoenergy.com
                    </a>
                    <a
                      href="mailto:origination@netsoenergy.com"
                      className="mt-0.5 block text-[rgba(255,250,240,0.5)] transition-colors hover:text-[var(--g-gold-hi)]"
                    >
                      origination@netsoenergy.com
                    </a>
                  </Row>

                  <Row icon={<Clock className="h-4 w-4" />} label="Response">
                    Response timing and assessment scope are confirmed after contact.
                  </Row>
                </div>

                <a
                  href={getNetsoWhatsAppUrl(
                    "Hello Tazwar, reaching out from the Netso contact page to discuss our industrial rooftop solar requirements.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-7 flex w-full items-center justify-center gap-2.5 rounded-full border border-emerald-500/35 bg-emerald-500/10 py-3 font-mono text-[10.5px] uppercase tracking-[0.14em] text-emerald-300 transition-colors hover:bg-emerald-500/20"
                >
                  <WhatsAppIcon className="h-4 w-4 shrink-0" />
                  Open WhatsApp chat
                </a>
              </Panel>
            </Reveal>

            <Reveal delay={90}>
              <Panel className="p-5" variant="quiet">
                <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.14em] text-emerald-300/90">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Confidentiality
                </p>
                <p className="mt-2 text-[11.5px] leading-relaxed text-[rgba(255,250,240,0.45)]">
                  Bills, structural calculations and consumption logs you send are handled under
                  a mutual non-disclosure covenant.
                </p>
              </Panel>
            </Reveal>
          </div>

          {/* Dispatch form */}
          <Reveal delay={60}>
            <Panel className="p-6 md:p-9" variant="gold" id="dispatch">
              {submitted ? (
                <div className="py-10 text-center">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
                  <h3 className="g-display mt-4 text-[24px]">
                    {isAssessment ? "Review your enquiry" : "Request recorded"}
                  </h3>
                  <p className="g-body mx-auto mt-3 max-w-[42ch]">
                    {isAssessment
                      ? "Review your details, then send them through WhatsApp or email using the prepared message below. Nothing has been sent yet."
                      : "Your details have been saved on this device only. They have not been sent to Netso. Open WhatsApp below and send the prepared message to complete your enquiry."}
                  </p>
                  {isAssessment && (
                    <dl className="mx-auto mt-6 max-w-[46ch] space-y-2 text-left text-[13px] leading-relaxed">
                      {routeInterest && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Route</dt><dd>{routeLabel}</dd></div>
                      )}
                      <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Name</dt><dd>{name}</dd></div>
                      {orgName && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Organisation</dt><dd>{orgName}</dd></div>
                      )}
                      {email && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Email</dt><dd>{email}</dd></div>
                      )}
                      {phone && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">WhatsApp Phone</dt><dd>{phone}</dd></div>
                      )}
                      {roofArea && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Roof area</dt><dd>{roofArea} sq ft</dd></div>
                      )}
                      {monthlySpend && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Monthly bill</dt><dd>৳{monthlySpend}</dd></div>
                      )}
                      {message && (
                        <div className="flex gap-3"><dt className="w-36 shrink-0 text-[rgba(255,250,240,0.45)]">Message</dt><dd className="whitespace-pre-line">{message}</dd></div>
                      )}
                    </dl>
                  )}
                  <a
                    href={getNetsoWhatsAppUrl(whatsappMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="g-btn mt-7"
                  >Send enquiry via WhatsApp</a>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="g-btn g-btn--ghost mt-7"
                  >
                    Submit another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <h2 className="g-display text-[24px]">
                      {isAssessment ? "Prepare your assessment request" : "Request an executive briefing"}
                    </h2>
                    <p className="g-label mt-2 !text-[9px] text-[var(--g-gold)]">
                      {isAssessment
                        ? "Review your details, then send through WhatsApp or email"
                        : "Confidential preliminary rooftop feasibility"}
                    </p>
                  </div>

                  {isAssessment && (
                    <div className="pt-2">
                      <label className={LABEL} htmlFor="contact-lane">
                        Which rooftop solar option interests you?
                      </label>
                      <select
                        id="contact-lane"
                        value={routeInterest}
                        onChange={(e) => setRouteInterest(e.target.value)}
                        className={FIELD}
                      >
                        <option value="">Choose a route</option>
                        {ROUTE_OPTIONS.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}

                  <div className="grid gap-5 pt-2 sm:grid-cols-2">
                    <div>
                      <label className={LABEL} htmlFor="contact-name">
                        {isAssessment ? "Name *" : "Contact name *"}
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={isAssessment ? "Your name" : "e.g. Asif Rahman, Director"}
                        className={FIELD}
                      />
                    </div>

                    <div>
                      <label className={LABEL} htmlFor="contact-org">
                        {isAssessment ? "Company / organisation (optional)" : "Company / mill *"}
                      </label>
                      <input
                        id="contact-org"
                        type="text"
                        required={!isAssessment}
                        value={orgName}
                        onChange={(e) => setOrgName(e.target.value)}
                        placeholder={
                          isAssessment
                            ? "Your company or organisation"
                            : "e.g. Paramount Textiles Ltd."
                        }
                        className={FIELD}
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className={LABEL} htmlFor="contact-email">
                        {isAssessment ? "Email" : "Corporate email *"}
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required={!isAssessment}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="director@company.com"
                        className={FIELD}
                      />
                    </div>

                    <div>
                      <label className={LABEL} htmlFor="contact-phone">
                        {isAssessment ? "WhatsApp Phone" : "WhatsApp number *"}
                      </label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required={!isAssessment}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+880 1712 345678"
                        className={FIELD}
                      />
                    </div>
                  </div>

                  {isAssessment && (
                    <p className="text-[11px] leading-relaxed text-[rgba(255,250,240,0.4)]">
                      Enter an email address or WhatsApp phone number. Only one is needed.
                    </p>
                  )}

                  {isAssessment && (
                    <div>
                      <button
                        type="button"
                        aria-expanded={showSiteInfo}
                        onClick={() => setShowSiteInfo((v) => !v)}
                        className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--g-gold)] transition-colors hover:text-[var(--g-gold-hi)]"
                      >
                        Add site information (optional)
                      </button>
                      {showSiteInfo && (
                        <>
                          <div className="mt-4 grid gap-5 sm:grid-cols-2">
                            <div>
                              <label className={LABEL} htmlFor="assessment-roof">
                                Approximate roof area (sq ft, optional)
                              </label>
                              <input
                                id="assessment-roof"
                                type="number"
                                min={1}
                                max={100000000}
                                step={1}
                                value={roofArea}
                                onChange={(e) => setRoofArea(e.target.value)}
                                className={FIELD}
                              />
                            </div>
                            <div>
                              <label className={LABEL} htmlFor="assessment-spend">
                                Monthly electricity bill (BDT, optional)
                              </label>
                              <input
                                id="assessment-spend"
                                type="number"
                                min={1}
                                max={1000000000}
                                step="any"
                                value={monthlySpend}
                                onChange={(e) => setMonthlySpend(e.target.value)}
                                className={FIELD}
                              />
                            </div>
                          </div>
                          <p className="mt-3 text-[11px] leading-relaxed text-[rgba(255,250,240,0.4)]">
                            Estimates are welcome. Include your facility type and location below; no
                            documents are needed for this initial request.
                          </p>
                        </>
                      )}
                    </div>
                  )}

                  <div>
                    <label className={LABEL} htmlFor="contact-message">
                      {isAssessment ? "Your message and assessment goals" : "Facility details / monthly energy spend"}
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={
                        isAssessment
                          ? "Describe your roof, location, daytime electricity use and whether you want CAPEX, partner-funded OPEX or a home pergola."
                          : "e.g. 35,000 sq ft RCC rooftop in Gazipur, monthly bill approximately ৳12 Lakh, interested in a zero-CAPEX agreement."
                      }
                      className={`${FIELD} resize-none`}
                    />
                  </div>

                  {isAssessment && (
                    <label className="flex items-start gap-3 text-[12px] leading-relaxed text-[rgba(255,250,240,0.55)]">
                      <input
                        type="checkbox"
                        checked={saveDraft}
                        onChange={(e) => setSaveDraft(e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-[#c9a45c]"
                      />
                      <span>
                        Save a draft on this device (optional). Leave unchecked on a shared
                        device. You can review and send without saving. Read our{" "}
                        <Link to="/legal/privacy-policy" className="underline decoration-[rgba(255,250,240,0.35)] underline-offset-2 transition-colors hover:text-[var(--g-gold-hi)]">
                          privacy policy
                        </Link>
                        .
                      </span>
                    </label>
                  )}

                  {submitError && <p role="alert" className="text-sm text-red-300">{submitError}</p>}
                  <button
                    type="submit"
                    disabled={loading}
                    className="g-btn w-full disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {loading
                      ? "Sending…"
                      : isAssessment
                        ? "Review enquiry & contact options"
                        : "Dispatch feasibility request"}
                  </button>

                  <p className="text-center text-[10.5px] leading-relaxed text-[rgba(255,250,240,0.3)]">
                    {isAssessment
                      ? "This form does not send information to Netso. Device saving is optional. Unsaved entries are lost when you leave or reload."
                      : "This form saves a local draft only. To contact Netso, complete the WhatsApp handoff on the next screen."}
                  </p>
                </form>
              )}
            </Panel>
          </Reveal>
        </div>
      </section>
    </GlassShell>
  );
}

function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="mt-0.5 flex h-8 w-8 flex-none items-center justify-center rounded-full border border-[rgba(198,161,91,0.24)] bg-[rgba(198,161,91,0.08)] text-[var(--g-gold)]">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[rgba(255,250,240,0.4)]">
          {label}
        </p>
        <div className="mt-1 text-[13px] leading-relaxed text-[rgba(255,250,240,0.72)]">{children}</div>
      </div>
    </div>
  );
}
