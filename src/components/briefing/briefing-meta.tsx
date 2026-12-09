import type { BriefingNote } from "@/lib/domain";
import { calendarDate } from "@/lib/format";

export function BriefingMeta({ note }: { note: BriefingNote }) {
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
      <span className="font-medium text-accent">{note.category}</span>
      <time dateTime={note.date}>{calendarDate(note.date)}</time>
      {note.sample && <span className="font-medium text-warning">Sample</span>}
    </div>
  );
}
