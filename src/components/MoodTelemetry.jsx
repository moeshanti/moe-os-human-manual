import React from "react";
import { getMoodTier } from "../data/relationships";

export default function MoodTelemetry({
  mood,
  patience,
  hunger,
  beverage,
  lastDelta,
}) {
  const tier = getMoodTier(mood);
  const clamp = (v) => Math.max(0, Math.min(100, Math.round(v)));
  const m = clamp(mood);
  const p = clamp(patience);
  const h = clamp(hunger);
  const b = clamp(beverage);

  return (
    <section className="telemetry-panel" aria-label="Master Mood Telemetry">
      <div className="mood-header-row">
        <div className="mood-tier-pill" style={{ backgroundColor: tier.bg, color: tier.color }}>
          <span aria-hidden="true">{tier.emoji}</span>
          <span>{tier.label}</span>
        </div>
        <div className="mood-readout">
          {lastDelta !== null && lastDelta !== 0 && (
            <span
              key={`${lastDelta}-${m}`}
              className={`delta-chip ${lastDelta > 0 ? "is-up" : "is-down"}`}
            >
              {lastDelta > 0 ? `+${lastDelta}% MOOD` : `${lastDelta}% MOOD!`}
            </span>
          )}
          <span className="mood-pct" style={{ color: tier.color }}>
            {m}%
          </span>
        </div>
      </div>

      {/* 7-Tier Spectrum Bar + Needle */}
      <div
        className="mood-meter-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={m}
        aria-label={`Moe's mood is ${m} percent: ${tier.label}`}
      >
        <div
          className="mood-meter-fill"
          style={{
            width: `${m}%`,
            background:
              "linear-gradient(90deg, #DC2626 0%, #EA580C 22%, #D97706 40%, #64748B 52%, #2563EB 72%, #16A34A 100%)",
          }}
        />
        <div className="mood-meter-needle" style={{ left: `${m}%` }} />
      </div>

      <div className="mood-scale-ends" aria-hidden="true">
        <span>💀 VERY BAD</span>
        <span>😐 STANDBY</span>
        <span>✨ PERFECT MOOD</span>
      </div>

      {/* 3 Compact Live Need Bars */}
      <div className="needs-grid">
        <NeedBar
          label="PATIENCE"
          value={p}
          lowHint="Low Patience → LOVE / BLUE"
          color="#2563EB"
        />
        <NeedBar
          label="HUNGER"
          value={h}
          lowHint="Hangry! → Tap FOOD"
          color="#EA580C"
        />
        <NeedBar
          label="BEVERAGE"
          value={b}
          lowHint="Dry Mug → Tap DRINK"
          color="#0D9488"
        />
      </div>
    </section>
  );
}

function NeedBar({ label, value, lowHint, color }) {
  const isLow = value < 35;
  return (
    <div className={`need-card ${isLow ? "is-low" : ""}`}>
      <div className="need-top">
        <span className="need-label">{label}</span>
        <span className="need-val">{value}%</span>
      </div>
      <div className="need-track">
        <div
          className="need-fill"
          style={{
            width: `${value}%`,
            backgroundColor: isLow ? "#DC2626" : color,
          }}
        />
      </div>
      {isLow && <div className="need-hint">{lowHint}</div>}
    </div>
  );
}
