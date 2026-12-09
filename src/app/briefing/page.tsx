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
      <nav aria-label="Briefing category" className="mb-6 flex flex-wrap gap-2">
        {filters.map(({ label, value }) => (
          <Link
            key={label}
            href={value ? { pathname: "/briefing", query: { category: value } } : "/briefing"}
            aria-current={value === selected.value ? "page" : undefined}
            className="rounded-md border border-border px-3 py-2 text-sm font-semibold text-muted transition-colors hover:border-accent hover:text-foreground aria-[current=page]:border-accent/40 aria-[current=page]:bg-accent/10 aria-[current=page]:text-accent"
          >
            {label}
          </Link>
        ))}
      </nav>
      {visible.length > 0 ? (
        <div className="grid gap-4 md:grid-cols-2">
          {visible.map((note, index) => (
            <article
              key={note.slug}
              className={`panel relative p-5 transition-colors hover:border-accent/40 sm:p-6 ${index === 0 && !selected.value ? "bg-linear-to-br from-accent/10 to-surface md:col-span-2" : ""}`}
            >
              <BriefingMeta note={note} />
              <h2 className="mt-2 text-xl leading-snug font-semibold tracking-tight">
                <Link href={`/briefing/${note.slug}`} className="hover:text-accent before:absolute before:inset-0">
                  {note.title}
                </Link>
              </h2>
              <p className="mt-2 max-w-3xl leading-relaxed text-muted">{note.summary}</p>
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
