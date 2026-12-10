import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Markdown from "react-markdown";
import { BriefingMeta } from "@/components/briefing/briefing-meta";
import { PageHeading } from "@/components/portal/page-heading";
import { getBriefing, httpsUrl } from "@/lib/server/briefings";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const note = await getBriefing(slug);
  return { title: note?.title ?? "Briefing", description: note?.summary };
}

export default async function BriefingArticle({ params }: PageProps) {
  const { slug } = await params;
  const note = await getBriefing(slug);
  if (!note) notFound();

  return (
    <article className="max-w-5xl wrap-anywhere">
      <Link href="/briefing" className="mb-5 inline-flex min-h-8 items-center gap-2 text-sm font-semibold text-accent underline-offset-3 hover:underline">
        <ArrowLeft aria-hidden="true" className="size-4" />
        All briefings
      </Link>
      <div className="mb-3"><BriefingMeta note={note} /></div>
      <PageHeading title={note.title} description={note.summary} />
      <div className="panel p-5 leading-relaxed sm:p-8">
        <div className="max-w-[70ch] space-y-4 [&_a]:text-accent [&_a]:underline [&_a]:underline-offset-3 [&_h2]:mt-7 [&_h2]:text-lg [&_h2]:font-semibold [&_h2:first-child]:mt-0 [&_h3]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_ul]:list-disc">
          <Markdown
            skipHtml
            disallowedElements={["img"]}
            unwrapDisallowed
            urlTransform={httpsUrl}
            components={{ h1: "h2", a: ({ href, children }) => href ? <a href={href}>{children}</a> : <>{children}</> }}
          >
            {note.body}
          </Markdown>
        </div>
        {note.sources.length > 0 && (
          <section aria-labelledby="briefing-sources" className="mt-8 max-w-[70ch] border-t border-border pt-5">
            <h2 className="mb-2 text-sm font-semibold text-muted" id="briefing-sources">Sources</h2>
            <ul className="space-y-2 text-sm">
              {note.sources.map((source) => (
                <li key={source.url}><a className="text-accent underline decoration-accent/45 underline-offset-3 hover:decoration-accent" href={source.url}>{source.name}</a></li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </article>
  );
}
