# Expert Campaign Launch Kit

Turn a target expert population (e.g. "interventional cardiology, MD, $150–250/hr, US, 50 experts") into a complete recruiting campaign package in about a minute:

1. **Audience brief**: associations, journals, conferences, communities (with links), **upcoming US events from live web search** (with sources), job titles, search terms, motivations
2. **Positioning angles**: three angles (A/B/C) built on Outlier's value props
3. **Landing page**: self-contained, Outlier-branded, responsive HTML with a sandboxed iframe preview and Copy HTML
4. **Ad copy**: 4 LinkedIn, 4 search and 4 display variants, each labeled by angle and checked against platform character limits
5. **Targeting brief**: LinkedIn facets, search keywords with match types and negatives, display targeting
6. **Summary recommendation**: channels with the angle for each, the top 3 associations/communities, and events to sponsor, exhibit at or attend, sized to the number of experts needed

Two cached examples (interventional cardiology MD, PhD electrical engineering) load instantly with no API call.

## How it works

- `POST /api/generate` makes **one** streamed Messages API call to `claude-sonnet-5-5` with the server-side web search tool and a JSON-schema structured output. Progress events (stages, search queries) stream to the browser as NDJSON.
- The response is validated with Zod (`src/lib/schema.ts`) before it is rendered.
- Prompt: `src/lib/prompt.ts`. Generation: `src/lib/generate.ts`.

## Run locally

```bash
npm install
echo 'ANTHROPIC_API_KEY=sk-ant-...' > .env.local
npm run dev
```

Check that the output schema still fits the structured-output grammar limit after editing `src/lib/schema.ts` (it is close to the limit):

```bash
npx tsx scripts/schema-check.ts
```

Regenerate the cached examples with the production prompt (about 80 s, two API calls):

```bash
npm run examples
```

## Deploy

Vercel, Node runtime, `maxDuration = 300`. Set `ANTHROPIC_API_KEY` as a project environment variable. The key never reaches the client.

See [SPEC.md](SPEC.md) for goals, constraints and decisions.
