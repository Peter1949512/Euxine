import { ArrowDown } from "lucide-react";
import { connection } from "next/server";
import { Suspense } from "react";
import { CareerGuides } from "@/components/careers/career-guides";
import { EmployerDirectory } from "@/components/careers/employer-directory";
import { copyJobSearch } from "@/components/careers/job-presentation";
import { JobsBoard } from "@/components/careers/jobs-board";
import styles from "./careers.module.css";
import { searchEngineeringJobs } from "./job-search";

export const metadata = {
  title: "Engineering Careers",
  description: "Find aerospace engineering jobs, explore employers, and practice for technical interviews.",
};

type CareersProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default function CareersPage({ searchParams }: CareersProps) {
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
          <Openings searchParams={searchParams} />
        </Suspense>
      </section>
      <EmployerDirectory />
      <CareerGuides />
    </div>
  );
}

async function Openings({ searchParams }: CareersProps) {
  await connection();
  const input = await searchParams;
  const search = copyJobSearch({
    get(key) {
      const value = input[key];
      return (Array.isArray(value) ? value[0] : value) ?? null;
    },
  });
  const result = await searchEngineeringJobs(search);
  return <JobsBoard initialSearch={search.toString()} initialResult={result} />;
}
