import { Link } from "react-router";
import { Panel, Reveal } from "../components/glass/primitives";
import { GlassShell, PageHero, PageSection, SpecList } from "../components/glass/shell";
import { useAssessModal } from "../hooks/useAssessModal";

const DAYTIME =
  "Daytime, grid-connected solar. This is not a night fix and not backup power in an outage, unless a battery scope is separately scoped and stated.";

const RESPONSIBILITIES: Array<[string, string, string]> = [
  [
    "Ownership",
    "The factory owns the plant. Netso has contractual and operational control, not ownership control.",
    "The balance-sheet partner owns the plant. Netso does not claim asset ownership.",
  ],
  [
    "Borrowing",
    "The factory borrows; financing and security are lender-confirmed per site. Netso does not guarantee the debt.",
    "Not the factory for the plant. Partner funding arrangements are confirmed per agreement.",
  ],
  [
    "Payment",
    "The factory pays for the plant, then uses its own power. No PPA in this lane.",
    "The factory buys daytime power under a PPA, with no upfront plant cost. Term, tariff, escalation and buyout are site-specific.",
  ],
  [
    "Maintenance",
    "Netso monitoring and O&M, as scoped in the agreement.",
    "The partner maintains the plant; Netso monitoring and O&M as scoped in the agreement.",
  ],
  [
    "Roof and access",
    "Roof rights, safe access and repair responsibilities agreed per site.",
    "Roof rights, safe access and repair responsibilities agreed per site.",
  ],
  [
    "Insurance and changes",
    "Insurance, roof works, damage, default and transfer responsibilities agreed per site.",
    "Insurance, roof works, damage, default, transfer and end-of-term treatment agreed per agreement.",
  ],
  ["Power use", DAYTIME, DAYTIME],
];

