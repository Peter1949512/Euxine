# Flightline Intelligence

## Product mandate

Build, maintain, and operate a web application for aerospace, defense, and commercial space market intelligence. Flightline is the product name. Euxine is the repository name. The application combines public equity and valuation data, federal contract awards, upcoming orbital launches, a source-linked editorial briefing, and finance and recruiting tools in one workspace. A reader should be able to move from a stock or sector move to the underlying company, contract, launch, or filing, then use the tools to evaluate a program or prepare for an industry role.

The owner wants autonomous execution across architecture, data integration, frontend verification, and daily operations. Make routine implementation decisions and work through verification and recoverable errors. Check in briefly when an API key, deployment target, or design decision is genuinely required. The owner confirmed that the feeds and interactions should work first, followed by a richer interactive UI pass. A functioning local build is a milestone. Completion of an improvement includes its ordinary user workflow and verification.

The product reference is Andra Markets. Apply its emphasis on interactive discovery, information-dense market dashboards, meaningful filters and charts, dated analysis, and visible source attribution. Andra’s interactive map highlights the path being explored and pairs the visual with direct links. Flightline applies that principle to an original solar-system design. [Andra Careers](https://andramarkets.com/careers/) · [Andra Tools](https://andramarkets.com/tools-map/) · [Andra Markets dashboards](https://andramarkets.com/dashboards/)

Careers is the current product priority. Help aerospace job seekers find openings at official sources, see published deadlines, explore employers, and prepare for interviews. Keep this release public and account-free, with applications handled by employers. The application tracker is outside the approved scope.

## Repository and execution environments

- The GitHub repository is `Peter1949512/Euxine`, with `main` as the integration branch. Clone it from `https://github.com/Peter1949512/Euxine.git`. [Repository](https://github.com/Peter1949512/Euxine)
- The original Windows checkout is named `Euxine_Main`. The source baseline before this handoff document was commit `df1b09d`, **Build Flightline aerospace intelligence portal**. The first commit initialized the empty repository with a README. Work from the current GitHub branch when resuming and inspect the latest history for changes after this document.
- The repository is the code and content handoff for a new Codex Cloud session. Read `PROJECT.md`, `AGENTS.md`, and `README.md`, then inspect the checkout and run it. Local browser tabs, running processes, installed packages, caches, and desktop schedule records are machine state outside the repository.
- The app is a Next.js 16 App Router project with React 19, strict TypeScript 5.9, Tailwind CSS 4, and Recharts 3. It uses Lucide icons and local UI primitives for panels, segment switches, tables, and status labels. This satisfies the request for shadcn/ui or equivalent charting and UI tooling. Node.js `>=22.13.0` and `pnpm@11.25.0` are declared. The lockfile carries exact dependency versions.
- Install and run from the repository root. The default provider path is keyless. The prior Windows preview bound to `127.0.0.1:3000`; a Codex Cloud session should use its own supported preview URL. A hosted release requires a deployment target and a publication store the scheduled runner can write to.

```sh
pnpm install --frozen-lockfile
pnpm dev
pnpm lint
pnpm typecheck
pnpm build
pnpm start
```

Run `pnpm start` after a successful build. `pnpm typecheck` generates Next.js route types and runs `tsc --noEmit`. Development and production build use Turbopack. The original managed shell blocked Turbopack's internal PostCSS loopback connection. A build with permitted loopback passed. A new environment should try the ordinary command first. If an environment restricts provider network access, the application can still be exercised through its labeled fallback states.

## Institutional dark-mode design

- Use a dark neutral canvas, clearly divided panels, compact readable tables, strong heading hierarchy, restrained icons, tabular numerals, and a distinct treatment for source status and missing data. Prioritize dense but scannable information and functional controls.
- The current Flightline mark and sidebar form the shared identity. **Explore** opens the solar-system home. **Careers**, **Stocks**, **Contract & Launch**, **Daily Briefing**, and **Quant** are direct destinations. The top bar identifies Aerospace, Defense, and Space and the U.S. market workspace. Navigation reflows at narrow widths. Wide tables keep their labels and use contained horizontal scrolling.
- The current theme in `src/app/globals.css` uses background `#0d1219`, sidebar `#101720`, surface `#151e29`, raised surface `#1b2734`, border `#293748`, foreground `#eef3f9`, muted `#a4b3c5`, accent `#8ed8ff`, positive `#77ddb3`, negative `#ff979e`, and warning `#f2c682`. It uses a system sans-serif stack, compact date and source metadata, and visibly styled keyboard focus. Use the existing semantic palette and primitives for the next pass.
- Express market direction with signed values as well as color. Display absent numerics as an em dash. Use source names, dates, and explicit freshness text near their data. Editorial cards should foreground the headline, date, category, and actionable summary. Keep technical language where it clarifies the financial measure.
- Preserve keyboard access, names for controls, skip navigation, semantic table headings, accessible scroll regions, chart names and a text summary, meaningful empty states, and visible validation. Avoid having typography, color, hover, or animation carry essential information by itself. Verify desktop and narrow layouts and check that data remains readable at system zoom.

## Product modules

### Explore and Careers

**Routes** `/` and `/careers`. The home opens an animated solar system with Careers featured. Each planet leads to its destination, and a direct list provides the same routes. Keep keyboard, touch, and reduced-motion use first-class. The Careers hub offers three paths. Find Jobs links to official employer boards, Explore Employers browses the directory by sector, and Interview Prep brings the existing role guides and practice prompts into the hub.

Current guides cover aerospace equity research, program finance and FP&A, contracts and capture, and space venture and corporate development. Keep the guides actionable with the work each role does, a realistic portfolio project, role-specific interview practice, and source material. Examples span a two-company comp sheet and segment bridge, program performance and forecast work, contract/bid analysis, and a space venture diligence case.

### 1. Aerospace Equity & Valuation Dashboard

**Route** `/stocks`. Track public defense primes and commercial-space equities. The original ticker universe is a deliberate requirement and the current domain list follows it.

| Segment | Symbol | Company |
| --- | --- | --- |
| Defense primes | LMT | Lockheed Martin |
| Defense primes | NOC | Northrop Grumman |
| Defense primes | RTX | RTX Corporation |
| Defense primes | GD | General Dynamics |
| Defense primes | BA | Boeing |
| Commercial space | RKLB | Rocket Lab |
| Commercial space | ASTS | AST SpaceMobile |
| Commercial space | LUNR | Intuitive Machines |
| Commercial space | PL | Planet Labs |
| Commercial space | BKSY | BlackSky |
| Commercial space | SPIR | Spire Global |

The watchlist displays regular-session price, daily percentage move, market cap, trailing P/E, EV/EBITDA, and quote time. The user requested live prices using a free source. The current fulfillment is keyless Yahoo Finance polling with source timestamps. A result can be delayed, reflect the prior or latest regular-session close, or omit individual valuation fields. Preserve those semantics in labels and UX. Provide clear sign and units and avoid labeling the feed as a real-time exchange stream. Valuation metrics are multiples. Market cap is stored in currency units and compact-formatted for display.

The current dashboard has coverage, breadth, and top-performer metrics, a panel of the five largest absolute session moves, and a watchlist filter for All equities, Defense primes, or Commercial space. It sorts by watchlist order, market cap, or day change. Selecting a row symbol, mover, or chart dropdown selects the chart instrument. The initial chart is LMT over `3M`. Available ranges are `1M`, `3M`, `6M`, and `1Y`. The Recharts daily-close area chart has a named series, hover details, latest close, and signed return over the displayed window. The dashboard refreshes every five minutes while visible and has a manual refresh. New history requests abort superseded client requests. Source, freshness, and unavailable states are independent for the watchlist and chart.

The chart also offers **ticker comparison** for multiple watchlist names over the same range. Comparison uses common Eastern trading sessions for its baseline and endpoint, preserves gaps between them, and shows each instrument's source and period return. When source-backed histories are available, sample histories are excluded from their comparison. An all-sample comparison is labeled as illustrative. Switch back to the single-name view for the price chart.

### 2. Contract & Launch Intelligence Tracker

**Route** `/intelligence`. Show recent contract awards from the U.S. Department of Defense and NASA alongside an orbital launch manifest. Both panels load together, and award and launch source states are independent.

- **Contracts.** Call USAspending for new contract awards from the two top-tier awarding agencies. The controls are All agencies, DoD, and NASA. Include recipient, agency, base obligation date, aggregate award amount in USD, award description, and source record link. The DoD and NASA feeds remain independent so one can be fresh while another is cached or illustrative. Display the aggregate amount as the award-level figure. In editorial, separately attribute contract ceilings, estimated mission value, optional scope, and funds obligated when those distinctions matter. Base-obligation dates and agency announcement dates can differ. DoD disclosure delays make agency announcements the preferred source for time-sensitive daily stories.
- **Launches.** Use Launch Library 2's upcoming orbital list. Show mission, provider, vehicle and pad details, planned launch, status, and record link. Current search matches mission, provider, vehicle, pad, or status. Honor the provider's date precision. Tentative dates may be available only as a day, month, quarter, or year. Time-of-day entries use Eastern Time. State that estimated launch dates can change. Preserve a useful message for an empty provider result and for a search with no matches.

### 3. Daily Aerospace Briefing Feed

**Routes** `/briefing` and `/briefing/[slug]`. Publish institutional-style daily market notes, earnings-call takeaways, and major M&A or funding coverage. Current categories are **Daily note**, **Earnings**, and **M&A and funding**. All articles are ordered newest first. In the unfiltered view, the latest article receives additional visual emphasis. Category URLs use `?category=daily`, `?category=earnings`, and `?category=deals`. Article pages have category, editorial date, headline, summary, Markdown analysis, and named source links.

The initial content is source-backed. The December 9, 2026 note covers the December 8 trading session, NASA space-weather vendor selection, an announced Navy fleet-support award, a Textron filing, and an orbital milestone. The November 9 Rocket Lab earnings and December 3 Safran/Theon deal articles exercise the other categories. Their files are initial editorial content and examples of the publishing format.

The publication store is `content/briefings`. Pages read it dynamically using the Node filesystem. A valid new file appears on the next request without an app rebuild in a running checkout that sees the directory. Malformed records are ignored, article lookup validates the slug and returns 404 when missing, and rendering limits links to HTTPS, skips raw HTML, and suppresses embedded images. Source URLs must be credential-free HTTPS. Production entries require at least one valid source. Sample editorial entries carry a visible sample flag. See the publication contract and operational routine below.

### 4. Aerospace Finance & Quant Tools

**Route** `/quant`. Interactive program valuation and backlog-to-revenue coverage.

- **Program DCF.** Display amounts in USD millions. Inputs are upfront development outlay, year-one free cash flow, annual growth rate, annual discount rate, and whole-year forecast horizon. Blank outlay and growth default to zero. The outlay occurs now. Free cash flows arrive at year-end, begin growing in year two, and have zero terminal value in this implementation. Use consistent nominal or real cash flows and rates. For growth `g` and discount `r` expressed as decimals, `FCF[t] = FCF[1] × (1 + g)^(t - 1)` and `NPV = Σ FCF[t] / (1 + r)^t - outlay`. Output the operating present value, program NPV, and the expandable annual cash-flow and discount schedule. Support negative FCF and a zero discount rate. Reject outlay below zero, growth below −100%, discount below zero, non-finite inputs, forecast lengths outside 1–50 whole years, and numeric overflow.
- **Backlog coverage.** Divide reported backlog by trailing twelve-month revenue for the same company or segment in the same units. Display the result as a multiple. Accept zero backlog, require strictly positive annual revenue, and handle invalid and overflowing inputs. Explain that differences in issuer definitions, options, funded amounts, cancellations, and delivery timing affect comparison. The ratio describes coverage; conversion timing depends on contract deliveries.
- **Interview prep.** The Quant page links to the career guides in `/careers#interview-prep`.

The initial DCF example uses an $80M outlay, $32M in year-one FCF, 5% growth, a 10% discount rate, and eight forecast years. The initial backlog example uses $6,400M backlog and $2,100M in trailing annual revenue. Calculators update locally as inputs change and report field-specific validation beside the assumptions.

## Provider contracts, API routes, and cache

Use typed server-only adapters to normalize upstream data. Dynamic Server Components call the adapter layer directly for initial data. Browser interactions call application route handlers. The handlers return JSON with `Cache-Control: no-store`; the server adapters own provider cache and refresh policy. Keep provider URLs and credentials on the server. Use the existing process-local cache and immutable data contracts as the starting point for any release changes.

| Application route | Request and response | Provider and refresh |
| --- | --- | --- |
| `GET /api/equities` | No parameters. `DataEnvelope<EquityQuote[]>` with the eleven symbols in watchlist order. | Yahoo Finance via `yahoo-finance2`. Batch regular-session quotes. Quotes refresh after five minutes. `quoteSummary` fundamentals for EV/EBITDA refresh per symbol after four hours. |
| `GET /api/history` | `symbol` from the watchlist and optional `range` of `1M`, `3M`, `6M`, or `1Y`, default `3M`. Parameters are case-insensitive and invalid choices return 400. `DataEnvelope<PriceHistory>`. | Yahoo chart, interval `1d`, provider close series, regular session only. Cache symbol and range independently for five minutes. |
| `GET /api/awards` | `{ dod: DataEnvelope<ContractAward[]>, nasa: DataEnvelope<ContractAward[]> }`. | USAspending POST to `/api/v2/search/spending_by_award/`. Agency filters are top-tier awarding agencies, federal contract types `A`, `B`, `C`, `D`, and `new_awards_only` date filter. Request up to 20 each, newest base obligation date first. Look back 180 days for DoD and 90 for NASA. Cache each agency for one hour. |
| `GET /api/launches` | `DataEnvelope<OrbitalLaunch[]>`. | Launch Library 2 v2.3.0 upcoming endpoint, `limit=20`, `include_suborbital=false`, `hide_recent_previous=true`, and `ordering=net`. Cache for 15 minutes. |

- USAspending requests `Award ID`, `generated_internal_id`, `Recipient Name`, `Award Amount`, `Base Obligation Date`, `Last Modified Date`, `Awarding Agency`, and `Description`. A feed's source date is the latest valid last-modified date from the result when available. [USAspending endpoint contract](https://github.com/fedspendingtransparency/usaspending-api/blob/master/usaspending_api/api_contracts/contracts/v2/search/spending_by_award.md) · [USAspending filter contract](https://github.com/fedspendingtransparency/usaspending-api/blob/master/usaspending_api/api_contracts/search_filters.md)
- Launch Library 2 preserves the mission status, launch provider, rocket configuration, pad, NET, NET precision, and source last-updated time where available. The 15-minute normal cadence limits anonymous requests. Keep fetches coalesced and handle rate limits gracefully. [Launch Library 2 upcoming data](https://ll.thespacedevs.com/2.3.0/launches/upcoming/) · [Launch Library 2 usage](https://github.com/TheSpaceDevs/Tutorials/blob/main/tutorials/getting_started_LL2/README.md)
- Yahoo Finance is a free, unofficial data path. Keep valuation fields null when unavailable or economically unsuitable under the adapter's filters. The chart plots provider closes and is a price chart. Quote exchange timing, availability, and field coverage can vary. [Yahoo Finance client](https://github.com/gadicc/yahoo-finance2) · [Yahoo Finance exchange data and delays](https://help.yahoo.com/kb/finance/article-exchanges-data-delays-sln2310.html)
- `cachedFeed` coalesces in-flight refreshes by key, validates and normalizes before caching, and uses timeouts around provider IO. HTTP JSON fetches time out at approximately eight seconds. Valid data within its refresh window is `fresh`, and the UI calls it **Source data**. On a failed refresh the prior successful result becomes `stale` and is labeled **Cached data**. A cold miss on failure returns illustrative fixtures as `sample`, labeled **Sample data**. Retry after the lesser of the normal TTL and five minutes. The process cache resets on restart and each deployed process has its own cache.
- Keep a legitimate empty collection as an empty state. An invalid provider response can trigger fallback. Preserve source and observation time on stale data. A sample has null source/retrieval timestamps and visible attribution that the provider was unavailable. Sample quotes and charts are consistent with each other for the same symbol. Sample awards and launches use explicitly illustrative names. Never present samples as current market observations or include them in a factual Daily Aerospace Note.

### Data shapes and units

`src/lib/domain.ts` is the canonical TypeScript contract. `src/lib/format.ts` handles shared money, multiples, signed percentage, calendar dates, and Eastern Time formatting.

| Type | Fields and semantics |
| --- | --- |
| `Source` | `name`, `url`. |
| `DataEnvelope<T>` | `data`, `status` (`fresh`, `stale`, `sample`), `source`, nullable `asOf` observation/source date, nullable `fetchedAt` retrieval instant. A fresh cache state describes a successful fetch within the TTL. |
| `EquityQuote` | `symbol`, `name`, `group`, `currency`, nullable `price`, `changePercent`, `marketCap`, `pe`, `evToEbitda`, `asOf`. Prices and market cap use the currency from the quote. `changePercent` is in percentage points, so `1.5` displays as `+1.50%`. |
| `PriceHistory` | `symbol`, `range`, `currency`, `points` as ascending `{ date, close }` daily observations. `date` is an ISO instant. A period return uses first and last valid closes, `(last / first - 1) × 100`. |
| `ContractAward` | `id` (USAspending generated identifier), `awardId`, `recipient`, `agency` (`DoD` or `NASA`), nullable `amountUsd`, nullable `date` (base obligation, `YYYY-MM-DD`), `description`, nullable `url`. |
| `OrbitalLaunch` | `id`, `name`, `provider`, `vehicle`, `pad`, `status`, nullable `net` UTC instant, nullable `precision`, nullable `url`. |
| `BriefingNote` | `slug`, Eastern calendar `date`, `category`, `title`, `summary`, `sample`, `sources`, and Markdown `body`. |

Treat zero as a valid value where the metric permits it and use `null` for unavailable numerics or timestamps. Keep UTC instants in the data layer and render market times with `America/New_York`. Preserve date-only values as calendar dates to avoid timezone shifts. Distinguish provider observation time from retrieval time, feed cache age, an agency announcement date, and the editorial issue date.

## Standing daily operations

The user requested weekday publication before the U.S. market opens at **8:30 a.m. America/New_York**. The immediate setup is an active local Codex heartbeat named **Daily Aerospace Note**, Monday through Friday. It was created on December 9, 2026. The first unattended slot was scheduled for Thursday, December 10, 2026, at 8:30 a.m. ET. The initial December 9 issue was created and read through the app during implementation. The first unattended run had yet to be observed when this handoff was written. The desktop schedule itself requires the original computer and desktop app online and the local briefing path accessible.

Follow this sequence for each scheduled run.

1. Use the current Eastern editorial date. If a valid issue for that date already exists, finish without creating a duplicate. Each daily slug and filename is keyed to the Eastern date. On market holidays, use the latest completed U.S. trading session and identify its date.
2. Check account-wide Codex usage on the user's Plus plan at the start when a usage tool is exposed. Use the short and weekly limit windows for pacing, keep research focused, and prioritize essential verified stories when close to a limit. The run reports a usage blocker when it prevents publication. Keep the research and output concise and high-signal.
3. Review verified prior-session moves across the named watchlist against the preceding trading close. Prioritize notable moves and well-sourced explanations. Review newly announced DoD and NASA awards, material SEC filings, earnings and earnings-call takeaways, major M&A and funding when applicable, and recent or imminent orbital milestones. Use the authoritative release where possible and attribute alternatives transparently. Distinguish announced or option-inclusive contract value from obligated funds and planned launch dates from completed events. [SEC EDGAR data APIs](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) · [NASA procurement](https://www.nasa.gov/procurement/)
4. Publish one roughly 250-word institutional-style **Daily Aerospace Note**, with a specific headline, brief summary, short sections, and direct citations near factual claims. Use concise sections for market close, contracts, filings and company news, and spaceflight where material. Keep the issue tied to verified facts and the time of publication.
5. Write UTF-8 Markdown into `content/briefings/YYYY-MM-DD.md` with the frontmatter below. Validate the file, date/slug, category, title, summary, source protocols, and body before publishing in one file operation. Preserve any valid issue already published for that date. Confirm the briefing loader can read the file and the feed and detail route show it. Avoid duplicate scheduling and repeated success notifications.

```markdown
---
date: 'YYYY-MM-DD'
category: Daily note
title: 'Daily Aerospace Note | Specific headline'
summary: 'One or two sentences describing the material developments.'
sources:
  - name: 'Agency or company release'
    url: https://example.com/primary-source
---

## Prior U.S. session

Editorial copy with a direct source citation near each material claim.
```

For earnings and deals, use category `Earnings` or `M&A and funding` and a descriptive, date-prefixed slug such as `YYYY-MM-DD-company-event.md`. Slugs use lowercase letters, digits, and hyphens, with a maximum of 100 characters. Use the frontmatter title for the article heading and begin body sections at `##`. Source-backed entries omit `sample` or set `sample: false`. An explicitly illustrative entry may set `sample: true`.

### Handoff to Akritas and cloud operations

Akritas is the owner's Dot agent. For local development, Akritas can continue the existing Flightline Codex chat if the owner has authorized access to the connected PC and it is online with the app open. Identify the existing chat and checkout. When pausing, leave a report in the chat containing changed files or commits, passed checks, and open work. A new Codex Cloud session can clone the GitHub repo and use this document, with Git commits and the handoff report as its continuity record. [Dot task continuity](https://learn.chatgpt.com/docs/dots/tasks-and-memory) · [Dot computer access](https://learn.chatgpt.com/docs/dots/computers-and-apps)

The agreed scheduler transition is to keep the existing local heartbeat active during a coding handoff. When a replacement publisher is ready to assume the same weekday duty, pause the old heartbeat before activating the replacement. After confirming a replacement issue reached the live feed, retire the old schedule as appropriate. Cloud work can continue while the PC is off, provided the code and runtime are in the cloud and the publisher can write to the app's actual content store. Establish the cloud publishing schedule and write destination alongside the cloud development environment if off-PC publication is required.

## Current tracked file structure

```text
Euxine/
├── .gitattributes
├── .gitignore
├── AGENTS.md
├── PROJECT.md
├── README.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── postcss.config.mjs
├── tsconfig.json
├── public/flightline/
│   ├── planet-textures.webp
│   └── starfield.webp
├── content/
│   └── briefings/
│       ├── 2026-11-09-rocket-lab-earnings.md
│       ├── 2026-12-03-safran-theon.md
│       └── 2026-12-09.md
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── awards/route.ts
    │   │   ├── equities/route.ts
    │   │   ├── history/route.ts
    │   │   └── launches/route.ts
    │   ├── briefing/
    │   │   ├── [slug]/page.tsx
    │   │   └── page.tsx
    │   ├── careers/
    │   │   ├── careers.module.css
    │   │   └── page.tsx
    │   ├── intelligence/page.tsx
    │   ├── quant/page.tsx
    │   ├── stocks/page.tsx
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── briefing/briefing-meta.tsx
    │   ├── careers/
    │   │   ├── career-guides.tsx
    │   │   ├── employer-directory.tsx
    │   │   └── employers.ts
    │   ├── equities/
    │   │   ├── equity-dashboard.tsx
    │   │   ├── history-data.ts
    │   │   └── price-comparison.tsx
    │   ├── home/
    │   │   ├── orbit-home.module.css
    │   │   └── orbit-home.tsx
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

`src/app` owns route entry points, shared layout, and styling. `src/components` holds module-specific interactive surfaces and shared portal UI. `src/lib` holds shared domain types, formatting, and pure calculation logic. `src/lib/server` holds provider adapters, caching, and the briefing reader. `AGENTS.md` is the repository's coding guidance. `README.md` is the quick-start and publishing reference. `.gitattributes` normalizes text to LF. Git ignores installed dependencies, `.next`, output, coverage, caches, local environment files, generated Next.js type metadata, and logs.

## Build sequence, verification, and remaining work

### Phase 1 — Architecture and setup

The original delivery asked for the exact folder structure, an initialized repository, `AGENTS.md`, the Next.js/TypeScript/Tailwind scaffold, the four module boundaries, and a dark institutional design. Those elements are in `main`. Before changing architecture, use the current routes and provider contracts to locate the smallest coherent change. Keep the stack and module layout unless a release requirement calls for a change.

### Phase 2 — Data pipelines

The Node server adapters, API routes, cache lifetimes, normalization, timeout behavior, and mock data are implemented. No Python pipeline or paid feed is required to run the app. Live verification returned Yahoo Finance prices and capitalization for all eleven symbols, P/E for five and EV/EBITDA for six at the time of the check, Rocket Lab daily history, both USAspending agency feeds, and twenty upcoming Launch Library 2 records. NASA timed out during an early smoke test, returned visibly labeled samples, and subsequently recovered with live data. Mocked adapter checks exercised request coalescing, stale retention, and independent 429 fallback. These are observations from the local verification run. Verify connectivity and provider coverage again on the release host.

### Phase 3 — Frontend and deeper interactive design

Implementation order was the main shell and Equity Dashboard, followed by Contract & Launch, Daily Briefing, and Quant & Careers. The initial four modules are usable. Local HTTP checks returned 200 for all four pages and the December 9 article, and an invalid history request returned 400. Browser checks exercised the six-row commercial-space filter, a ticker/range switch, the rendered Rocket Lab chart, NASA filter, launch-search empty state, one-result earnings filter, and calculator recalculation. The backlog example `600 / 200` yielded `3×`, zero annual revenue produced validation, and a one-year $100M cash flow at zero outlay and discount yielded $100M. Lint, TypeScript, and the production build passed. The latest chart pass moved ticker selection and period return directly into the chart panel.

- [x] **Ticker comparison.** Compare watchlist symbols using one range control, an aligned percentage-return chart, per-symbol source status and returns, and a single-name price view. Use the existing history API and cache.
- [x] **Cohesive UI pass.** Improve table scanning, visible filter state, keyboard access, and narrow layouts across Equity Dashboard, Contract & Launch, Daily Briefing, and Quant & Careers.

For frontend verification, run lint, typecheck, and the production build. Check the ticker and range controls, common-session normalization and tooltip values, narrow-screen overflow and keyboard flow, and an unavailable history series. Recheck filters, source labels, article links, and calculator inputs across the other routes. Verify invalid history parameters and one provider degradation case when changing shared data or presentation logic.

### Careers-first release schedule

Each milestone ends with a Vercel preview review. Treat the milestones as checkpoints rather than calendar dates. Finish the current milestone and share the build, browser results, and review steps before starting the next.

| Status | Milestone | Build scope | Preview review |
| --- | --- | --- | --- |
| Complete | **1. Solar-system home and Careers hub** | Feature Careers among five linked planets. Add responsive motion, keyboard and touch paths, reduced-motion support, and a direct directory. Launch a standalone Careers hub with official employer boards, employer discovery, and existing interview guides. Move the equity dashboard to `/stocks`. | Open `/` and `/careers` on desktop and mobile. Explore a planet by pointer and keyboard, try reduced motion, then open an employer’s job board and an interview guide. Confirm the existing Stocks chart still works. |
| Next | **2. Live jobs pilot** | Start with 10–15 employers across aviation, defense, and space. Import openings from official sources where supported. Filter by employer, role, location, and seniority. Include direct apply links, source and last-checked dates, and the published deadline or **Deadline not listed**. | Compare several listings with their official sources. Verify one published deadline and one listing with no date. |
| Planned | **3. Interview preparation bank** | Add searchable preparation by employer, role, discipline, and seniority. Distinguish attributed interview reports from original practice questions. | Pick a target employer and role. Check relevance, attribution, and the practice workflow. |
| Planned | **4. Coverage expansion and release verification** | Add employers across primes, suppliers, and startups. Publish coverage and refresh status, handle duplicate and expired postings, and verify production behavior on Vercel. | Spot-check new employers and closed postings, then run through finding a job, opening the official application, and preparing for an interview. |

### Phase 4 — Verified operations and unattended publishing (after Careers)

The local publishing path and initial note are working. Check the result of the first unattended run by opening the generated daily Markdown and the feed/detail view. Verify that the issue used the latest completed session, cited sources, and respected the Eastern date. Confirm that a second attempt for the same date leaves one valid issue. Keep the weekday cadence and usage pacing in effect.

The owner reports deploying the app to Vercel. Publication while the computer is off requires a durable briefing store writable by the scheduled publisher and readable by the hosted app, and an independent scheduled runner set to 8:30 a.m. Eastern on weekdays. The repository contains a Node application and a local Markdown store. A repository-backed release must make new issue commits available to the running app through a reliable synchronization or deploy path. A shared durable store must keep the same briefing schema, date key, and source validation. Verify a scheduled write appears in the hosted feed and that provider requests behave correctly under the host's network and process model. Use the scheduler transition above once a replacement is ready.
