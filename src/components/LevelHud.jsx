import React from "react";

export default function LevelHud({
  level,
  timeLeft,
  score,
  objectives,
  groupTicker,
  onQuit,
}) {
  return (
    <section className="level-hud" aria-label="Active Level Status">
      <div className="level-hud-top">
        <div>
          <span className="level-pill">
            LVL {level.number} • {level.difficulty}
          </span>
          <strong className="level-hud-title">{level.title}</strong>
        </div>
        <div className="level-hud-metrics">
          <span className={`timer-badge ${timeLeft <= 10 ? "is-urgent" : ""}`}>
            ⏱ {timeLeft}s
          </span>
          <span className="score-badge">🏆 {score}</span>
          <button type="button" className="quit-level-btn" onClick={onQuit}>
            Exit
          </button>
        </div>
      </div>

      <div className="objectives-row">
        {objectives.map((obj) => (
          <div
            key={obj.id}
            className={`objective-chip ${obj.done ? "is-done" : ""}`}
          >
            <span aria-hidden="true">{obj.done ? "✅" : "⬜"}</span>
            <span>{obj.label}</span>
          </div>
        ))}
      </div>

      {groupTicker.length > 0 && (
        <div className="chaos-ticker" aria-live="polite">
          <div className="chaos-ticker-label">LIVE GROUP CHAT CHAOS</div>
          {groupTicker.slice(0, 2).map((evt) => (
            <div key={evt.id} className="chaos-item">
              <img src={evt.avatar} alt="" className="chaos-mini-av" />
              <span>
                <strong>{evt.who}</strong> {evt.text}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
