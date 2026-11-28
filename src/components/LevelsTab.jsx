import React from "react";
import { LEVELS } from "../data/levels";

export default function LevelsTab({
  operator,
  lastRunResult,
  onStartLevel,
  onOpenLicense,
}) {
  const starsMap = operator?.levelStars || {};
  const hasMasterLicense = (starsMap[4] || 0) > 0;

  return (
    <section className="panel-card levels-view" aria-label="Progressive Game Levels">
      <div className="panel-head">
        <div>
          <p className="panel-eyebrow">GAMIFIED TRAINING CAMPAIGN</p>
          <h2 className="panel-title">4 Escalating Operations Levels</h2>
        </div>
        {hasMasterLicense && (
          <button
            type="button"
            className="license-open-btn"
            onClick={onOpenLicense}
          >
            🪪 View Master License
          </button>
        )}
      </div>

      {lastRunResult && (
        <div
          className={`run-result-banner ${
            lastRunResult.won ? "is-win" : "is-fail"
          }`}
        >
          <div className="run-result-head">
            <strong>
              {lastRunResult.won
                ? `🎉 LEVEL ${lastRunResult.levelNumber} CLEARED!`
                : `💥 LEVEL ${lastRunResult.levelNumber} FAILED`}
            </strong>
            <span>
              {"⭐".repeat(lastRunResult.stars)}
              {"☆".repeat(3 - lastRunResult.stars)} • {lastRunResult.score} pts
            </span>
          </div>
          <p>{lastRunResult.summary}</p>
        </div>
      )}

      <div className="levels-grid">
        {LEVELS.map((lvl) => {
          const earnedStars = starsMap[lvl.id] || 0;
          return (
            <article key={lvl.id} className="level-card">
              <div className="level-card-top">
                <span className={`diff-badge diff-${lvl.difficulty.toLowerCase()}`}>
                  LVL {lvl.number} • {lvl.difficulty}
                </span>
                <span className="stars-display" aria-label={`${earnedStars} of 3 stars`}>
                  {"⭐".repeat(earnedStars)}
                  {"☆".repeat(3 - earnedStars)}
                </span>
              </div>
              <h3 className="level-card-title">{lvl.title}</h3>
              <p className="level-card-sub">
                {lvl.subtitle} • {lvl.duration}s timer
              </p>
              <p className="level-card-brief">{lvl.briefing}</p>
              <button
                type="button"
                className="level-play-btn"
                onClick={() => onStartLevel(lvl.id)}
              >
                {earnedStars > 0 ? "Replay Level →" : "Launch Level →"}
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}
