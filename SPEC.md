# Expert Campaign Launch Kit — Solution Spec

**Status:** Built and deployed · **Date:** 2026-12-08 · **Owner:** Dario-rt77
**Design canvas:** https://claude.ai/artifact/Pqry6pfWspQWq8x11QZmee

## 1. Problem

Outlier (Scale AI) recruits domain experts (physicians, PhD engineers, mathematicians, linguists) to train AI models. Each new customer contract needs a new expert population, and each population needs its own campaign assets built from scratch, which takes weeks. This tool cuts that to minutes. A growth marketer describes the population and gets a complete campaign launch package.

## 2. Goals

1. Generate a complete, usable launch package from five inputs in one API call, in about a minute.
2. Make the package look credible on screen and ready to ship: real copy, a styled landing page, labeled ad variants.
3. Keep the live demo safe: two cached examples load instantly, with no API call.
4. Deploy publicly on Vercel from a GitHub repo, with the API key kept server-side.

### Success criteria
- Any domain in the form produces all five sections in a single request.
- Cached examples render in under 1 s with the network disabled.
- The landing page renders in a sandboxed iframe at desktop and mobile widths, and "Copy HTML" puts the full, valid document on the clipboard.
- Every ad variant shows its angle (A/B/C) and its character count against the platform limit.
- The API key never appears in client bundles or the repo.

## 3. Users and the demo flow

**Primary user:** a growth or recruiting marketer launching a campaign for a new expert population.

**Flow** (screens 1–8 on the design canvas):
1. **Input form:** domain, credential, hourly rate range, geographies (chips plus free text), language. Two "View an example" cards.
2. **Generating:** streamed progress steps driven by real stream events, with elapsed time and a "View cached example instead" escape hatch.
3–7. **Results tabs:** Audience brief · Positioning · Landing page · Ad copy · Targeting.
8. **Generated landing page:** what the iframe renders.

## 4. Functional requirements

### Inputs
| Field | Type | Notes |
|---|---|---|
| Target domain | text, required | e.g. "interventional cardiology" |
| Credential | single select | PhD, MD, Master's, Professional license, Language fluency |
| Hourly rate | min/max USD, required | validated: min ≤ max |
| Geographies | multi-select chips + free text | US, Canada, UK, EU, LATAM, India, Remote-worldwide |
| Language | select | default English |

### Outputs (one JSON object, rendered as tabs)
1. **Audience brief:** professional associations, journals, conferences, online communities, **upcoming US events from live web search** (name, dates, city, why it matters, source URL), typical job titles, likely search terms, and what motivates them to take flexible paid work.
2. **Positioning angles:** exactly 3 (A/B/C), each with a name, headline, a one-line rationale and the value props it leads with. The value props: **compensation, flexible hours, access to frontier AI models, impact on consequential decisions**.
3. **Landing page:** a complete self-contained HTML document with inline CSS and no external JS, in the Outlier brand ("Outlier · a Scale AI company"), mobile-responsive. It has a headline, value props, requirements, the rate, how it works, and CTAs.
4. **Ad copy:** 4 LinkedIn variants (intro text + headline), 4 search variants (headline + description) and 4 display variants (short headline + description). Each is labeled with the angle it tests.
5. **Targeting brief:** LinkedIn parameters (titles, skills, industries, seniority, locations, groups, exclusions), search keywords with match types and negatives, and display targeting (contextual keywords, placements, audiences).

### UX extras (chosen)
- Copy buttons on each ad, keyword list and section.
- Character-limit checks: LinkedIn intro ≤150 (before truncation) and headline ≤70; search headline ≤30 and description ≤90; display short headline ≤30 and description ≤90. Overruns are flagged in red. We don't block on them.
- Landing tab: Preview / Raw HTML toggle, desktop and mobile widths, Copy HTML, Open in new tab.

## 5. Constraints

- **One API call per generation.** There are no chained calls. Web search runs as a server-side tool inside that same call.
- **Structured JSON output** that matches a single schema, validated on the server before it is returned.
- **Two cached examples** are bundled as static JSON: Interventional cardiology (MD, US, $150–250/hr) and PhD Electrical Engineering (US/CA/UK, $80–150/hr). They are generated once with the production prompt and committed.
- **Loading state** uses realistic progress text tied to stream events (search started, search done, sections streaming).
- **Out of scope:** live data integrations (PubMed, NPI, LinkedIn APIs), auth/accounts, databases or persistence, image generation, downloads/exports.

