import Anthropic from "@anthropic-ai/sdk";
import { InputSchema } from "@/lib/schema";
import { generateKit, type GenEvent } from "@/lib/generate";

export const runtime = "nodejs";
export const maxDuration = 300; // web search + ~10k output tokens can take 60–120 s
export const dynamic = "force-dynamic";

function friendlyError(err: unknown): string {
  if (err instanceof Anthropic.AuthenticationError) return "The server's Anthropic API key is missing or invalid.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the Anthropic API. Wait a moment and retry.";
  if (err instanceof Anthropic.APIConnectionError) return "Could not reach the Anthropic API.";
  if (err instanceof Anthropic.APIError) return `Anthropic API error (${err.status ?? "unknown"}): ${err.message}`;
  return err instanceof Error ? err.message : "Unknown error";
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }
  const parsed = InputSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: parsed.error.issues[0]?.message ?? "Invalid input" }, { status: 400 });
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (e: GenEvent) => controller.enqueue(encoder.encode(JSON.stringify(e) + "\n"));
      // Keep the connection warm through long silent stretches (search, thinking).
      const heartbeat = setInterval(() => controller.enqueue(encoder.encode("\n")), 10_000);
      try {
        const pkg = await generateKit(parsed.data, send);
        send({ type: "done", pkg });
      } catch (err) {
        console.error("generate failed", err);
        send({ type: "error", message: friendlyError(err) });
      } finally {
        clearInterval(heartbeat);
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
