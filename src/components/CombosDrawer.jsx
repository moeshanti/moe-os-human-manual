import React, { useRef, useState } from "react";
import { ACHIEVEMENTS } from "../data/achievements";
import { DISCOVERABLE_COMBOS } from "../data/combos";
import { useDialogLightDismiss } from "../utils/dialogHelper";

export default function CombosDrawer({
  open,
  onClose,
  unlockedCombos,
  unlockedAchievements,
  onFireCombo,
}) {
  const dialogRef = useRef(null);
  useDialogLightDismiss(dialogRef, open, onClose);
  const [tab, setTab] = useState("combos"); // "combos" | "trophies"

  return (
    <dialog
      ref={dialogRef}
      className="hw-dialog hw-dialog--wide"
      closedby="any"
      aria-labelledby="combos-drawer-title"
    >
      <div className="dialog-header">
        <div>
          <p className="dialog-eyebrow">CLASSIFIED KEY COMBINATIONS &amp; TROPHIES</p>
          <h1 id="combos-drawer-title" className="dialog-title">
            Combos ({unlockedCombos.length}/{DISCOVERABLE_COMBOS.length}) &amp; Achievements
          </h1>
        </div>
        <button
          type="button"
          className="dialog-close-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close combos drawer"
        >
          ✕
        </button>
      </div>

      <div className="dialog-tabs">
        <button
          type="button"
          className={`dialog-tab ${tab === "combos" ? "is-active" : ""}`}
          onClick={() => setTab("combos")}
        >
          Combos ({unlockedCombos.length}/{DISCOVERABLE_COMBOS.length})
        </button>
        <button
          type="button"
          className={`dialog-tab ${tab === "trophies" ? "is-active" : ""}`}
          onClick={() => setTab("trophies")}
        >
          Trophies ({unlockedAchievements.length}/{ACHIEVEMENTS.length})
        </button>
      </div>

      {tab === "combos" ? (
        <div className="combos-grid">
          {DISCOVERABLE_COMBOS.map((c) => {
            const unlocked = unlockedCombos.includes(c.id);
            return (
              <div
                key={c.id}
                className={`combo-card ${unlocked ? "is-unlocked" : "is-locked"}`}
              >
                <div className="combo-card-top">
                  <span className="combo-cat">{c.category}</span>
                  <span className="combo-keys-tag">
                    {unlocked ? c.keys : c.secret ? "SECRET" : c.keys}
                  </span>
                </div>
                <div className="combo-card-title">
                  {unlocked ? c.title : "Locked Combo"}
                </div>
                <p className="combo-card-hint">
                  {unlocked ? `Discovered! (${c.keys})` : `Hint: ${c.hint}`}
                </p>
                {unlocked && (
                  <button
                    type="button"
                    className="combo-replay-btn"
                    onClick={() => {
                      onFireCombo(c.id);
                      dialogRef.current?.close();
                    }}
                  >
                    Trigger Now →
                  </button>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="trophies-grid">
          {ACHIEVEMENTS.map((a) => {
            const earned = unlockedAchievements.includes(a.id);
            return (
              <div
                key={a.id}
                className={`trophy-card ${earned ? "is-earned" : "is-locked"}`}
              >
                <div className="trophy-icon" aria-hidden="true">
                  {earned ? a.icon : "🔒"}
                </div>
                <div className="trophy-meta">
                  <div className="trophy-title">{a.title}</div>
                  <p className="trophy-desc">{a.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </dialog>
  );
}
