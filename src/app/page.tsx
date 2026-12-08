"use client";

import { useRef, useState } from "react";
import { TopBar } from "@/components/Shell";
import { InputForm, type ExampleId } from "@/components/InputForm";
import { Loading } from "@/components/Loading";
import { Results } from "@/components/Results";
import type { CampaignInput, KitPackage } from "@/lib/schema";
import type { GenEvent, StageId } from "@/lib/generate";
import cardiology from "@/data/examples/cardiology.json";
import ee from "@/data/examples/ee.json";

const EXAMPLES: Record<ExampleId, KitPackage> = {
  cardiology: { ...(cardiology as KitPackage), meta: { ...(cardiology as KitPackage).meta, cached: true } },
  ee: { ...(ee as KitPackage), meta: { ...(ee as KitPackage).meta, cached: true } },
};

type View = "form" | "loading" | "results";

export default function Home() {
  const [view, setView] = useState<View>("form");
  const [input, setInput] = useState<CampaignInput | null>(null);
  const [pkg, setPkg] = useState<KitPackage | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [stage, setStage] = useState<StageId>("brief");
  const [searches, setSearches] = useState<string[]>([]);
  const [chars, setChars] = useState(0);
  const abortRef = useRef<AbortController | null>(null);

  function showExample(id: ExampleId) {
    abortRef.current?.abort();
    setPkg(EXAMPLES[id]);
    setError(null);
    setView("results");
    window.scrollTo(0, 0);
  }

  function reset() {
    abortRef.current?.abort();
    setView("form");
    window.scrollTo(0, 0);
  }

  async function generate(next: CampaignInput) {
    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setInput(next);
    setError(null);
    setStage("brief");
    setSearches([]);
    setChars(0);
    setView("loading");
    window.scrollTo(0, 0);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `Request failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let finished = false;
      while (!finished) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let nl: number;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line) continue; // heartbeat
          const ev = JSON.parse(line) as GenEvent;
          if (ev.type === "stage") setStage(ev.stage);
          else if (ev.type === "search") setSearches((s) => [...s, ev.query]);
          else if (ev.type === "progress") setChars(ev.chars);
          else if (ev.type === "error") throw new Error(ev.message);
          else if (ev.type === "done") {
            setPkg(ev.pkg);
            setView("results");
            window.scrollTo(0, 0);
            finished = true;
          }
        }
      }
      if (!finished) throw new Error("The connection closed before the package was ready. Try again, or open a cached example.");
    } catch (err) {
      if (ctrl.signal.aborted) return;
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setView("form");
    }
  }

  return (
    <>
      <TopBar onHome={reset} onNew={view === "results" ? reset : undefined} />
      {view === "form" && <InputForm initial={input} error={error} onSubmit={generate} onExample={showExample} />}
      {view === "loading" && input && (
        <Loading input={input} stage={stage} searches={searches} chars={chars} onCancel={reset} onExample={() => showExample(pickExample(input))} />
      )}
      {view === "results" && pkg && <Results key={pkg.meta.generatedAt + pkg.input.domain} pkg={pkg} />}
    </>
  );
}

/** Choose the cached example closest to what the user asked for. */
function pickExample(input: CampaignInput): ExampleId {
  const medical = /md|medic|cardio|clinic|physician|surg|oncol|nurs|health|pharm/i.test(`${input.domain} ${input.credential}`);
  return medical ? "cardiology" : "ee";
}
