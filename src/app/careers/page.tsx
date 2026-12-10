import { ArrowDown } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { CareerGuides } from "@/components/careers/career-guides";
import { EmployerDirectory } from "@/components/careers/employer-directory";
import { JobsBoard } from "@/components/careers/jobs-board";
import { getEngineeringJobs } from "@/lib/server/jobs";
import styles from "./careers.module.css";

export const metadata = {
  title: "Engineering Careers",
  description: "Find aerospace engineering jobs, explore employers, and practice for technical interviews.",
};

export default function CareersPage() {
  return (
    <div className={styles.careers}>
      <header className={styles.hero}>
        <div className={styles.heroContent}>
          <h1>Careers in<br />aerospace engineering</h1>
          <p>Find technical roles, explore employers, and prepare for engineering interviews.</p>
          <nav className={styles.paths} aria-label="Careers sections">
            <a href="#find-jobs">Find jobs <ArrowDown aria-hidden="true" size={14} /></a>
            <a href="#explore-employers">Explore employers <ArrowDown aria-hidden="true" size={14} /></a>
            <a href="#interview-prep">Interview prep <ArrowDown aria-hidden="true" size={14} /></a>
          </nav>
        </div>
      </header>
      <section id="find-jobs" tabIndex={-1} className={styles.section} aria-labelledby="find-jobs-heading">
        <h2 id="find-jobs-heading">Engineering openings</h2>
        <p className={styles.sectionIntro}>Browse job details here and apply directly with the employer.</p>
        <Suspense fallback={<p className={styles.boardMessage} role="status">Checking employer job boards…</p>}>
          <Openings />
        </Suspense>
      </section>
      <EmployerDirectory />
      <CareerGuides />
    </div>
  );
}

async function Openings() {
  await connection();
  const { jobs, sources } = await getEngineeringJobs();
  const listings = jobs.map(({ id, title, employer, location, seniority, discipline, postedAt, deadline }) => ({
    id, title, employer, location, seniority, discipline, postedAt, deadline,
  }));
  return <JobsBoard listings={listings} sources={sources} />;
}
