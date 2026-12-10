# Flightline Intelligence

## Architecture

Flightline serves aerospace engineers and students. Lead with engineering jobs, technical interview preparation, and engineering tools. Build with the Next.js App Router, strict TypeScript, Tailwind CSS, and pnpm. Use server components for page structure and data loading. Keep client components scoped to interactive charts, filters, and calculators. The shared dark-mode navigation lives in `src/components/portal`.

| Route | Entry point | Module scope |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Interactive engineering-first home |
| `/careers` | `src/app/careers/page.tsx` | On-site engineering job discovery, employer coverage, and technical interview preparation |
| `/careers/jobs/[id]` | `src/app/careers/jobs/[id]/page.tsx` | Posting details and the official employer application link |
| `/tools` | `src/app/tools/page.tsx` | Aerospace engineering calculators with stated assumptions, units, and validation |
| `/stocks` | `src/app/stocks/page.tsx` | Defense-prime and commercial-space watchlists, prices, capitalization, valuation multiples, and interactive price history |
| `/intelligence` | `src/app/intelligence/page.tsx` | DoD and NASA contract award records and an upcoming orbital launch manifest |
| `/briefing` | `src/app/briefing/page.tsx` | Daily Aerospace Notes, earnings takeaways, and major M&A or funding summaries |
| `/quant` | `src/app/quant/page.tsx` | Program valuation and backlog-to-revenue ratio |

Keep normalized records and calculation functions in `src/lib`. `content/briefings` is the repository-backed editorial store. Feed adapters, caching, and the Markdown reader live in `src/lib/server`. Keep feature components under `src/components`. Retain the existing market research routes as secondary destinations.

Read endpoints live under `src/app/api/equities`, `src/app/api/history`, `src/app/api/awards`, and `src/app/api/launches`. Normalize inputs at the route boundary and share the server data layer with page loaders. Keep provider credentials and configuration in server-side environment variables when a provider requires them.

## Data contracts

The table describes the normalized records for the original data modules. Update `src/lib/domain.ts` when implementing fields or changing the shared contract.

| Record | Data and units |
| --- | --- |
| Equity quote | Ticker, company, segment, ISO currency, regular-session price, day change in percentage points, market cap in currency units, trailing P/E and EV/EBITDA as multiples, and quote timestamp |
| Price history | Ticker, requested period, currency, and daily close observations with UTC timestamps. The chart uses the provider close series. |
| Contract award | USAspending generated identifier and award identifier, awarding agency, recipient, description, base obligation date, aggregate award amount in USD, and source URL. An award amount represents the source's award-level amount. |
| Launch | Launch Library 2 identifier, mission, provider, pad or site, UTC planned launch time or window, status, and source URL. Preserve source precision for tentative dates. |
| Briefing | Eastern editorial date, stable slug, category, headline, summary, sample flag, Markdown body, and source links. Display the publication date and cite factual claims. |
| Calculator | Currency and time basis with explicit assumptions. Valuation inputs include forecast cash flows and a discount rate. Backlog and revenue use matching currency, with the revenue period indicated. Report invalid inputs and undefined ratios near the fields. |

Use `null` for unavailable prices, ratios, and timestamps. Preserve the source timestamp alongside retrieval time. Store instant values in ISO 8601 UTC and format US market times in `America/New_York`. Preserve source dates without a time, including award actions and briefing issues, as `YYYY-MM-DD` strings.

## Sources and cache

- The Node.js providers use Yahoo Finance via `yahoo-finance2`, USAspending.gov, and Launch Library 2. Yahoo quotes and history refresh every five minutes while EV/EBITDA refreshes every four hours. The two award feeds refresh hourly and the launch feed every 15 minutes. Provider coverage and quote delay vary.
- Validate and normalize each response before caching it. Cache by provider and normalized query, including ticker, range, and interval for history. Give each feed a freshness window appropriate to its update rate and documented limits. Coalesce concurrent refreshes, use request timeouts, and respect upstream rate limits.
- Keep source, data status, and any available source timestamp in the response. Serve recent cached data within the freshness window. When a refresh fails, serve any eligible last validated response with a stale label. Legacy market feeds can use labeled samples on cold failure. Careers uses only employer-published openings, with explicit feed availability and no sample openings.
- Display source and timing near market quotes and make stale and sample states visible. Treat unavailable metrics as missing values in charts and tables. Preserve the last successful response if an upstream request fails or returns an invalid payload.

## Coding and verification

- Reuse the portal shell, domain types, and formatting conventions across modules. Use typed, serializable data at server and client boundaries. Keep raw provider shapes within their adapters.
- Use employer-published dates and official application links. Keep job discovery account-free and use the employer’s site for submission. Label authored interview questions as practice and cite technical references with clear provenance.
- Prioritize readable typography, keyboard navigation, visible focus, accessible chart labels or summaries, and responsive tables. Add a sign or label to values whose meaning also uses color.
- Use `pnpm install` to install dependencies and `pnpm dev` to run the app. Run `pnpm lint`, `pnpm typecheck`, and `pnpm build` to verify application changes. Check changed routes and interactive controls in a local browser when available.

## Standing operations

Once the application is operational and its briefing store is writable from the scheduled runner, publish one Daily Aerospace Note every weekday at 8:30 a.m. `America/New_York`. Review the prior US trading session, new NASA and DoD awards, relevant SEC filings, and spaceflight milestones. Cover material earnings, M&A, and funding developments when applicable. Cite primary sources where available and distinguish confirmed events from scheduled events.

Use the Eastern editorial date as an idempotent publishing key. For the repository-backed store, use `content/briefings/YYYY-MM-DD.md` and validate the note before publication. Match any hosted store to the deployment target so updates reach the live feed. Keep each research run concise and check account-wide Codex usage on the Plus plan where the runner exposes it.