## 6. Tech stack and decisions

| Area | Decision |
|---|---|
| Framework | Next.js (App Router) + TypeScript |
| Styling | One global stylesheet with design tokens (CSS custom properties). No component library, no Tailwind |
| Fonts | Inter (body) + Space Grotesk (headings) via `next/font` |
| LLM | Anthropic API, **Claude Sonnet 5.5** (`claude-sonnet-5-5`), with the official `@anthropic-ai/sdk` |
| Web search | Anthropic server-side web search tool (`web_search_20250305`, max 6 uses), US events only, today's date passed in the prompt |
| Output | JSON Schema structured output; Zod validation on the server |
| Transport | API route `POST /api/generate` streams to the client (SSE); final JSON rendered on completion |
| Runtime | Node.js runtime on Vercel, `maxDuration` raised (Fluid compute) to cover 40–90 s runs |
| Secrets | `ANTHROPIC_API_KEY` set in Vercel env vars and `.env.local` (git-ignored); never exposed to the client |
| Landing preview | `<iframe sandbox srcDoc=…>` with no `allow-scripts` |
| Repo | Public GitHub repo under `Dario-rt77`, auto-deployed to Vercel |

### Brand tokens (Outlier-inspired; confirm against the official brand kit)
Ink `#0B0B0F` · Surface `#FFFFFF` · Ground `#F7F7F8` · Border `#E4E4EA` · Accent `#6E56FF` (UI text accent `#4F35E8`) · Muted text `#4A4A55`
Angle colors: A `#4F35E8` · B `#C2410C` · C `#0F766E`

## 7. Architecture

```
Browser (Next.js page)
  ├─ Form ──► POST /api/generate (stream)
  │             └─ Anthropic Messages API (Sonnet 5.5, web search tool, JSON schema)
  │                 └─ stream events ─► progress steps ─► final JSON ─► tabs
  └─ "View example" ─► /data/examples/{cardiology,ee}.json (static, no API)
```

- `lib/prompt.ts`: the system prompt, which covers role, brand rules, value props, ad limits, landing-page HTML rules and the event-search instructions.
- `lib/schema.ts`: the JSON Schema and matching Zod type `CampaignKit`.
- `app/api/generate/route.ts`: validates the input, calls the API, streams progress, then validates and returns the result.
- `scripts/generate-examples.ts`: runs the real prompt and writes the two cached JSON files.

## 8. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Web search adds 10–30 s of latency | Cap searches; progress UI; "view cached example" escape hatch on the loading screen |
| Vercel function timeout | Streaming + raised `maxDuration`; tested on the deployed URL, not just locally |
| Model returns invalid or truncated JSON | Schema-constrained output, generous `max_tokens`, Zod validation; clear error with a fallback to examples |
| Web search combined with structured output | **Verified working.** Two findings: (1) the full schema exceeded the structured-output grammar limit, so repeated shapes were merged (audience `places` with a category, targeting as facet lists, one `ads` list with a `channel`) and enums became strings validated in the prompt; (2) the dynamic-filtering search variant ran all searches in one script that failed as a whole once it hit the search cap, so the basic search tool is used |
| Hallucinated events or dates | Events only come from search results, with source URLs; the rest of the brief is labeled as model knowledge |
| Ad copy over platform limits | The prompt states the limits; the UI counts characters and flags overruns |
| Brand misuse | Tokens are Outlier-inspired; swap in official assets if they're provided |

## 9. Environment readiness (checked 2026-12-08)

| Item | Status |
|---|---|
| Node 24.19 / npm 11.17 | ✅ |
| Git 2.39, global user configured | ✅ |
| GitHub CLI logged in as `Dario-rt77` (scopes: repo, workflow) | ✅ |
| Vercel CLI 59.1.4, logged in as `dariorodriguez-4135` | ✅ |
| `ANTHROPIC_API_KEY` | ✅ In `.env.local` (git-ignored) and Vercel env |

## 10. Build plan (after design approval)

1. Scaffold Next.js + TS, design tokens, layout shell.
2. Schema + prompt; verify web search + structured output in one call.
3. API route with streaming and progress events.
4. Form, loading screen, five result tabs, iframe preview, copy and char-count UI.
5. Generate and commit the two cached examples; wire up the "View example" toggle.
6. Run locally for your review → push to GitHub → deploy to Vercel → smoke-test the live URL (example + live generation).
