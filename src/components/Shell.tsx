"use client";

import { useEffect, useState } from "react";

export function TopBar({ onHome, onNew }: { onHome: () => void; onNew?: () => void }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button type="button" className="brand" onClick={onHome} aria-label="Outlier Campaign Launch Kit — back to start">
          <div className="brand-mark">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" aria-hidden="true">
              <circle cx="12" cy="12" r="8" />
              <circle cx="12" cy="12" r="2.5" />
            </svg>
          </div>
          <span className="brand-name">
            Outlier <span className="brand-sub">Campaign Launch Kit</span>
          </span>
        </button>
        {onNew ? (
          <button type="button" className="topbar-btn" onClick={onNew}>
            + New campaign
          </button>
        ) : (
          <span className="topbar-note">Internal · Growth</span>
        )}
      </div>
    </header>
  );
}

export function CopyButton({ text, label = "Copy", className = "btn btn-sm" }: { text: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(t);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for non-secure contexts.
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
  }

  return (
    <button type="button" className={className} onClick={copy} aria-live="polite">
      {copied ? "Copied ✓" : label}
    </button>
  );
}

export const ANGLE_COLOR: Record<string, string> = { A: "var(--angle-a)", B: "var(--angle-b)", C: "var(--angle-c)" };
