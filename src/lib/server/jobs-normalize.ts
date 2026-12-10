import type { EngineeringDiscipline, JobSeniority } from "@/lib/jobs";

const nonEngineeringRole = /\b(account executive|business development|business operations|financial analyst|finance|accounting|accountant|recruiter|recruiting|talent acquisition|sales|marketing|payroll|human resources|legal counsel|procurement|corporate strategy|export compliance|security officer|general application|talent community|expression of interest|future mission assignments)\b/i;
const engineeringRole = /\b(engineers?|engineering|designers?|technicians?|mechanics?|machinists?|integration and test|aerodynamicists?|metrologists?|avionics|propulsion|airworthiness|autonomy|(?:systems|thermal|stress|structural|loads|trajectory|flight dynamics|aerodynamics|safety) analyst|software developer|quality inspector|toolmakers?)\b/i;

const disciplineTerms: readonly [EngineeringDiscipline, RegExp][] = [
  ["Test & validation", /\b(test(?:ing)?|validation|verification|qualification)\b/i],
  ["Manufacturing & quality", /\b(manufactur\w*|industriali[sz]ation|quality|tooling|metrology|weld\w*|machin\w*|assembly|production|fabricat\w*)\b/i],
  ["Thermal", /\b(thermal|heat transfer|cryogenics|thermodynamics|refrigeration)\b/i],
  ["Propulsion", /\b(propulsion|thruster\w*|turbomachinery|rocket engine|turbofan|combustion|injector|fluid systems)\b/i],
  ["Guidance, navigation & control", /\b(gnc|g\s*(?:&|,|and)\s*n\s*(?:&|,|and)\s*c|guidance|navigation|flight controls?|autonomy|flight dynamics|trajectory|attitude control)\b/i],
  ["Aerodynamics & CFD", /\b(aero(?:dynamic\w*|elastic\w*|acoustic\w*)|cfd|computational fluid dynamics|wind tunnel|aerothermal)\b/i],
  ["Structures & FEA", /\b(structur\w*|fea|finite element|stress|loads|fatigue|vibration|composites|materials|fracture)\b/i],
  ["Avionics", /\b(avionics|electrical|electronics|embedded|fpga|harness|radio frequency|rf|firmware|pcb|digital hardware)\b/i],
  ["CAD & mechanical design", /\b(cad|cad\/cam|drafting|mechanical|mechanisms|solidworks|catia|product design)\b/i],
  ["Software & simulation", /\b(software|simulation|developer|modeling|modelling|devops|data engineering)\b/i],
  ["Systems engineering", /\b(systems? engineering|systems? engineers?|systems? architecture|requirements|mission assurance|mission operations|integration|mbse|reliability|airworthiness)\b/i],
];

export function disciplineFor(title: string, context = ""): EngineeringDiscipline | null {
  if (nonEngineeringRole.test(title)) return null;
  const discipline = disciplineTerms.find(([, terms]) => terms.test(title))?.[0];
  const contextDiscipline = disciplineTerms.find(([, terms]) => terms.test(context))?.[0];
  if (!engineeringRole.test(title) && !/\b(intern\w*|apprentice\w*|co.?op)\b/i.test(title)) return null;
  return discipline ?? contextDiscipline ?? (engineeringRole.test(title) ? "Other engineering" : null);
}

export function seniorityFor(title: string, commitment = ""): JobSeniority {
  if (/\b(intern\w*|co.?op|apprentice\w*)\b/i.test(`${title} ${commitment}`)) return "Internship";
  if (/\b(lead|staff|principal|director|chief|head of|manager|engineering fellow)\b/i.test(title)) return "Lead / staff";
  if (/\b(senior|sr\.?)\b|\b(?:engineer|designer|technician)\s+(?:iii|iv|v|[3-5])\b/i.test(title)) return "Senior";
  if (/\b(junior|jr\.?|entry.level|new grad(?:uate)?|early career)\b|\b(?:engineer|designer|technician)\s+(?:i|1)\b/i.test(title)) return "Entry-level";
  if (/\b(mid.level|intermediate)\b|\b(?:engineer|designer|technician)\s+(?:ii|2)\b/i.test(title)) return "Mid-level";
  return "Unspecified";
}

export function object(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

export function cleanText(value: unknown): string | null {
  return typeof value === "string" ? value.replace(/\s+/g, " ").trim() || null : null;
}

export function sourceTimestamp(value: unknown): string | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}.*(?:Z|[+-]\d{2}:?\d{2})$/i.test(value.trim())) return null;
  const instant = value.trim();
  if (!dateOnly(instant.slice(0, 10))) return null;
  const time = Date.parse(instant);
  return Number.isFinite(time) ? new Date(time).toISOString() : null;
}

function dateOnly(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const candidate = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(candidate)) return null;
  const time = Date.parse(`${candidate}T00:00:00.000Z`);
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === candidate ? candidate : null;
}

export function publishedDeadline(value: unknown): string | null {
  return dateOnly(value) ?? sourceTimestamp(value);
}

export function expiredDeadline(deadline: string | null, now: number): boolean {
  if (!deadline) return false;
  // A date without a time zone remains valid through the end of that date worldwide.
  const cutoff = deadline.length === 10 ? Date.parse(`${deadline}T00:00:00.000Z`) + 36 * 3_600_000 : Date.parse(deadline);
  return cutoff <= now;
}

export function officialUrl(value: unknown, hosts: readonly string[], allowedPath?: string | RegExp): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.port || url.username || url.password || !hosts.includes(url.hostname)) return null;
    if (typeof allowedPath === "string" && url.pathname.replace(/\/$/, "") !== allowedPath.replace(/\/$/, "")) return null;
    if (allowedPath instanceof RegExp && !allowedPath.test(url.pathname)) return null;
    return url.href;
  } catch {
    return null;
  }
}

const namedEntities: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ",
  mdash: "—", ndash: "–", rsquo: "’", lsquo: "‘", rdquo: "”", ldquo: "“", hellip: "…", bull: "•",
  auml: "ä", ouml: "ö", uuml: "ü", Auml: "Ä", Ouml: "Ö", Uuml: "Ü", szlig: "ß", eacute: "é", Eacute: "É",
};

function decodeEntities(text: string): string {
  return text.replace(/&(#\d+|#x[\da-f]+|[a-z]+);/gi, (original, entity: string) => {
    if (!entity.startsWith("#")) return Object.hasOwn(namedEntities, entity) ? namedEntities[entity] : original;
    const hex = /^#x/i.test(entity);
    const number = Number.parseInt(entity.slice(hex ? 2 : 1), hex ? 16 : 10);
    if (number <= 0 || number > 0x10ffff || (number >= 0xd800 && number <= 0xdfff)) return original;
    return String.fromCodePoint(number);
  });
}

export function plainDescription(value: unknown, html = false): string | null {
  if (typeof value !== "string") return null;
  const prose = html ? decodeEntities(value)
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<li\b[^>]*>/gi, "\n• ")
    .replace(/<\/(?:p|div|h[1-6]|ul|ol|blockquote)\s*>|<br\b[^>]*>/gi, "\n\n")
    .replace(/<\/?[a-z][^>]*>/gi, "") : value;
  return decodeEntities(prose).replace(/\r\n?/g, "\n").replace(/[^\S\n]+/g, " ").replace(/ *\n */g, "\n").replace(/\n{3,}/g, "\n\n").trim().slice(0, 20_000) || null;
}
