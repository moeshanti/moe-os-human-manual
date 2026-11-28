import React from "react";
import { APP_VERSION } from "../config/version";
import SpriteAvatar from "./SpriteAvatar";

export default function SplashScreen({
  activeOperator,
  onEnterConsole,
  onSwitchOperator,
}) {
  const isHaloush = Boolean(activeOperator?.isHaloush);

  return (
    <main className="splash-shell">
      <div className="splash-card">
        <header className="splash-topbar">
          <span className="version-pill">v{APP_VERSION}</span>
          <span className="classified-pill">
            CLASSIFIED EXCERPT • PAGES 14–16 OF 412
          </span>
        </header>

        <div className="splash-hero">
          <div className="splash-moe-wrap">
            <SpriteAvatar
              kind="moe"
              expression="happy"
              ringColor="#2563EB"
              size="xl"
              alt="Moe smiling portrait"
            />
            <span className="hardware-serial">UNIT: MOE-01 • REV 2026</span>
          </div>

          <div className="splash-title-block">
            <p className="eyebrow-tag">LEAKED HUMAN OPERATIONS MANUAL</p>
            <h1 className="splash-title">MOE-OS™</h1>
            <p className="splash-subtitle">
              The Official Human User Manual &amp; Tactile Control Console
            </p>
          </div>
        </div>

        {/* Pre-Loaded Default VIP Operator Card */}
        <section
          className="splash-operator-card"
          aria-label="Active Operator Profile"
        >
          <SpriteAvatar
            kind={isHaloush ? "hala" : "guest"}
            expression="smile"
            guestSrc={activeOperator?.guestAvatar}
            ringColor="#FF5C00"
            size="sm"
            alt={`${activeOperator?.name || "Haloush"} avatar`}
          />
          <div className="splash-operator-meta">
            <div className="operator-kicker">
              ACTIVE OPERATOR:{" "}
              <strong>{(activeOperator?.name || "Haloush").toUpperCase()}</strong>
            </div>
            <div className="operator-clearance">
              CLEARANCE:{" "}
              <span>
                {activeOperator?.clearance || "VIP INNER CIRCLE (DEFAULT)"}
              </span>
            </div>
            <button
              type="button"
              className="text-link-btn"
              onClick={onSwitchOperator}
            >
              Not {activeOperator?.name || "Haloush"}? Switch Operator or + Add Your Name
            </button>
          </div>
        </section>

        <aside className="splash-disclaimer" aria-label="Safety Warning">
          <span className="disclaimer-icon" aria-hidden="true">
            ⚠️
          </span>
          <p>
            <strong>CAUTION:</strong> Pressing <code>BLACK</code> without
            supervision or asking <em>&ldquo;Did I push a wrong button?&rdquo;</em>{" "}
            may trigger immediate <strong>Diplomatic Overthinking</strong>{" "}
            (<code>Orange SHIFT + White</code>).
          </p>
        </aside>

        <button
          type="button"
          className="cta-primary-btn"
          onClick={onEnterConsole}
        >
          <span>OPEN CONTROL CONSOLE</span>
          <span className="cta-arrow" aria-hidden="true">
            →
          </span>
        </button>

        <p className="splash-footnote">
          Tap above to initialize tactile hardware audio, voiceovers &amp; live telemetry.
        </p>
      </div>
    </main>
  );
}
