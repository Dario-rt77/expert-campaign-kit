"use client";

import { useState } from "react";
import type { KitPackage } from "@/lib/schema";
import { AudienceTab, PositioningTab, LandingTab, AdsTab, TargetingTab, SummaryTab } from "./Tabs";

const TABS = [
  { id: "audience", label: "1 · Audience brief" },
  { id: "positioning", label: "2 · Positioning" },
  { id: "landing", label: "3 · Landing page" },
  { id: "ads", label: "4 · Ad copy" },
  { id: "targeting", label: "5 · Targeting" },
  { id: "summary", label: "6 · Summary recommendation" },
] as const;
type TabId = (typeof TABS)[number]["id"];

export function Results({ pkg }: { pkg: KitPackage }) {
  const [tab, setTab] = useState<TabId>("audience");
  const { input, kit, meta } = pkg;

  function onKey(e: React.KeyboardEvent, i: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const next = (i + (e.key === "ArrowRight" ? 1 : TABS.length - 1)) % TABS.length;
    setTab(TABS[next].id);
    document.getElementById(`tab-${TABS[next].id}`)?.focus();
  }

  return (
    <>
      <div className="results-head">
        <div className="container">
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
            {meta.cached ? <span className="pill pill-warn">Cached example</span> : <span className="pill pill-ok">Generated live</span>}
            <span className="small muted">
              {meta.model} · {meta.seconds} s
            </span>
          </div>
          <h1 className="results-title">
            {input.domain} · {input.credential}
          </h1>
          <p className="results-sub">
            {input.geographies.join(", ")} · {input.language} · ${input.rateMin}–{input.rateMax}/hr
            {input.expertsNeeded ? ` · ${input.expertsNeeded} experts to source` : ""}
          </p>
          <div className="tabs" role="tablist" aria-label="Result sections">
            {TABS.map((t, i) => (
              <button
                key={t.id}
                id={`tab-${t.id}`}
                role="tab"
                className="tab"
                aria-selected={tab === t.id}
                aria-controls={`panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onKey(e, i)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <main className="container panel" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "audience" && <AudienceTab kit={kit} />}
        {tab === "positioning" && <PositioningTab kit={kit} />}
        {tab === "landing" && <LandingTab kit={kit} />}
        {tab === "ads" && <AdsTab kit={kit} />}
        {tab === "targeting" && <TargetingTab kit={kit} />}
        {tab === "summary" && <SummaryTab kit={kit} />}
      </main>
    </>
  );
}