export default function HowItWorksPage() {
  const assess = useAssessModal();

  return (
    <GlassShell {...assess}>
      <PageHero
        compact
        eyebrow="The factory project process"
        title="How a factory rooftop solar project works."
        lede="Assess. Agree the commercial lane. Design and build. Operate. Both factory lanes share the delivery spine; who owns, borrows and pays differs."
        actions={
          <Link className="g-btn" to="/request-assessment">
            Start with a roof assessment
          </Link>
        }
      />

      <PageSection
        eyebrow="01 · Site assessment"
        title="Assess."
        lede="The assessment decides the lane — CAPEX vs OPEX — based on roof, daytime load, credit and financing or partner terms. The site does not pre-decide the lane for the visitor."
      >
        <Reveal delay={120}>
          <p className="g-body mt-2 max-w-[65ch]">
            Share roof information, electricity bills and operating hours. Roof condition,
            structural capacity, electrical fit, access and roof rights are assessed before
            the proposal.
          </p>
        </Reveal>
      </PageSection>

      <PageSection
        eyebrow="02 · Commercial lane"
        title="Agree the commercial lane."
        lede="Resolve funding and responsibilities per site before proceeding. The assessment informs the choice; the written terms govern it."
      >
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <Reveal>
            <Panel className="p-7 md:p-10">
              <h3 className="g-display text-2xl">CAPEX: the factory borrows and owns.</h3>
              <p className="mt-5 text-[15px] leading-relaxed text-[#fffaf0]">
                Netso is the development-services subcontract: origination, feasibility, EPC
                tender and management, monitoring and O&amp;M. Netso does NOT fund construction,
                guarantee debt, sign a PPA for this lane, or take asset/merchant risk.
              </p>
              <p className="mt-6 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">
                Financing route, in order, lender-confirmed per site:
              </p>
              <SpecList
                items={[
                  "IDCOL industrial CAPEX.",
                  "The factory's own bank via Bangladesh Bank refinance.",
                  "BIFFL.",
                ]}
              />
              <p className="mt-6 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">
                No lender rate, tenor, ticket or security term is published as an offer. Those
                terms require written confirmation per site.
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">
                Ask the lender to confirm any bank guarantee and security requirements in writing.
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">{DAYTIME}</p>
              <Link className="g-btn mt-8" to="/capex">
                Own it — CAPEX
              </Link>
            </Panel>
          </Reveal>

          <Reveal delay={90}>
            <Panel className="p-7 md:p-10">
              <h3 className="g-display text-2xl">OPEX: partner-funded daytime power.</h3>
              <p className="mt-5 text-[15px] leading-relaxed text-[#fffaf0]">
                A balance-sheet partner builds, owns and maintains the plant. The customer buys
                daytime power under a PPA, with no upfront plant cost. Netso&apos;s role is
                origination, feasibility, EPC management, monitoring and O&amp;M as scoped.
              </p>
              <p className="mt-6 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">
                Term, tariff, escalation and end-of-term buyout are site-specific and confirmed
                per site after assessment. Ownership responsibilities, maintenance, insurance
                and term-end treatment are resolved per agreement.
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">
                Partner-funded. Availability, term, and tariff are confirmed per site after
                assessment.
              </p>
              <p className="mt-4 text-[13px] leading-relaxed text-[rgba(255,250,240,0.62)]">{DAYTIME}</p>
              <Link className="g-btn mt-8" to="/opex">
                Buy the power — OPEX
              </Link>
            </Panel>
          </Reveal>
        </div>
      </PageSection>

      <PageSection
        eyebrow="03 · Delivery"
        title="Design and build."
        lede="For both factory lanes: design, engineering, permissions and installation follow the assessed scope and necessary approvals. Agree EPC tender and management, delivery responsibilities, testing and commissioning in writing. The factory funds the plant under CAPEX; the balance-sheet partner builds and owns it under OPEX."
      />

      <PageSection
        eyebrow="04 · Operations"
        title="Operate."
        lede="For both factory lanes: monitoring and O&M continue as scoped. The agreement sets access, reporting, service responsibilities and maintenance arrangements. Netso O&M is as scoped in both lanes; ownership remains with the factory under CAPEX and the funding partner under OPEX."
      />

      <PageSection eyebrow="Before you sign" title="Responsibilities, split by lane.">
        <Reveal delay={120}>
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[rgba(255,250,240,0.1)]">
            <table className="w-full min-w-[720px] border-collapse text-left text-[13.5px] leading-relaxed">
              <caption className="sr-only">CAPEX and OPEX responsibilities</caption>
              <thead>
                <tr className="border-b border-[rgba(255,250,240,0.14)]">
                  <th scope="col" className="p-4 font-medium text-[#fffaf0]">Responsibility</th>
                  <th scope="col" className="p-4 font-medium text-[#fffaf0]">CAPEX: own it</th>
                  <th scope="col" className="p-4 font-medium text-[#fffaf0]">OPEX: buy the power</th>
                </tr>
              </thead>
              <tbody>
                {RESPONSIBILITIES.map(([responsibility, capex, opex]) => (
                  <tr key={responsibility} className="border-t border-[rgba(255,250,240,0.08)] align-top">
                    <th scope="row" className="p-4 font-medium text-[#fffaf0]">{responsibility}</th>
                    <td className="p-4 text-[rgba(255,250,240,0.62)]">{capex}</td>
                    <td className="p-4 text-[rgba(255,250,240,0.62)]">{opex}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </PageSection>

      <PageSection
        eyebrow="Next step"
        title="Start with the information you have."
        lede="A recent electricity bill and a description of the roof are useful starting points. Detailed engineering follows an initial suitability discussion."
      >
        <Reveal delay={120}>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link className="g-btn" to="/request-assessment">
              Request Roof Assessment
            </Link>
            <Link className="g-btn g-btn--ghost" to="/home-pergola">
              For a home rooftop, use the home pergola route
            </Link>
          </div>
        </Reveal>
      </PageSection>
    </GlassShell>
  );
}
