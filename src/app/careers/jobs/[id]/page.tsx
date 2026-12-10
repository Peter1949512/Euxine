import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { jobDate, jobDeadline, jobSearchKeys } from "@/components/careers/job-presentation";
import { getEngineeringJob } from "@/lib/server/jobs";
import styles from "../../careers.module.css";

export const metadata = { title: "Engineering Job" };

type JobPageProps = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function JobPage({ params, searchParams }: JobPageProps) {
  await connection();
  const { id } = await params;
  const job = await getEngineeringJob(id);
  if (!job) notFound();
  const currentSearch = await searchParams;
  const savedSearch = new URLSearchParams();
  for (const key of jobSearchKeys) {
    const selected = currentSearch[key];
    if (typeof selected === "string" && selected) savedSearch.set(key, selected);
  }
  const backHref = savedSearch.size ? `/careers?${savedSearch}#find-jobs` : "/careers#find-jobs";

  return (
    <article className={styles.detail}>
      <Link href={backHref} className={styles.backLink}>
        <ArrowLeft aria-hidden="true" size={15} /> Engineering openings
      </Link>
      <header className={styles.detailHeading}>
        <p>{job.employer}{job.location && ` · ${job.location}`}</p>
        <h1>{job.title}</h1>
        <a href={job.applyUrl} className={styles.apply}>
          Apply on employer site <ArrowUpRight aria-hidden="true" size={16} />
        </a>
      </header>
      <dl className={styles.detailFacts}>
        <div><dt>Discipline</dt><dd>{job.discipline}</dd></div>
        <div><dt>Seniority</dt><dd>{job.seniority}</dd></div>
        <div>
          <dt>Posted</dt>
          <dd>{job.postedAt ? <time dateTime={job.postedAt}>{jobDate(job.postedAt)}</time> : "Date not listed"}</dd>
        </div>
        <div>
          <dt>Closes</dt>
          <dd>{job.deadline
            ? <time dateTime={job.deadline}>{jobDeadline(job.deadline)}</time>
            : job.deadlinePending ? "Check employer site for deadline" : jobDeadline(null)}</dd>
        </div>
      </dl>
      <section className={styles.jobDescription} aria-labelledby="role-heading">
        <h2 id="role-heading">About the role</h2>
        <p className={styles.descriptionSource}>
          {job.sourceStatus === "stale" ? "Cached listing from " : "Listed on "}
          {job.employer}’s job board
          {job.checkedAt && <> · Checked <time dateTime={job.checkedAt}>{jobDate(job.checkedAt)}</time></>}
        </p>
        {job.description
          ? job.description.split(/\n{2,}/).map((paragraph, index) => <p key={index}>{paragraph}</p>)
          : <p>The employer feed did not provide a description. The application page has the current requirements and instructions.</p>}
      </section>
    </article>
  );
}
