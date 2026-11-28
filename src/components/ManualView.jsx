import React, { useState } from "react";
import { APP_VERSION } from "../config/version";
import {
  MANUAL_HARDWARE_SPEC,
  MANUAL_TROUBLESHOOTING,
  REDACTED_SNIPPETS,
} from "../data/manualPages";
import SpriteAvatar from "./SpriteAvatar";

export default function ManualView() {
  const [revealed, setRevealed] = useState({});

  const toggleReveal = (page) => {
    setRevealed((prev) => ({ ...prev, [page]: !prev[page] }));
  };

  return (
    <article className="panel-card manual-view" aria-label="Leaked Pages 14 to 16 of MOE-OS Manual">
      <header className="manual-cover-strip">
        <SpriteAvatar
          kind="moe"
          expression="overthink"
          ringColor="#FF5C00"
          size="sm"
          alt="Moe Manual Stamp"
        />
        <div className="manual-header-meta">
          <div className="manual-classification">
            CLASSIFICATION: INTERNAL HARDWARE EXCERPT • PAGES 14–16 OF 412
          </div>
          <h2 className="panel-title">
            MOE-OS™ Official Human Operations Manual
          </h2>
          <p className="manual-subtitle">
            Prepared exclusively after Operator Haloush inquired:{" "}
            <em>&ldquo;Did I push a wrong button?&rdquo;</em>
          </p>
        </div>
      </header>

      <section className="manual-section">
        <h3>Page 14 — Hardware Switch Schematic</h3>
        <div className="manual-table-wrap" tabIndex={0} role="region" aria-label="Hardware switch specification table">
          <table className="manual-table">
            <thead>
              <tr>
                <th>Key</th>
                <th>Code</th>
                <th>Nominal Behavior</th>
                <th>Manufacturer Warning</th>
              </tr>
            </thead>
            <tbody>
              {MANUAL_HARDWARE_SPEC.map((row) => (
                <tr key={row.key}>
                  <td><strong>{row.key}</strong></td>
                  <td><code>{row.code}</code></td>
                  <td>{row.behavior}</td>
                  <td>{row.warning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="manual-section">
        <h3>Page 15 — Field Troubleshooting Protocol</h3>
        <div className="troubleshoot-list">
          {MANUAL_TROUBLESHOOTING.map((item) => (
            <div key={item.symptom} className="troubleshoot-card">
              <div className="ts-symptom">SYMPTOM: {item.symptom}</div>
              <div className="ts-cause">
                <strong>Root Cause:</strong> {item.cause}
              </div>
              <div className="ts-fix">
                <strong>Approved Fix:</strong> {item.fix}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="manual-section">
        <h3>Page 16 — Leaked [REDACTED] Index (Pages 17–412)</h3>
        <p className="manual-hint">
          Tap any classified blacked-out bar below to temporarily declassify it.
        </p>
        <div className="redacted-list">
          {REDACTED_SNIPPETS.map((r) => {
            const isOpen = Boolean(revealed[r.page]);
            return (
              <div key={r.page} className="redacted-card">
                <div className="redacted-top">
                  <span className="redacted-page">{r.page}</span>
                  <strong>{r.title}</strong>
                </div>
                <button
                  type="button"
                  className={`redacted-bar ${isOpen ? "is-revealed" : ""}`}
                  onClick={() => toggleReveal(r.page)}
                  aria-expanded={isOpen}
                >
                  {isOpen ? r.secret : "████████████ [REDACTED — TAP TO DECLASSIFY] ████████████"}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <footer className="manual-footer">
        <span>DOC-ID: MOE-412-HALOUSH-REV</span>
        <span>APP_VERSION v{APP_VERSION}</span>
      </footer>
    </article>
  );
}
