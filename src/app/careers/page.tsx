import { ArrowDownRight, ArrowUpRight, BriefcaseBusiness, Building2, MessageSquareText } from "lucide-react";
import { CareerGuides } from "@/components/careers/career-guides";
import { EmployerDirectory } from "@/components/careers/employer-directory";
import { employers, employerSectors } from "@/components/careers/employers";
import styles from "./careers.module.css";

export const metadata = {
  title: "Careers",
  description: "Explore aerospace, defense, and space employers, official job boards, and role-specific interview practice.",
};

const paths = [
  { title: "Find Jobs", target: "find-jobs", description: "Go to official job boards", icon: BriefcaseBusiness },
  { title: "Explore Employers", target: "explore-employers", description: "Browse organizations by sector", icon: Building2 },
  { title: "Interview Prep", target: "interview-prep", description: "Practice role-specific cases", icon: MessageSquareText },
];

export default function CareersPage() {
  return (
    <div className="grid min-w-0 gap-8 sm:gap-10">
      <header className={`panel ${styles.hero}`}>
        <div className={styles.orbit} aria-hidden="true"><div className={styles.planet} /></div>
        <div className={styles.intro}>
          <h1>Careers</h1>
          <p>Find your next role in aerospace, defense, or commercial space.</p>
        </div>
        <nav aria-label="Careers sections" className={styles.paths}>
          {paths.map(({ title, target, description, icon: Icon }) => (
            <a
              className={styles.path}
              href={`#${target}`}
              key={target}
              aria-labelledby={`${target}-link-title`}
              aria-describedby={`${target}-link-description`}
            >
              <Icon aria-hidden="true" className={styles.pathIcon} />
              <span>
                <strong id={`${target}-link-title`}>{title}</strong>
                <small id={`${target}-link-description`}>{description}</small>
              </span>
              <ArrowDownRight aria-hidden="true" className={styles.pathArrow} />
            </a>
          ))}
        </nav>
      </header>
      <section id="find-jobs" className="scroll-mt-4" tabIndex={-1} aria-labelledby="find-jobs-heading">
        <h2 id="find-jobs-heading" className="text-xl font-semibold tracking-tight">Find Jobs</h2>
        <p className="mt-1 mb-4 text-sm text-muted">Check current openings and application requirements on each employer’s career site.</p>
        <div className="grid items-start gap-3 md:grid-cols-3">
          {employerSectors.map((sector) => (
            <div key={sector} className="panel">
              <h3 className="border-b border-border bg-sidebar/60 px-4 py-3 text-sm font-semibold">{sector}</h3>
              <ul role="list" className="divide-y divide-border">
                {employers.filter((employer) => employer.sector === sector).map(({ name, careers }) => (
                  <li key={name}>
                    <a className={styles.boardLink} href={careers}>
                      {name} <ArrowUpRight aria-hidden="true" className="size-4 shrink-0" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
      <EmployerDirectory />
      <CareerGuides />
    </div>
  );
}
