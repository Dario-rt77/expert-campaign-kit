/**
 * Regenerates the two bundled "View example" packages with the production prompt.
 * Usage: npm run examples            (both)
 *        npm run examples -- ee      (one)
 * Needs ANTHROPIC_API_KEY in .env.local.
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { generateKit } from "../src/lib/generate";
import type { CampaignInput } from "../src/lib/schema";

const envFile = join(process.cwd(), ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}

const EXAMPLES: Record<string, CampaignInput> = {
  cardiology: {
    domain: "Interventional cardiology",
    credential: "MD",
    rateMin: 150,
    rateMax: 250,
    geographies: ["United States"],
    language: "English",
    expertsNeeded: 50,
  },
  ee: {
    domain: "PhD electrical engineering",
    credential: "PhD",
    rateMin: 80,
    rateMax: 150,
    geographies: ["United States", "Canada", "United Kingdom"],
    language: "English",
    expertsNeeded: 200,
  },
};

async function main() {
  const only = process.argv[2];
  const ids = only ? [only] : Object.keys(EXAMPLES);
  await Promise.all(
    ids.map(async (id) => {
      const input = EXAMPLES[id];
      if (!input) throw new Error(`Unknown example: ${id}`);
      console.log(`[${id}] generating…`);
      const pkg = await generateKit(input, (e) => {
        if (e.type === "stage") console.log(`[${id}] stage: ${e.stage}`);
        if (e.type === "search") console.log(`[${id}] search: ${e.query}`);
      });
      const out = join(process.cwd(), "src/data/examples", `${id}.json`);
      writeFileSync(out, JSON.stringify(pkg, null, 2) + "\n");
      console.log(`[${id}] done in ${pkg.meta.seconds}s → ${out}`);
    }),
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
