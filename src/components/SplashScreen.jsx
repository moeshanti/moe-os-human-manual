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
          <span className="version-pill">v{APP_VERSION} • 3D EDITION</span>
          <span className="classified-pill">
            THE UNOFFICIAL FRIEND GAME
          </span>
        </header>

        <div className="splash-hero">
          <div className="splash-duo-avatars">
            <SpriteAvatar
              kind="moe"
              expression="happy"
              ringColor="#2563EB"
              size="lg"
              alt="Moe smiling portrait"
            />
            <SpriteAvatar
              kind={isHaloush ? "hala" : "guest"}
              expression="smile"
              guestSrc={activeOperator?.guestAvatar}
              ringColor="#FF5C00"
              size="md"
              alt={`${activeOperator?.name || "Haloush"} portrait`}
            />
          </div>

          <div className="splash-title-block">
            <h1 className="splash-title">Moe&apos;s Buttons</h1>
            <p className="splash-subtitle">
              3D Miniature Keyboard • 0–100° Mood Thermometer • Uni Favors!
            </p>
          </div>
        </div>

        <section className="splash-operator-card" aria-label="Player Profile">
          <div className="splash-operator-meta">
            <div className="operator-kicker">
              Playing as <strong>{activeOperator?.name || "Haloush"}</strong>{" "}
              <span className="uni-tag">
                {activeOperator?.clearance || "Friends Since Uni 🎓"}
              </span>
            </div>
            <p className="operator-perk-line">
              Starting with <strong>{activeOperator?.favors ?? 5} 🎟️ Uni Favors</strong> + two-way voice banter!
            </p>
            <button
              type="button"
              className="text-link-btn"
              onClick={onSwitchOperator}
            >
              Not {activeOperator?.name || "Haloush"}? Switch Player or + Add Your Name
            </button>
          </div>
        </section>

        <aside className="splash-disclaimer" aria-label="Inside Joke Tip">
          <span aria-hidden="true">😂</span>
          <p>
            <strong>Rule #1:</strong> Don&apos;t accidentally tap{" "}
            <strong>Orange SHIFT + White</strong> unless you want to hear Moe
            overthink for four whole paragraphs!
          </p>
        </aside>

        <button
          type="button"
          className="cta-primary-btn"
          onClick={onEnterConsole}
        >
          <span>PLAY IN 3D NOW</span>
          <span aria-hidden="true">🎮</span>
        </button>

        <p className="splash-footnote">
          Tap Play to turn on sound effects, music &amp; Moe + Haloush&apos;s voices!
        </p>
      </div>
    </main>
  );
}
