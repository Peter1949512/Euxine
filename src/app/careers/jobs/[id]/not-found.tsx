import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import styles from "../../careers.module.css";

export default function JobNotFound() {
  return (
    <section className={styles.detail}>
      <Link href="/careers#find-jobs" className={styles.backLink}>
        <ArrowLeft aria-hidden="true" size={15} /> Engineering openings
      </Link>
      <div className={styles.detailHeading}>
        <h1>Opening unavailable</h1>
        <p>This posting may have closed or its employer feed may be temporarily unavailable.</p>
      </div>
    </section>
  );
}
