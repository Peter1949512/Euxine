const careerGuides = [
  {
    title: "Aerospace equity research",
    roles: "Equity research associate · Sector analyst",
    work: "Track public issuers, maintain earnings estimates, and explain how contract wins, delivery changes, and capital spending affect cash flow and valuation.",
    portfolio: "Build a two-company comp sheet from the latest 10-Ks and earnings releases. Add a segment revenue and margin bridge and a one-page thesis with a catalyst and downside case.",
    exercise: "A prime cuts its delivery outlook and maintains annual revenue guidance. Walk through what you would check in backlog, segment mix, customer advances, and working capital before changing your cash flow estimate.",
    resource: { label: "SEC guide to reading a 10-K", url: "https://www.sec.gov/answers/reada10k.htm" },
  },
  {
    title: "Program finance and FP&A",
    roles: "Program financial analyst · FP&A analyst",
    work: "Maintain program forecasts, explain budget and schedule variances, and update the estimate at completion as new supplier and labor costs arrive.",
    portfolio: "Prepare a monthly forecast for a civilian satellite program with milestones, labor hours, supplier commitments, and a reserve. Show how a supplier delay affects cash and the estimate at completion.",
    exercise: "Planned value is $12M, earned value is $10M, and actual cost is $11M. Explain why the program is behind schedule and over budget, then specify what you need from the workstream leads to update the forecast.",
    resource: { label: "NASA earned value management tutorial", url: "https://www.nasa.gov/ocfo/ppc-corner/evm/tutorial/" },
  },
  {
    title: "Contracts and capture",
    roles: "Contracts analyst · Capture analyst · Proposal analyst",
    work: "Translate a solicitation into compliance requirements, support bid pricing, and track changes to scope, funding, and milestones after award.",
    portfolio: "Use a public solicitation for civil space services to build a compliance matrix and bid calendar. Map each requirement to a proposal section, owner, and due date.",
    exercise: "A customer wants fixed pricing while the delivery schedule and acceptance criteria are still uncertain. Explain how you would quantify cost exposure, clarify assumptions, and track approved scope changes.",
    resource: { label: "Federal Acquisition Regulation contract types", url: "https://www.acquisition.gov/far/part-16" },
  },
  {
    title: "Space venture and corporate development",
    roles: "Investment associate · Corporate development analyst",
    work: "Evaluate commercial space businesses and acquisition targets. Test customer demand, capital requirements, launch dependencies, and the path to positive unit economics.",
    portfolio: "Write an investment memo for an Earth observation data company with per-satellite economics, signed customer commitments, cash runway, and the evidence needed before the next financing.",
    exercise: "A launch slips by two quarters. Estimate the effects on revenue recognition, customer retention, and cash burn. Identify what costs can move with the schedule and what information would change your investment decision.",
    resource: { label: "Office of Space Commerce entrepreneur resources", url: "https://space.commerce.gov/links/resources-for-space-entrepreneurs/" },
  },
];

export function CareerGuides() {
  return (
    <section id="interview-prep" className="scroll-mt-4" tabIndex={-1} aria-labelledby="interview-prep-heading">
      <h2 id="interview-prep-heading" className="mb-4 text-xl font-semibold tracking-tight">Interview Prep</h2>
      <div className="grid gap-5 min-[1050px]:grid-cols-2">
        {careerGuides.map(({ title, roles, work, portfolio, exercise, resource }) => (
          <article key={title} className="panel flex flex-col">
            <div className="p-4 sm:p-5">
              <h3 className="text-base font-semibold tracking-tight">{title}</h3>
              <p className="mt-1 text-sm text-accent">{roles}</p>
              <p className="mt-3 text-sm leading-relaxed text-muted">{work}</p>
              <dl className="mt-4 grid gap-4 border-t border-border pt-4 text-sm leading-relaxed">
                <div>
                  <dt className="font-semibold">Portfolio project</dt>
                  <dd className="mt-1 text-muted">{portfolio}</dd>
                </div>
                <div>
                  <dt className="font-semibold">Practice interview</dt>
                  <dd className="mt-1 text-muted">{exercise}</dd>
                </div>
              </dl>
            </div>
            <footer className="mt-auto border-t border-border px-4 py-3 sm:px-5">
              <a className="text-sm text-accent underline decoration-accent/50 underline-offset-4 hover:decoration-accent" href={resource.url}>
                {resource.label}
              </a>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
