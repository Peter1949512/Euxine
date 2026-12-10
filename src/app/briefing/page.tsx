import { BookOpenText } from "lucide-react";
import Link from "next/link";
import { BriefingMeta } from "@/components/briefing/briefing-meta";
import { PageHeading } from "@/components/portal/page-heading";
import type { BriefingCategory } from "@/lib/domain";
import { getBriefings } from "@/lib/server/briefings";

export const metadata = { title: "Daily Briefing" };
export const dynamic = "force-dynamic";

const filters: { label: "All" | BriefingCategory; value: string }[] = [
  { label: "All", value: "" },
  { label: "Daily note", value: "daily" },
  { label: "Earnings", value: "earnings" },
  { label: "M&A and funding", value: "deals" },
];

export default async function BriefingPage({ searchParams }: {
  searchParams: Promise<{ category?: string | string[] }>;
}) {
  const [{ category }, notes] = await Promise.all([searchParams, getBriefings()]);
  const selected = filters.find((filter) => filter.value === category) ?? filters[0];
  const visible = selected.value ? notes.filter((note) => note.category === selected.label) : notes;

  return (
    <>
      <PageHeading title="Daily Briefing" description="Market notes, earnings takeaways, and deal coverage." />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-x-5 gap-y-2">
        <nav aria-label="Briefing category" className="segment">
          {filters.map(({ label, value }) => (
            <Link
              key={label}
              href={value ? { pathname: "/briefing", query: { category: value } } : "/briefing"}
              aria-current={value === selected.value ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-muted tabular-nums" role="status">{visible.length} {visible.length === 1 ? "article" : "articles"}</p>
      </div>
      {visible.length > 0 ? (
        <div className="grid gap-4 min-[1000px]:grid-cols-2">
          {visible.map((note, index) => (
            <article
              key={note.slug}
              className={`panel p-4 transition-colors focus-within:border-accent/40 hover:border-accent/40 sm:p-5 ${index === 0 && !selected.value ? "bg-linear-to-br from-accent/10 to-surface min-[1000px]:col-span-2" : ""}`}
            >
              <BriefingMeta note={note} />
              <h2 className="mt-2 wrap-anywhere text-xl leading-snug font-semibold tracking-tight">
                <Link href={`/briefing/${note.slug}`} className="underline decoration-border underline-offset-4 hover:text-accent hover:decoration-accent">
                  {note.title}
                </Link>
              </h2>
              <p className="mt-2 max-w-[70ch] wrap-anywhere text-sm leading-relaxed text-muted">{note.summary}</p>
            </article>
          ))}
        </div>
      ) : (
        <section className="panel flex items-center gap-4 p-5 text-muted">
          <BookOpenText aria-hidden="true" className="size-6 shrink-0 text-accent" />
          <p>{selected.value ? "No articles in this category yet." : "No briefings have been published yet."}</p>
        </section>
      )}
    </>
  );
}
