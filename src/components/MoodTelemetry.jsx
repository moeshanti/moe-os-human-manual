import React from "react";
import { getMoodTier } from "../data/relationships";

export default function MoodTelemetry({
  mood,
  patience,
  hunger,
  beverage,
  lastDelta,
  unlockedCount,
  totalCombos,
  onOpenCombos,
}) {
  const tier = getMoodTier(mood);
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const m = clamp(mood);
  const p = clamp(patience);
  const h = clamp(hunger);
  const b = clamp(beverage);

  return (
    <section className="telemetry-panel" aria-label="Thermometer and Mood Bars">
      <div className="mood-header-row">
        <div
          className="mood-tier-pill"
          style={{ backgroundColor: tier.bg, color: tier.color }}
        >
          <span aria-hidden="true">{tier.emoji}</span>
          <span>{tier.label}</span>
        </div>
        <div className="mood-readout">
          {lastDelta !== null && lastDelta !== 0 && (
            <span
              key={`${lastDelta}-${m}`}
              className={`delta-chip ${lastDelta > 0 ? "is-up" : "is-down"}`}
            >
              {lastDelta > 0 ? `+${lastDelta}°` : `${lastDelta}°`}
            </span>
          )}
          <span className="mood-pct" style={{ color: tier.color }}>
            {m}°
          </span>
        </div>
      </div>

      {/* 3 Compact Friendly Need Bars */}
      <div className="needs-grid">
        <NeedBar
          emoji="💛"
          label="Patience"
          value={p}
          lowHint="Send Love!"
          color="#2563EB"
        />
        <NeedBar
          emoji="🍔"
          label="Snacks"
          value={h}
          lowHint="Tap Food!"
          color="#EA580C"
        />
        <NeedBar
          emoji="☕"
          label="Coffee"
          value={b}
          lowHint="Tap Coffee!"
          color="#0D9488"
        />
      </div>

      <button
        type="button"
        className="combos-banner-btn"
        onClick={onOpenCombos}
      >
        <span>🎁 Secret Combos &amp; Trophies Found:</span>
        <strong>
          {unlockedCount} / {totalCombos} →
        </strong>
      </button>
    </section>
  );
}

function NeedBar({ emoji, label, value, lowHint, color }) {
  const isLow = value < 35;
  return (
    <div className={`need-card ${isLow ? "is-low" : ""}`}>
      <div className="need-top">
        <span className="need-label">
          {emoji} {label}
        </span>
        <span className="need-val">{value}%</span>
      </div>
      <div className="need-track">
        <div
          className="need-fill"
          style={{
            width: `${value}%`,
            backgroundColor: isLow ? "#EF4444" : color,
          }}
        />
      </div>
      {isLow && <div className="need-hint">{lowHint}</div>}
    </div>
  );
}
