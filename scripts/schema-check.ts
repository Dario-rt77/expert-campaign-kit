// Cheap check that the API accepts the output schema alongside the web search tool.
// Usage: npx tsx scripts/schema-check.ts   (needs ANTHROPIC_API_KEY in .env.local)
import { readFileSync } from "node:fs";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { KitSchema } from "../src/lib/schema";
for (const l of readFileSync(".env.local", "utf8").split("\n")) { const m = l.match(/^([A-Z_]+)=(.*)$/); if (m) process.env[m[1]] = m[2]; }
new Anthropic().messages
  .create({
    model: "claude-sonnet-5-5",
    max_tokens: 16,
    messages: [{ role: "user", content: "hi" }],
    tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 1 }],
    output_config: { format: { type: "json_schema", schema: zodOutputFormat(KitSchema).schema } },
  })
  .then(() => console.log("ACCEPTED"))
  .catch((e) => console.log("REJECTED", e.status, e.error?.error?.message ?? e.message));
