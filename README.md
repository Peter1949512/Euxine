# Flightline Intelligence

Flightline is a public workspace for aerospace engineers and students. Find engineering openings, practice technical interviews, and run preliminary engineering calculations. It uses the Next.js App Router, strict TypeScript, Tailwind CSS, and Recharts. [Open Flightline](https://flightline-tan.vercel.app/)

## Run locally

Use Node.js 22.13 or newer and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open [the local Flightline home](http://localhost:3000). The default data providers require no API keys. Run `pnpm lint`, `pnpm typecheck`, and `pnpm build` to verify changes. Use `pnpm start` to serve a production build from the repository root.

## Project structure

```text
Euxine_Main/
├── .gitattributes
├── .gitignore
├── AGENTS.md
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── tsconfig.json
├── content/
│   └── briefings/
│       ├── 2026-11-09-rocket-lab-earnings.md
│       ├── 2026-12-03-safran-theon.md
│       └── 2026-12-09.md
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── globals.css
    │   ├── page.tsx
    │   ├── api/
    │   │   ├── awards/route.ts
    │   │   ├── equities/route.ts
    │   │   ├── history/route.ts
    │   │   └── launches/route.ts
    │   ├── briefing/
    │   │   ├── page.tsx
    │   │   └── [slug]/page.tsx
    │   ├── careers/
    │   │   ├── page.tsx
    │   │   └── jobs/[id]/page.tsx
    │   ├── intelligence/page.tsx
    │   ├── quant/page.tsx
    │   ├── stocks/page.tsx
    │   └── tools/page.tsx
    ├── components/
    │   ├── briefing/briefing-meta.tsx
    │   ├── careers/
    │   ├── equities/equity-dashboard.tsx
    │   ├── home/
    │   ├── intelligence/
    │   │   ├── contract-awards.tsx
    │   │   └── launch-manifest.tsx
    │   ├── portal/
    │   │   ├── feed-status.tsx
    │   │   ├── navigation.tsx
    │   │   └── page-heading.tsx
    │   └── quant/
    │       └── calculators.tsx
    └── lib/
        ├── domain.ts
        ├── format.ts
        ├── quant.ts
        └── server/
            ├── briefings.ts
            ├── cache.ts
            ├── equities.ts
            └── intelligence.ts
```

## Data coverage

| Route | Coverage |
| --- | --- |
| `/` | Interactive aerospace scene with entry points to jobs, interviews, and tools |
| `/careers` | Live engineering openings from supported employer feeds, filtering, employer coverage, and technical interview prep |
| `/careers/jobs/[id]` | On-site posting details and an official application link |
| `/tools` | Engineering calculators for atmospheric properties and Mach, thermal resistance, and circular orbits |
| `/stocks` | Eleven equities, regular-session prices, market caps, trailing P/E, EV/EBITDA, and daily closes across four chart ranges |
| `/intelligence` | Recent DoD and NASA contract awards and a searchable upcoming orbital launch manifest |
| `/briefing` | Daily notes, earnings, and M&A or funding articles from repository Markdown |
| `/quant` | Program NPV and annual backlog coverage |

Careers covers 50 employers, with 44 connected recruiting sources and six official careers links. The search returns 20 on-site results per page. Coverage and freshness are shown per source. Opening a role stays on Flightline, and Apply opens the official employer destination. Unpublished deadlines remain unspecified.

Market data comes from Yahoo Finance and can reflect a delayed quote or the last regular-session close. The USAspending feeds use base obligation dates and can lag agency announcements, especially for DoD. Launch times from Launch Library 2 reflect the provider's published precision. Each legacy provider has an independent process-local cache. A failed refresh serves the last successful response when available or clearly labeled sample data on a cold start.

## Publish a daily note

Save an issue to `content/briefings/YYYY-MM-DD.md` using its Eastern editorial date. Include YAML frontmatter with the quoted `date`, `category: Daily note`, `title`, `summary`, and `sources` as a list of `{name, url}` entries with HTTPS URLs. Add Markdown after the closing `---`. Place citations near individual claims and use the frontmatter title as the article heading. See the [December 9 issue](content/briefings/2026-12-09.md) for the complete format.

The briefing pages read the directory on each request. Local scheduled publication requires the Codex desktop app and computer to be running at the scheduled time. A hosted instance needs a briefing store writable by its scheduled publisher.
