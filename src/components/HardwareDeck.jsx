import React, { useEffect, useRef, useState } from "react";
import { KEY_COMBO_PREVIEW } from "../data/combos";

export default function HardwareDeck({
  armedModifier, // null | "shift" | "alt"
  onToggleModifier,
  onTriggerKey,
  onReset,
  unlockedCombos,
  totalCombos,
  onOpenCombos,
  blackHoldProgress, // 0..1
  onBlackDown,
  onBlackUp,
}) {
  const [pressedKey, setPressedKey] = useState(null);
  const flashTimer = useRef(null);
  const pointerHandledRef = useRef(false);

  const flashKey = (keyId) => {
    setPressedKey(keyId);
    window.clearTimeout(flashTimer.current);
    flashTimer.current = window.setTimeout(() => setPressedKey(null), 150);
  };

  useEffect(() => {
    return () => window.clearTimeout(flashTimer.current);
  }, []);

  const getPreview = (baseKey, defaultSub) => {
    if (!armedModifier) return { text: defaultSub, morphed: false, unlocked: false };
    const map = KEY_COMBO_PREVIEW[armedModifier];
    const info = map?.[baseKey];
    if (!info) return { text: defaultSub, morphed: false, unlocked: false };
    const isUnlocked = unlockedCombos.includes(info.id);
    return {
      text: isUnlocked ? info.label : "??? SECRET",
      morphed: true,
      unlocked: isUnlocked,
    };
  };

  const handlePrimaryTap = (baseKey) => {
    flashKey(baseKey);
    onTriggerKey(baseKey);
  };

  const bluePrev = getPreview("blue", "Charm");
  const whitePrev = getPreview("white", "Calm");
  const blackPrev = getPreview("black", "Tap / Hold");
  const foodPrev = getPreview("food", "Feed");
  const drinkPrev = getPreview("drink", "Fairuz");
  const lovePrev = getPreview("love", "Hearts");
  const giftPrev = getPreview("gift", "Accept");
  const bribePrev = getPreview("bribe", "Buy Forgiveness!");

  return (
    <section className="hardware-deck" aria-label="MOE-OS Control Keypad">
      {/* Live Combo Banner */}
      <div
        className={`combo-banner ${
          armedModifier === "shift"
            ? "is-shift"
            : armedModifier === "alt"
            ? "is-alt"
            : ""
        }`}
        aria-live="polite"
      >
        {armedModifier === "shift" ? (
          <span>
            ⚡ <strong>ORANGE SHIFT ARMED</strong> — Tap any key to fire a combo! (Tap SHIFT to cancel)
          </span>
        ) : armedModifier === "alt" ? (
          <span>
            ✨ <strong>ALT ARMED</strong> — Tap any key for hidden alternate mode! (Tap ALT to cancel)
          </span>
        ) : (
          <span>
            🎛️ <strong>CONSOLE READY</strong> — Tap a key, hold <code>BLACK</code> until the red ring fills, or arm <code>SHIFT</code> / <code>ALT</code>
          </span>
        )}
      </div>

      {/* Row 1: Primary Mood Keys */}
      <div className="deck-section-label">PRIMARY MOOD KEYS</div>
      <div className="primary-keys-grid">
        <button
          type="button"
          className={`hw-key hw-key--blue ${pressedKey === "blue" ? "is-pressed" : ""} ${
            bluePrev.morphed ? "is-combo-target" : ""
          }`}
          onClick={() => handlePrimaryTap("blue")}
        >
          <span className="key-led key-led--blue" aria-hidden="true" />
          <span className="key-title">BLUE</span>
          <span className="key-sub">{bluePrev.text}</span>
        </button>

        <button
          type="button"
          className={`hw-key hw-key--white ${pressedKey === "white" ? "is-pressed" : ""} ${
            whitePrev.morphed ? "is-combo-target" : ""
          }`}
          onClick={() => handlePrimaryTap("white")}
        >
          <span className="key-led key-led--white" aria-hidden="true" />
          <span className="key-title">WHITE</span>
          <span className="key-sub">{whitePrev.text}</span>
        </button>

        <button
          type="button"
          className={`hw-key hw-key--black ${pressedKey === "black" ? "is-pressed" : ""} ${
            blackPrev.morphed ? "is-combo-target" : ""
          } ${blackHoldProgress > 0 ? "is-holding" : ""}`}
          onPointerDown={(e) => {
            e.preventDefault();
            pointerHandledRef.current = true;
            flashKey("black");
            onBlackDown();
          }}
          onPointerUp={() => {
            onBlackUp();
            window.setTimeout(() => {
              pointerHandledRef.current = false;
            }, 60);
          }}
          onPointerCancel={() => {
            pointerHandledRef.current = false;
            onBlackUp(true);
          }}
          onPointerLeave={() => {
            if (blackHoldProgress > 0) {
              pointerHandledRef.current = false;
              onBlackUp(true);
            }
          }}
          onClick={() => {
            if (pointerHandledRef.current) return;
            flashKey("black");
            onTriggerKey("black");
          }}
          onKeyDown={(e) => {
            if ((e.key === "Enter" || e.key === " ") && !e.repeat) {
              e.preventDefault();
              pointerHandledRef.current = true;
              flashKey("black");
              onBlackDown();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onBlackUp();
              window.setTimeout(() => {
                pointerHandledRef.current = false;
              }, 60);
            }
          }}
        >
          <span className="key-led key-led--red" aria-hidden="true" />
          {blackHoldProgress > 0 && (
            <svg
              className="hold-ring-svg"
              viewBox="0 0 44 44"
              aria-hidden="true"
            >
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="3.5"
              />
              <circle
                cx="22"
                cy="22"
                r="18"
                fill="none"
                stroke="#EF4444"
                strokeWidth="3.5"
                strokeDasharray={113.1}
                strokeDashoffset={113.1 * (1 - blackHoldProgress)}
                strokeLinecap="round"
                transform="rotate(-90 22 22)"
              />
            </svg>
          )}
          <span className="key-title">BLACK</span>
          <span className="key-sub">
            {blackHoldProgress > 0 ? "HOLDING..." : blackPrev.text}
          </span>
        </button>
      </div>

      {/* Row 2: Modifiers & Utility */}
      <div className="deck-section-label">TAP TO ARM COMBO</div>
      <div className="modifier-row">
        <button
          type="button"
          aria-pressed={armedModifier === "shift"}
          className={`hw-mod hw-mod--shift ${
            armedModifier === "shift" ? "is-armed" : ""
          }`}
          onClick={() => onToggleModifier("shift")}
        >
          <span
            className={`mod-led ${armedModifier === "shift" ? "is-on" : ""}`}
            aria-hidden="true"
          />
          <span className="mod-name">SHIFT</span>
          <span className="mod-tag">
            {armedModifier === "shift" ? "ARMED" : "ORANGE"}
          </span>
        </button>

        <button
          type="button"
          aria-pressed={armedModifier === "alt"}
          className={`hw-mod hw-mod--alt ${
            armedModifier === "alt" ? "is-armed" : ""
          }`}
          onClick={() => onToggleModifier("alt")}
        >
          <span
            className={`mod-led mod-led--amber ${
              armedModifier === "alt" ? "is-on" : ""
            }`}
            aria-hidden="true"
          />
          <span className="mod-name">ALT</span>
          <span className="mod-tag">
            {armedModifier === "alt" ? "ARMED" : "SECRET"}
          </span>
        </button>

        <button
          type="button"
          className="combos-pill-btn"
          onClick={onOpenCombos}
        >
          <span className="combos-pill-label">COMBOS</span>
          <span className="combos-pill-count">
            {unlockedCombos.length} / {totalCombos}
          </span>
        </button>

        <button
          type="button"
          className="pinhole-reset-btn"
          onClick={onReset}
          title="Emergency Use Only: Reboots meltdown"
          aria-label="Emergency Reset Pinhole"
        >
          <span className="pinhole-dot" aria-hidden="true" />
          <span className="pinhole-label">RESET</span>
        </button>
      </div>

      {/* Row 3: Care & Emotion Keys */}
      <div className="deck-section-label">EMOTION &amp; CARE MODULE</div>
      <div className="care-keys-grid">
        <button
          type="button"
          className={`hw-care ${pressedKey === "food" ? "is-pressed" : ""} ${
            foodPrev.morphed ? "is-combo-target" : ""
          }`}
          onClick={() => handlePrimaryTap("food")}
        >
          <span className="care-icon" aria-hidden="true">🌸</span>
          <span className="care-name">FLOWERS</span>
          <span className="care-sub">{foodPrev.text}</span>
        </button>

        <button
          type="button"
          className={`hw-care ${pressedKey === "drink" ? "is-pressed" : ""} ${
            drinkPrev.morphed ? "is-combo-target" : ""
          }`}
          onClick={() => handlePrimaryTap("drink")}
        >
          <span className="care-icon" aria-hidden="true">☕</span>
          <span className="care-name">DRINK</span>
          <span className="care-sub">{drinkPrev.text}</span>
        </button>

        <button
          type="button"
          className={`hw-care ${pressedKey === "love" ? "is-pressed" : ""} ${
            lovePrev.morphed ? "is-combo-target" : ""
          }`}
          onClick={() => handlePrimaryTap("love")}
        >
          <span className="care-icon" aria-hidden="true">💖</span>
          <span className="care-name">LOVE</span>
          <span className="care-sub">{lovePrev.text}</span>
        </button>

        <button
          type="button"
          className={`hw-care ${pressedKey === "gift" ? "is-pressed" : ""} ${
            giftPrev.morphed ? "is-combo-target" : ""
          }`}
          onClick={() => handlePrimaryTap("gift")}
        >
          <span className="care-icon" aria-hidden="true">🎁</span>
          <span className="care-name">GIFT</span>
          <span className="care-sub">{giftPrev.text}</span>
        </button>
      </div>

      {/* Row 4: Mechanical Spacebar BRIBE Key */}
      <button
        type="button"
        className={`hw-spacebar ${pressedKey === "bribe" ? "is-pressed" : ""} ${
          bribePrev.morphed ? "is-combo-target" : ""
        }`}
        onClick={() => handlePrimaryTap("bribe")}
      >
        <span aria-hidden="true">💰</span>
        <span className="spacebar-name">BRIBE</span>
        <span className="spacebar-sub">{bribePrev.text}</span>
      </button>
    </section>
  );
}
