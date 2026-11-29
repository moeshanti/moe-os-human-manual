import React, { useState } from "react";
import { GradCapIcon } from "./AppIcons";

const TOUR_STEPS = [
  {
    step: "1 / 3",
    icon: "🌡️",
    title: "Watch the 3D Mood Gauge (0%–100%)",
    body: "The glass meter fills and changes color live! Keep Moe happy above 60%, or watch it drop red if you hold BLACK!",
  },
  {
    step: "2 / 3",
    icon: "⌨️",
    title: "Click the 3D Mini-Keyboard!",
    body: "Tap any 3D keycap! Tap Orange SHIFT or ALT once to preview secret combos right on the 3D keys, then tap a second key!",
  },
  {
    step: "3 / 3",
    icon: <GradCapIcon size={18} />,
    title: "Cash In University Favors!",
    body: "Pushed a wrong button? Spend your 🎟️ Uni Favors below to bail yourself out with Fairuz classics, uni nostalgia, or funny WhatsApp stickers!",
  },
];

export default function MicroTour({ onDismiss }) {
  const [idx, setIdx] = useState(0);
  const current = TOUR_STEPS[idx];
  const isLast = idx === TOUR_STEPS.length - 1;

  return (
    <aside className="micro-tour" aria-label="How to Play">
      <div className="micro-tour-top">
        <span className="micro-tour-badge">
          {current.icon} HOW TO PLAY • {current.step}
        </span>
        <button type="button" className="micro-tour-skip" onClick={onDismiss}>
          Got it!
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
