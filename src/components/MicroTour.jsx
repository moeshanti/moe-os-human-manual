import React, { useState } from "react";

const TOUR_STEPS = [
  {
    step: "1 / 3",
    icon: "🎚️",
    title: "Watch Moe's Master Mood Meter",
    body: "Every key moves Moe across 7 live tiers—from ✨ Peak Charm down to 💀 Thermal Meltdown. Keep Patience, Hunger & Beverage green!",
  },
  {
    step: "2 / 3",
    icon: "🎭",
    title: "Dual Live Reactions",
    body: "Tap any button to see Moe AND Haloush's (or your!) live Reaction Cam respond with voiceovers, SFX, and inside-joke speech bubbles.",
  },
  {
    step: "3 / 3",
    icon: "⚡",
    title: "One-Tap Sticky Combos",
    body: "Tap Orange SHIFT or ALT once to arm a combo (watch the keys morph!), then tap any second button—try SHIFT + WHITE first!",
  },
];

export default function MicroTour({ onDismiss }) {
  const [idx, setIdx] = useState(0);
  const current = TOUR_STEPS[idx];
  const isLast = idx === TOUR_STEPS.length - 1;

  return (
    <aside className="micro-tour" aria-label="Quick Console Walkthrough">
      <div className="micro-tour-top">
        <span className="micro-tour-badge">
          {current.icon} QUICK TOUR • {current.step}
        </span>
        <button
          type="button"
          className="micro-tour-skip"
          onClick={onDismiss}
        >
          Dismiss
        </button>
      </div>
      <h2 className="micro-tour-title">{current.title}</h2>
      <p className="micro-tour-body">{current.body}</p>
      <div className="micro-tour-actions">
        <div className="micro-tour-dots" aria-hidden="true">
          {TOUR_STEPS.map((s, i) => (
            <span
              key={s.step}
              className={`tour-dot ${i === idx ? "is-active" : ""}`}
            />
          ))}
        </div>
        <button
          type="button"
          className="micro-tour-next"
          onClick={() => (isLast ? onDismiss() : setIdx(idx + 1))}
        >
          {isLast ? "Let's Play!" : "Next →"}
        </button>
      </div>
    </aside>
  );
}
