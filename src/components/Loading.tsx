"use client";

import { useEffect, useState } from "react";
import type { StageId } from "@/lib/generate";
import type { CampaignInput } from "@/lib/schema";

const STEPS: { id: StageId; label: string; detail: string }[] = [
  { id: "brief", label: "Reading your brief", detail: "Domain, credential, rate, geographies" },
  { id: "search", label: "Searching upcoming US conferences and events", detail: "Live web search" },
  { id: "audience", label: "Mapping where this audience congregates", detail: "Associations, journals, communities, job titles" },
  { id: "angles", label: "Drafting three positioning angles", detail: "Compensation · flexibility · frontier AI access · impact" },
  { id: "landing", label: "Writing the landing page", detail: "Outlier-branded, mobile-responsive HTML" },
  { id: "ads", label: "Writing 12 ad variants", detail: "LinkedIn · search · display, against character limits" },
  { id: "targeting", label: "Building the targeting brief", detail: "LinkedIn facets, keywords, display targeting" },
  { id: "summary", label: "Writing the summary recommendation", detail: "Channels, angles, communities and events to prioritize" },
];

type Props = {
  input: CampaignInput;
  stage: StageId;
  searches: string[];
  chars: number;
  onCancel: () => void;
  onExample: () => void;
};

export function Loading({ input, stage, searches, chars, onCancel, onExample }: Props) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const start = Date.now();
    const t = setInterval(() => setElapsed(Math.floor((Date.now() - start) / 1000)), 1000);
    return () => clearInterval(t);
  }, []);

  const idx = Math.max(0, STEPS.findIndex((s) => s.id === stage));
  // Output is ~40k characters; blend stage position and streamed characters for a believable bar.
  const pct = Math.min(97, Math.round(Math.max((idx / STEPS.length) * 100, (chars / 42000) * 100)));

  return (
    <main className="loading">
      <p className="eyebrow">Generating</p>
      <h1 className="h1" style={{ fontSize: 32 }}>
        {input.domain} · {input.credential}
      </h1>
      <p className="muted" style={{ margin: "0 0 28px" }}>
        {input.geographies.join(", ")} · {input.language} · ${input.rateMin}–{input.rateMax}/hr · {input.expertsNeeded} experts
      </p>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14 }}>
          <span style={{ fontWeight: 600 }} aria-live="polite">
            {STEPS[idx].label}…
          </span>
          <span className="muted" style={{ fontVariantNumeric: "tabular-nums" }}>
            {elapsed} s
          </span>
        </div>
        <div className="progress" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Generation progress">
          <div style={{ width: `${pct}%` }} />
        </div>
        <ol className="steps">
          {STEPS.map((s, i) => {
            const state = i < idx ? "done" : i === idx ? "active" : "todo";
            const detail = s.id === "search" && searches.length > 0 ? `Searched: ${searches.slice(-2).map((q) => `“${q}”`).join(", ")}` : s.detail;
            return (
              <li key={s.id} className="step">
                <span className={`step-icon ${state}`} aria-hidden="true">
                  {state === "done" && (
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M5 12l5 5 9-10" />
                    </svg>
                  )}
                </span>
                <div>
                  <div className={`step-label ${state}`}>{s.label}</div>
                  <div className="step-detail">{detail}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="loading-foot">
        <button type="button" className="link-btn" onClick={onCancel}>
          Cancel
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
          <span className="small muted">Taking too long?</span>
          <button type="button" className="btn" onClick={onExample}>
            View cached example instead
          </button>
        </div>
      </div>
    </main>
  );
}
