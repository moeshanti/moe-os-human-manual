import React, { useState } from "react";
import { APP_VERSION } from "../config/version";
import {
  MANUAL_ROWS,
  REDACTED_PAGES,
  TROUBLESHOOTING,
} from "../data/manualPages";
import SpriteAvatar from "./SpriteAvatar";

function ButtonBadge({ btn }) {
  return (
    <span className={`manual-key-pill pill-${btn.id}`}>
      <span aria-hidden="true">{btn.emoji}</span>
      <span>{btn.label}</span>
    </span>
  );
}

function ButtonSequence({ buttons }) {
  return (
    <span className="manual-btn-seq">
      {buttons.map((b, i) => (
        <React.Fragment key={`${b.id}-${i}`}>
          {i > 0 && <span className="manual-plus">+</span>}
          <ButtonBadge btn={b} />
        </React.Fragment>
      ))}
    </span>
  );
}

export default function ManualView() {
  const [peek404, setPeek404] = useState(false);

  return (
    <article className="manual-doc">
      <header className="manual-cover">
        <SpriteAvatar
          kind="moe"
          expression="happy"
          size="md"
          alt="Moe smirk portrait"
        />
        <div className="manual-cover-text">
          <div className="manual-stamp">LEAKED JOKE GUIDE • PAGES 14–16</div>
          <h2>
            MOE&apos;S BUTTONS
            <br />
            Official Friendship Field Guide
          </h2>
          <p>
            Prepared exclusively after Hallouche innocently asked:{" "}
            <em>&ldquo;Did I push a wrong button?&rdquo;</em>
          </p>
        </div>
      </header>

      <section className="manual-page">
        <h3>Page 14 — Every Button Explained (Simply!)</h3>
        <div className="manual-table-wrap">
          <table className="manual-table">
            <thead>
              <tr>
                <th>Button</th>
                <th>Nickname</th>
                <th>What Happens</th>
                <th>Best Tip</th>
              </tr>
            </thead>
            <tbody>
              {MANUAL_ROWS.map((row) => (
                <tr key={row.id}>
                  <td>
                    <div className="manual-btn-grid">
                      {row.buttons.map((btn) => (
                        <ButtonBadge key={btn.id} btn={btn} />
                      ))}
                    </div>
                  </td>
                  <td>
                    <strong>{row.nickname}</strong>
                  </td>
                  <td>{row.whatHappens}</td>
                  <td>{row.tip}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="manual-page">
        <h3>Page 15 — Quick Rescue Guide</h3>
        <div className="troubleshooting-grid">
          {TROUBLESHOOTING.map((item) => (
            <div key={item.symptom} className="ts-card">
              <div className="ts-symptom">
                <span>🚨 {item.symptom}</span>
                <ButtonSequence buttons={item.buttons} />
              </div>
              <div className="ts-line">
                <strong>What happened:</strong> {item.cause}
              </div>
              <div className="ts-line">
                <strong>Easy fix:</strong>{" "}
                <ButtonSequence buttons={item.fixButtons} />{" "}
                <span className="ts-fix-text">{item.fixText}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="manual-page">
        <h3>Page 16 — Top Secret Bonus Pages</h3>
        <p className="manual-note">
          The rest of the 412 pages are top secret — except one leaked cheat page below:
        </p>
        <div className="redacted-list">
          {REDACTED_PAGES.map((r) => (
            <div key={r.page} className="redacted-item">
              <div className="redacted-head">
                <div>
                  <span className="redacted-page">{r.page}</span>
                  <strong>{r.title}</strong>
                </div>
                <button
                  type="button"
                  className="ghost-btn"
                  onClick={() => (!r.locked ? setPeek404((v) => !v) : null)}
                  disabled={r.locked}
                >
                  {r.locked ? "🔒 Top Secret" : peek404 ? "Hide Clue" : "Peek Clue"}
                </button>
              </div>
              {!r.locked && peek404 && (
                <div className="clue-reveal">
                  <ButtonSequence buttons={r.clueButtons} />{" "}
                  <span>{r.clue}</span>
                </div>
              )}
              {r.locked && (
                <div className="redacted-bar" aria-hidden="true">
                  ██████████████████████████████████████
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      <footer className="manual-footer">
        <span>Official Hallouche Leak Edition</span>
        <span>v{APP_VERSION}</span>
      </footer>
    </article>
  );
}
