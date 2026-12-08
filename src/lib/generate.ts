import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { KitSchema, type CampaignInput, type KitPackage } from "./schema";
import { MODEL, SYSTEM_PROMPT, userPrompt } from "./prompt";

/** Events streamed to the browser as newline-delimited JSON. */
export type GenEvent =
  | { type: "stage"; stage: StageId }
  | { type: "search"; query: string }
  | { type: "searchDone"; results: number }
  | { type: "progress"; chars: number }
  | { type: "done"; pkg: KitPackage }
  | { type: "error"; message: string };

export type StageId = "brief" | "search" | "audience" | "angles" | "landing" | "ads" | "targeting" | "summary";

// Order matters: a stage is reached once its key shows up in the streamed JSON.
const SECTION_KEYS: [StageId, string][] = [
  ["audience", '"audience"'],
  ["angles", '"angles"'],
  ["landing", '"landingPageHtml"'],
  ["ads", '"ads"'],
  ["targeting", '"targeting"'],
  ["summary", '"summary"'],
];

const OUTPUT_FORMAT = zodOutputFormat(KitSchema);

function extractJson(text: string): string {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("The model did not return JSON.");
  return text.slice(start, end + 1);
}

/**
 * One generation = one Messages API request (web search runs server-side inside it).
 * The loop only re-sends if the server pauses a long server-tool turn (`pause_turn`).
 */
export async function generateKit(input: CampaignInput, emit: (e: GenEvent) => void): Promise<KitPackage> {
  const client = new Anthropic();
  const started = Date.now();
  emit({ type: "stage", stage: "brief" });

  const messages: Anthropic.Beta.BetaMessageParam[] = [{ role: "user", content: userPrompt(input) }];
  let text = "";
  let reached = 0;
  let finalMessage: Anthropic.Beta.BetaMessage | null = null;

  for (let turn = 0; turn < 3; turn++) {
    const stream = client.beta.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      messages,
      tools: [
        {
          type: "web_search_20250305",
          name: "web_search",
          max_uses: 6,
          user_location: { type: "approximate", country: "US" },
        },
      ],
      output_config: {
        effort: "medium",
        format: { type: "json_schema", schema: OUTPUT_FORMAT.schema },
      },
    });

    const toolInputs = new Map<number, string>();
    let lastProgress = 0;

    for await (const event of stream) {
      if (event.type === "content_block_start") {
        const block = event.content_block;
        if (block.type === "server_tool_use" && block.name === "web_search") {
          emit({ type: "stage", stage: "search" });
          const q = (block.input as { query?: unknown } | null)?.query;
          if (typeof q === "string") emit({ type: "search", query: q });
          else toolInputs.set(event.index, "");
        } else if (block.type === "web_search_tool_result") {
          emit({ type: "searchDone", results: Array.isArray(block.content) ? block.content.length : 0 });
        }
      } else if (event.type === "content_block_delta") {
        if (event.delta.type === "input_json_delta" && toolInputs.has(event.index)) {
          toolInputs.set(event.index, toolInputs.get(event.index)! + event.delta.partial_json);
        } else if (event.delta.type === "text_delta") {
          text += event.delta.text;
          while (reached < SECTION_KEYS.length && text.includes(SECTION_KEYS[reached][1])) {
            emit({ type: "stage", stage: SECTION_KEYS[reached][0] });
            reached++;
          }
          if (text.length - lastProgress > 400) {
            lastProgress = text.length;
            emit({ type: "progress", chars: text.length });
          }
        }
      } else if (event.type === "content_block_stop" && toolInputs.has(event.index)) {
        try {
          const q = JSON.parse(toolInputs.get(event.index) || "{}").query;
          if (typeof q === "string") emit({ type: "search", query: q });
        } catch {
          /* partial input; ignore */
        }
        toolInputs.delete(event.index);
      }
    }

    finalMessage = await stream.finalMessage();
    if (finalMessage.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: finalMessage.content as Anthropic.Beta.BetaContentBlockParam[] });
  }

  if (!finalMessage) throw new Error("No response from the model.");
  if (process.env.KIT_DEBUG) {
    for (const b of finalMessage.content) {
      if (b.type === "server_tool_use") console.log("[debug] search:", JSON.stringify(b.input));
      else if (b.type === "web_search_tool_result")
        console.log("[debug] results:", JSON.stringify(Array.isArray(b.content) ? b.content.map((r) => r.title).slice(0, 4) : b.content).slice(0, 400));
      else if (b.type === "text") console.log("[debug] text block:", b.text.slice(0, 160).replace(/\n/g, " "), "…", b.text.length);
      else console.log("[debug] block:", b.type, JSON.stringify(b).slice(0, 1500));
    }
  }
  if (finalMessage.stop_reason === "refusal") throw new Error("The model declined this request.");
  if (finalMessage.stop_reason === "max_tokens") throw new Error("The response was cut off (max tokens). Try again.");

  // Prefer the text of the final message (covers pause_turn continuations too).
  const finalText = finalMessage.content
    .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === "text")
    .map((b) => b.text)
    .join("");
  const raw = extractJson(finalText.includes("{") ? finalText : text);

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("The model returned malformed JSON.");
  }
  const result = KitSchema.safeParse(parsed);
  if (!result.success) {
    throw new Error("The model's JSON did not match the expected shape: " + result.error.issues[0]?.message);
  }

  return {
    input,
    kit: result.data,
    meta: {
      model: finalMessage.model ?? MODEL,
      seconds: Math.round((Date.now() - started) / 1000),
      generatedAt: new Date().toISOString(),
    },
  };
}
