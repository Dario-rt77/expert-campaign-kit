"use client";

import { useState } from "react";
import { CREDENTIALS, GEOGRAPHIES, LANGUAGES, type CampaignInput } from "@/lib/schema";

export type ExampleId = "cardiology" | "ee";

type Props = {
  initial?: CampaignInput | null;
  error?: string | null;
  onSubmit: (input: CampaignInput) => void;
  onExample: (id: ExampleId) => void;
};

export function InputForm({ initial, error, onSubmit, onExample }: Props) {
  const [domain, setDomain] = useState(initial?.domain ?? "");
  const [credential, setCredential] = useState<CampaignInput["credential"]>(initial?.credential ?? "PhD");
  const [rateMin, setRateMin] = useState(initial ? String(initial.rateMin) : "");
  const [rateMax, setRateMax] = useState(initial ? String(initial.rateMax) : "");
  const [language, setLanguage] = useState(initial?.language ?? "English");
  const [experts, setExperts] = useState(initial ? String(initial.expertsNeeded) : "");
  const preset = (initial?.geographies ?? ["United States"]).filter((g) => (GEOGRAPHIES as readonly string[]).includes(g));
  const [geos, setGeos] = useState<string[]>(preset);
  const [otherGeo, setOtherGeo] = useState(
    (initial?.geographies ?? []).filter((g) => !(GEOGRAPHIES as readonly string[]).includes(g)).join(", "),
  );
  const [localError, setLocalError] = useState<string | null>(null);

  function toggleGeo(g: string) {
    setGeos((cur) => (cur.includes(g) ? cur.filter((x) => x !== g) : [...cur, g]));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const min = Number(rateMin);
    const max = Number(rateMax);
    const extra = otherGeo.split(",").map((s) => s.trim()).filter(Boolean);
    const geographies = [...geos, ...extra];
    if (domain.trim().length < 2) return setLocalError("Enter a target domain.");
    if (!Number.isFinite(min) || !Number.isFinite(max) || min <= 0 || max <= 0) return setLocalError("Enter an hourly rate range.");
    if (min > max) return setLocalError("Minimum rate must be less than or equal to the maximum.");
    const n = Number(experts);
    if (!Number.isFinite(n) || n < 1) return setLocalError("Enter how many experts you need to source.");
    if (geographies.length === 0) return setLocalError("Pick at least one geography.");
    setLocalError(null);
    onSubmit({
      domain: domain.trim(),
      credential,
      rateMin: Math.round(min),
      rateMax: Math.round(max),
      geographies,
      language,
      expertsNeeded: Math.round(n),
    });
  }

  const shownError = localError ?? error;

  return (
    <main className="container form-page">
      <section className="form-main">
        <p className="eyebrow">New expert population</p>
        <h1 className="h1">Launch a recruiting campaign in minutes</h1>
        <p className="lede">
          Describe the experts a new contract needs. You get an audience brief, three positioning angles, a ready landing page, ad copy for
          LinkedIn, search and display, and a targeting brief.
        </p>

        <form className="card form" onSubmit={submit} noValidate>
          <div className="field">
            <label htmlFor="domain">Target domain</label>
            <input
              id="domain"
              className="input"
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="e.g. interventional cardiology, PhD electrical engineering"
              maxLength={160}
            />
          </div>

          <fieldset>
            <legend className="legend">Credential requirement</legend>
            <div className="chips">
              {CREDENTIALS.map((c) => (
                <button key={c} type="button" className="toggle-chip" aria-pressed={credential === c} onClick={() => setCredential(c)}>
                  {c}
                </button>
              ))}
            </div>
          </fieldset>

          <div className="row">
            <div className="field">
              <label htmlFor="rmin">Hourly rate — min (USD)</label>
              <input id="rmin" className="input" type="number" inputMode="numeric" min={1} value={rateMin} onChange={(e) => setRateMin(e.target.value)} placeholder="e.g. 120" />
            </div>
            <div className="field">
              <label htmlFor="rmax">Hourly rate — max (USD)</label>
              <input id="rmax" className="input" type="number" inputMode="numeric" min={1} value={rateMax} onChange={(e) => setRateMax(e.target.value)} placeholder="e.g. 200" />
            </div>
          </div>

          <div className="row">
            <div className="field">
              <label htmlFor="experts">Number of experts to source</label>
              <input id="experts" className="input" type="number" inputMode="numeric" min={1} value={experts} onChange={(e) => setExperts(e.target.value)} placeholder="e.g. 50" />
            </div>
            <div className="field">
              <label htmlFor="lang">Working language</label>
              <select id="lang" className="input" value={language} onChange={(e) => setLanguage(e.target.value)}>
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="legend">Eligible geographies</legend>
            <div className="chips">
              {GEOGRAPHIES.map((g) => (
                <button key={g} type="button" className="toggle-chip" aria-pressed={geos.includes(g)} onClick={() => toggleGeo(g)}>
                  {g}
                </button>
              ))}
            </div>
            <input
              className="input input-dashed"
              type="text"
              aria-label="Other geographies, comma separated"
              value={otherGeo}
              onChange={(e) => setOtherGeo(e.target.value)}
              placeholder="Other (comma separated), e.g. Singapore, Australia"
            />
          </fieldset>

          {shownError && (
            <div className="alert" role="alert">
              {shownError}
            </div>
          )}

          <div className="form-foot">
            <span className="small muted">One API call · usually 60–120 s · includes live event search</span>
            <button type="submit" className="btn btn-primary">
              Generate launch kit
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </button>
          </div>
        </form>
      </section>

      <aside className="form-aside">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, flexWrap: "wrap" }}>
          <h2 style={{ margin: 0, fontFamily: "var(--font-head)", fontSize: 18 }}>View an example</h2>
          <span className="pill pill-ok">Loads instantly · no API</span>
        </div>
        <button type="button" className="example-card" onClick={() => onExample("cardiology")}>
          <div className="example-head">
            <span className="example-icon" style={{ background: "#ffedee" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c2283a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M3 12h4l2-5 4 10 2-5h6" />
              </svg>
            </span>
            Interventional cardiology
          </div>
          <p>Board-certified MDs · United States · English · $150–250/hr · 50 experts</p>
          <span className="example-link">Open example →</span>
        </button>
        <button type="button" className="example-card" onClick={() => onExample("ee")}>
          <div className="example-head">
            <span className="example-icon" style={{ background: "#e9f0ff" }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2457c5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M13 2 4 14h7l-1 8 9-12h-7z" />
              </svg>
            </span>
            PhD electrical engineering
          </div>
          <p>PhD holders · US, Canada, UK · English · $80–150/hr · 200 experts</p>
          <span className="example-link">Open example →</span>
        </button>
        <div className="callout">
          <strong style={{ display: "block", marginBottom: 4 }}>Demo insurance</strong>
          Examples were generated with the same prompt and are bundled with the app, so they work even if the API is slow or down.
        </div>
      </aside>
    </main>
  );
}
