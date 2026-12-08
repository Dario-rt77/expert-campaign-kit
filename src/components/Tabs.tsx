"use client";

import { useMemo, useState } from "react";
import { LIMITS, type CampaignKit } from "@/lib/schema";
import { ANGLE_COLOR, CopyButton } from "./Shell";

type K = { kit: CampaignKit };

function NamedList({ title, items }: { title: string; items: { name: string; note: string; url: string }[] }) {
  if (items.length === 0) return null;
  return (
    <section className="card">
      <h2>{title}</h2>
      <ul className="list">
        {items.map((it) => (
          <li key={it.name}>
            <strong>
              <PlaceLink name={it.name} url={it.url} />
            </strong>
            {it.note && <span className="note"> — {it.note}</span>}
          </li>
        ))}
      </ul>
    </section>
  );
}

function PlaceLink({ name, url }: { name: string; url: string }) {
  const href = safeHref(url);
  if (!href) return <>{name}</>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="ext-link">
      {name}
      <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

function byCat(places: CampaignKit["audience"]["places"], prefix: string) {
  return places.filter((p) => p.category.toLowerCase().startsWith(prefix));
}

function safeHref(url: string): string | null {
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

/* ---------------- 1. Audience ---------------- */

export function AudienceTab({ kit }: K) {
  const a = kit.audience;
  return (
    <div className="grid-auto">
      <section className="card span-all">
        <p style={{ margin: 0, fontSize: 15, lineHeight: 1.6, color: "var(--text)" }}>{a.summary}</p>
      </section>

      <section className="card span-all">
        <div className="card-head">
          <h2>Upcoming US events</h2>
          <span className="pill pill-ok">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            From live web search · sources linked
          </span>
        </div>
        {a.upcomingEvents.length === 0 ? (
          <p className="muted small" style={{ margin: 0 }}>
            Web search found no upcoming US events for this population. See recurring conferences below.
          </p>
        ) : (
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 680 }}>
              <thead>
                <tr>
                  <th>Event</th>
                  <th>When</th>
                  <th>Where</th>
                  <th>Why it matters</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {a.upcomingEvents.map((ev) => {
                  const href = safeHref(ev.sourceUrl);
                  return (
                    <tr key={ev.name + ev.dates}>
                      <td className="strong">{ev.name}</td>
                      <td style={{ whiteSpace: "nowrap" }}>{ev.dates}</td>
                      <td>{ev.location}</td>
                      <td className="dim">{ev.whyItMatters}</td>
                      <td>
                        {href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            Link
                          </a>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <NamedList title="Professional associations" items={byCat(a.places, "association")} />
      <NamedList title="Journals" items={byCat(a.places, "journal")} />
      <NamedList title="Recurring conferences" items={byCat(a.places, "conference")} />
      <NamedList title="Online communities" items={byCat(a.places, "communit")} />

      <section className="card">
        <div className="card-head">
          <h2>Typical job titles</h2>
          <CopyButton text={a.jobTitles.join("\n")} />
        </div>
        <div className="chips">
          {a.jobTitles.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Likely search terms</h2>
          <CopyButton text={a.searchTerms.join("\n")} />
        </div>
        <div className="chips">
          {a.searchTerms.map((t) => (
            <span key={t} className="chip">
              {t}
            </span>
          ))}
        </div>
      </section>

      <section className="card span-all motivations">
        <div className="motivations-head">
          <span className="motivations-icon" aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 21s-7-4.4-9.3-9A5.2 5.2 0 0 1 12 6.6 5.2 5.2 0 0 1 21.3 12C19 16.6 12 21 12 21z" />
            </svg>
          </span>
          <h2>Expert&apos;s motivations</h2>
        </div>
        <ol className="motivations-list">
          {a.motivations.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}

/* ---------------- 2. Positioning ---------------- */

const VALUE_PROPS = ["Compensation", "Flexible hours", "Frontier AI access", "Impact"] as const;

export function PositioningTab({ kit }: K) {
  const angles = [...kit.angles].sort((x, y) => x.id.localeCompare(y.id));
  return (
    <div className="stack">
      <p className="muted" style={{ margin: 0, fontSize: 15, lineHeight: 1.6, maxWidth: 760 }}>
        Three distinct ways to pitch the same opportunity. Every ad variant on the Ad copy tab is labeled with the angle it tests.
      </p>
      <div className="grid-auto">
        {angles.map((ang) => (
          <article key={ang.id} className="card angle-card">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
              <span className="angle-badge" style={{ background: ANGLE_COLOR[ang.id] }}>
                ANGLE {ang.id}
              </span>
              <span className="small muted" style={{ fontWeight: 600 }}>
                {ang.name}
              </span>
            </div>
            <h3>{ang.headline}</h3>
            <p>
              <strong style={{ color: "var(--ink)" }}>Rationale: </strong>
              {ang.rationale}
            </p>
            <div className="chips" style={{ gap: 6 }}>
              <span className="vp-tag" style={{ fontWeight: 600 }}>
                Leads: {ang.leadValueProp}
              </span>
            </div>
          </article>
        ))}
      </div>

      <section className="card">
        <h2>Value-prop coverage</h2>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 520 }}>
            <thead>
              <tr>
                <th>Value prop</th>
                {angles.map((a) => (
                  <th key={a.id}>
                    {a.id} · {a.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {VALUE_PROPS.map((vp) => (
                <tr key={vp}>
                  <td>{vp}</td>
                  {angles.map((a) => {
                    const role = a.leadValueProp === vp ? "Lead" : "—";
                    return (
                      <td key={a.id} style={{ fontWeight: role === "Lead" ? 600 : 400, color: role === "—" ? "var(--placeholder)" : undefined }}>
                        {role}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* ---------------- 3. Landing page ---------------- */

export function LandingTab({ kit }: K) {
  const [view, setView] = useState<"preview" | "html">("preview");
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const html = kit.landingPageHtml;
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1] ?? "Landing page";

  function openTab() {
    const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
    window.open(url, "_blank", "noopener");
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }

  return (
    <div>
      <div className="toolbar">
        <div className="segmented" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "preview"} onClick={() => setView("preview")}>
            Preview
          </button>
          <button type="button" aria-pressed={view === "html"} onClick={() => setView("html")}>
            Raw HTML
          </button>
        </div>
        <div className="toolbar-group">
          {view === "preview" && (
            <div className="segmented" role="group" aria-label="Device width">
              <button type="button" aria-pressed={device === "desktop"} aria-label="Desktop width" onClick={() => setDevice("desktop")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <rect x="3" y="4" width="18" height="12" rx="2" />
                  <path d="M8 20h8M12 16v4" />
                </svg>
              </button>
              <button type="button" aria-pressed={device === "mobile"} aria-label="Mobile width" onClick={() => setDevice("mobile")}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <rect x="7" y="3" width="10" height="18" rx="2" />
                  <path d="M11 18h2" />
                </svg>
              </button>
            </div>
          )}
          <button type="button" className="btn" onClick={openTab}>
            Open in new tab
          </button>
          <CopyButton text={html} label="Copy HTML" className="btn btn-primary" />
        </div>
      </div>

      {view === "preview" ? (
        <div className="preview-stage">
          <div className="preview-frame" style={{ maxWidth: device === "mobile" ? 390 : 1120 }}>
            <div className="preview-bar">
              <span className="dot" />
              <span className="dot" />
              <span className="dot" />
              <span className="label">{title}</span>
            </div>
            {/* No allow-scripts: generated HTML is untrusted and must not run code. */}
            <iframe title="Generated landing page preview" sandbox="allow-popups" srcDoc={html} />
          </div>
        </div>
      ) : (
        <pre className="code" tabIndex={0} aria-label="Landing page HTML source">
          {html}
        </pre>
      )}
      <p className="small muted" style={{ marginTop: 12 }}>
        Self-contained HTML: inline CSS, no scripts. Ready to drop into the CMS or host as-is.
      </p>
    </div>
  );
}

/* ---------------- 4. Ads ---------------- */

type AdField = { label: string; text: string; limit: number };
type AdItem = { angle: string; fields: AdField[] };

function AdCard({ ad, angleNames }: { ad: AdItem; angleNames: Record<string, string> }) {
  const copyText = ad.fields.map((f) => `${f.label}: ${f.text}`).join("\n");
  return (
    <article className="ad-card">
      <div className="ad-top">
        <span className="angle-badge" style={{ background: ANGLE_COLOR[ad.angle] }}>
          {ad.angle} · {angleNames[ad.angle] ?? ""}
        </span>
        <CopyButton text={copyText} className="btn btn-xs" />
      </div>
      {ad.fields.map((f) => {
        const n = [...f.text].length;
        const over = n > f.limit;
        return (
          <div key={f.label}>
            <div className="ad-field-head">
              <span>{f.label}</span>
              <span className={over ? "over" : undefined}>
                {over ? "Over limit · " : ""}
                {n}/{f.limit}
              </span>
            </div>
            <div className={`ad-text${over ? " over" : ""}`}>{f.text}</div>
          </div>
        );
      })}
    </article>
  );
}

export function AdsTab({ kit }: K) {
  const [filter, setFilter] = useState<"All" | "LinkedIn" | "Search" | "Display">("All");
  const angleNames = useMemo(() => Object.fromEntries(kit.angles.map((a) => [a.id, a.name])), [kit.angles]);

  const byChannel = (c: string) => kit.ads.filter((a) => a.channel.toLowerCase() === c.toLowerCase());
  const groups: { key: "LinkedIn" | "Search" | "Display"; limits: string; ads: AdItem[] }[] = [
    {
      key: "LinkedIn",
      limits: `Intro text ≤${LIMITS.linkedin.introText} before truncation · headline ≤${LIMITS.linkedin.headline}`,
      ads: byChannel("LinkedIn").map((a) => ({
        angle: a.angle,
        fields: [
          { label: "Intro text", text: a.body, limit: LIMITS.linkedin.introText },
          { label: "Headline", text: a.headline, limit: LIMITS.linkedin.headline },
        ],
      })),
    },
    {
      key: "Search",
      limits: `Headline ≤${LIMITS.search.headline} · description ≤${LIMITS.search.description}`,
      ads: byChannel("Search").map((a) => ({
        angle: a.angle,
        fields: [
          { label: "Headline", text: a.headline, limit: LIMITS.search.headline },
          { label: "Description", text: a.body, limit: LIMITS.search.description },
        ],
      })),
    },
    {
      key: "Display",
      limits: `Headline ≤${LIMITS.display.headline} · description ≤${LIMITS.display.description}`,
      ads: byChannel("Display").map((a) => ({
        angle: a.angle,
        fields: [
          { label: "Headline", text: a.headline, limit: LIMITS.display.headline },
          { label: "Description", text: a.body, limit: LIMITS.display.description },
        ],
      })),
    },
  ];
  const overCount = groups.flatMap((g) => g.ads.flatMap((a) => a.fields)).filter((f) => [...f.text].length > f.limit).length;

  return (
    <div className="stack">
      <div className="toolbar" style={{ marginBottom: 0 }}>
        <div className="segmented" role="group" aria-label="Channel">
          {(["All", "LinkedIn", "Search", "Display"] as const).map((f) => (
            <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)}>
              {f}
            </button>
          ))}
        </div>
        <div className="legend-row">
          {kit.angles.map((a) => (
            <span key={a.id}>
              <i style={{ background: ANGLE_COLOR[a.id] }} />
              {a.id} · {a.name}
            </span>
          ))}
        </div>
      </div>
      {overCount > 0 && (
        <div className="alert">
          {overCount} field{overCount > 1 ? "s are" : " is"} over the platform character limit and flagged below. Trim before uploading.
        </div>
      )}
      {groups
        .filter((g) => filter === "All" || g.key === filter)
        .map((g) => (
          <section key={g.key}>
            <div className="channel-head">
              <h2>{g.key}</h2>
              <span className="small muted">{g.limits}</span>
            </div>
            <div className="ad-grid">
              {g.ads.map((ad, i) => (
                <AdCard key={i} ad={ad} angleNames={angleNames} />
              ))}
            </div>
          </section>
        ))}
    </div>
  );
}

/* ---------------- 5. Targeting ---------------- */

function Facet({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <h3 style={{ margin: "0 0 8px", fontSize: 12, textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--subtle)" }}>{title}</h3>
      <div className="chips" style={{ gap: 6 }}>
        {items.map((t) => (
          <span key={t} className="chip">
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}

function parseKeyword(raw: string): { keyword: string; matchType: string } {
  const k = raw.trim();
  if (k.startsWith("[") && k.endsWith("]")) return { keyword: k.slice(1, -1), matchType: "Exact" };
  if (k.length > 1 && /^["“]/.test(k) && /["”]$/.test(k)) return { keyword: k.slice(1, -1), matchType: "Phrase" };
  return { keyword: k, matchType: "Broad" };
}

const facetsText = (facets: { facet: string; values: string[] }[]) => facets.map((f) => `${f.facet}: ${f.values.join(", ")}`).join("\n");

export function TargetingTab({ kit }: K) {
  const t = kit.targeting;
  const kwText = t.searchKeywords.join("\n");
  const keywords = t.searchKeywords.map(parseKeyword);

  return (
    <div className="grid-auto">
      <section className="card span-all">
        <div className="card-head">
          <h2>LinkedIn targeting</h2>
          <CopyButton text={facetsText(t.linkedin)} label="Copy all" />
        </div>
        <div className="facet-grid">
          {t.linkedin.map((f) => (
            <Facet key={f.facet} title={f.facet} items={f.values} />
          ))}
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Search keywords</h2>
          <CopyButton text={kwText} />
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>Keyword</th>
              <th style={{ textAlign: "right", paddingRight: 0 }}>Match</th>
            </tr>
          </thead>
          <tbody>
            {keywords.map((k) => (
              <tr key={k.keyword + k.matchType}>
                <td>{k.keyword}</td>
                <td className="dim" style={{ textAlign: "right", paddingRight: 0 }}>
                  {k.matchType}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div style={{ marginTop: 14, display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <p className="small muted" style={{ margin: 0 }}>
            <strong style={{ color: "var(--ink)" }}>Negatives:</strong> {t.negativeKeywords.join(", ")}
          </p>
          <CopyButton text={t.negativeKeywords.map((n) => `-${n}`).join("\n")} label="Copy" className="btn btn-xs" />
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>Display targeting</h2>
          <CopyButton text={facetsText(t.display)} />
        </div>
        <dl className="dl">
          {t.display.map((f) => (
            <div key={f.facet}>
              <dt>{f.facet}</dt>
              <dd>{f.values.join(", ")}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

/* ---------------- 6. Summary recommendation ---------------- */

export function SummaryTab({ kit }: K) {
  const recs = kit.summary.recommendations;
  const kind = (k: string) => recs.filter((r) => r.kind.toLowerCase() === k);
  const channels = kind("channel");
  const communities = kind("community").slice(0, 3);
  const events = kind("event");
  const angle = (id: string) => kit.angles.find((a) => a.id === id.trim().toUpperCase());
  const place = (name: string) => kit.audience.places.find((p) => p.name.toLowerCase() === name.toLowerCase());
  const event = (name: string) => kit.audience.upcomingEvents.find((e) => e.name.toLowerCase() === name.toLowerCase());

  const plain = [
    `Summary: ${kit.summary.overview}`,
    "",
    "Channels:",
    ...channels.map((c) => `- ${c.name} — Angle ${c.detail}${angle(c.detail) ? ` (${angle(c.detail)!.name})` : ""}: ${c.why}`),
    "",
    "Top communities:",
    ...communities.map((c) => `- ${c.name} — ${c.detail}: ${c.why}`),
    ...(events.length ? ["", "Events:", ...events.map((e) => `- ${e.detail}: ${e.name}${event(e.name) ? ` (${event(e.name)!.dates})` : ""} — ${e.why}`)] : []),
  ].join("\n");

  return (
    <div className="stack">
      <section className="card summary-hero">
        <div className="card-head">
          <h2>Recommendation</h2>
          <CopyButton text={plain} label="Copy summary" />
        </div>
        <p>{kit.summary.overview}</p>
      </section>

      <section className="card">
        <h2>1 · Recommended marketing channels and the angle for each</h2>
        <div className="table-wrap">
          <table className="table" style={{ minWidth: 620 }}>
            <thead>
              <tr>
                <th>Channel</th>
                <th>Lead angle</th>
                <th>Why</th>
              </tr>
            </thead>
            <tbody>
              {channels.map((c) => {
                const a = angle(c.detail);
                return (
                  <tr key={c.name}>
                    <td className="strong">{c.name}</td>
                    <td style={{ whiteSpace: "nowrap" }}>
                      {a ? (
                        <span className="angle-badge" style={{ background: ANGLE_COLOR[a.id] }}>
                          {a.id} · {a.name}
                        </span>
                      ) : (
                        c.detail
                      )}
                    </td>
                    <td className="dim">{c.why}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="grid-auto">
        <section className="card">
          <h2>2 · Top 3 associations and communities</h2>
          <ol className="rank-list">
            {communities.map((c) => {
              const p = place(c.name);
              return (
                <li key={c.name}>
                  <div className="strong">
                    <PlaceLink name={c.name} url={p?.url ?? ""} />
                  </div>
                  <div className="small" style={{ color: "var(--accent-text)", fontWeight: 600, margin: "2px 0 4px" }}>
                    {c.detail}
                  </div>
                  <div className="small muted">{c.why}</div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className="card">
          <h2>3 · Events to sponsor or attend</h2>
          {events.length === 0 ? (
            <p className="small muted" style={{ margin: 0 }}>
              No upcoming US events were found for this population, so none are recommended.
            </p>
          ) : (
            <ul className="event-list">
              {events.map((e) => {
                const ev = event(e.name);
                const href = ev ? safeHref(ev.sourceUrl) : null;
                return (
                  <li key={e.name}>
                    <span className={`action-tag action-${e.detail.toLowerCase()}`}>{e.detail}</span>
                    <div>
                      <div className="strong">
                        {href ? (
                          <a href={href} target="_blank" rel="noopener noreferrer" className="ext-link">
                            {e.name}
                          </a>
                        ) : (
                          e.name
                        )}
                      </div>
                      {ev && (
                        <div className="small muted">
                          {ev.dates} · {ev.location}
                        </div>
                      )}
                      <div className="small" style={{ marginTop: 4, color: "var(--muted)" }}>
                        {e.why}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
