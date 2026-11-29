import React from "react";
import { DISCOVERABLE_COMBOS } from "../data/combos";
import { RELATIONSHIPS } from "../data/relationships";
import { isCloudEnabled } from "../firebase";
import MusicNoteIcon from "./MusicNoteIcon";
import SpriteAvatar from "./SpriteAvatar";

export default function LeaderboardView({ operators, activeOperator }) {
  const sorted = [...operators].sort(
    (a, b) =>
      (a.isHaloush ? -1 : b.isHaloush ? 1 : 0) ||
      (b.highScore || 0) - (a.highScore || 0) ||
      (b.unlockedCombos?.length || 0) - (a.unlockedCombos?.length || 0)
  );

  const pickTop = (field, fallbackName = "Haloush") => {
    const winner = [...operators].sort(
      (a, b) => (b[field] || 0) - (a[field] || 0)
    )[0];
    return winner && (winner[field] || 0) > 0
      ? `${winner.name} (${winner[field]})`
      : `${fallbackName} (Pending)`;
  };

  const awards = [
    {
      emoji: "🏆",
      title: "Best Moe Handler",
      holder: sorted[0] ? `${sorted[0].name} (${sorted[0].highScore || 0} pts)` : "Haloush",
    },
    {
      emoji: "🔥",
      title: "Most Likely to Press Black",
      holder: pickTop("blackPresses"),
    },
    {
      emoji: <MusicNoteIcon size={24} />,
      title: "Fairuz DJ",
      holder: pickTop("beverages"),
    },
    {
      emoji: "🎁",
      title: "VIP Bribe Specialist",
      holder: pickTop("gifts"),
    },
  ];

  return (
    <section className="panel-card leaderboard-view" aria-label="Operators Leaderboard">
      <div className="panel-head">
        <div>
          <p className="panel-eyebrow">
            {isCloudEnabled()
              ? "LIVE FIRESTORE CLOUD SYNC ACTIVE"
              : "LOCAL STORAGE MODE • READY FOR FIREBASE CONFIG"}
          </p>
          <h2 className="panel-title">Global Crew Leaderboard &amp; Superlatives</h2>
        </div>
      </div>

      {/* Funny Superlative Awards */}
      <div className="awards-grid">
        {awards.map((aw) => (
          <div key={aw.title} className="award-card">
            <span className="award-emoji" aria-hidden="true">
              {aw.emoji}
            </span>
            <div>
              <div className="award-title">{aw.title}</div>
              <div className="award-holder">{aw.holder}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Active Operator Lifetime Stats */}
      <div className="lifetime-strip">
        <div className="lifetime-title">
          {activeOperator?.name}&apos;s Lifetime Game Stats
        </div>
        <div className="lifetime-metrics">
          <span>😂 Laughs: <strong>{activeOperator?.laughs || 0}</strong></span>
          <span>💀 Meltdowns: <strong>{activeOperator?.meltdowns || 0}</strong></span>
          <span>🌸 Flowers: <strong>{activeOperator?.food || 0}</strong></span>
          <span><MusicNoteIcon size={14} /> Songs: <strong>{activeOperator?.beverages || 0}</strong></span>
          <span>🎁 Gifts: <strong>{activeOperator?.gifts || 0}</strong></span>
          <span>🎛️ Combos: <strong>{(activeOperator?.unlockedCombos || []).length}/{DISCOVERABLE_COMBOS.length}</strong></span>
        </div>
      </div>

      {/* Leaderboard List */}
      <div className="lb-list">
        {sorted.map((op, index) => {
          const rel = RELATIONSHIPS[op.relationship] || RELATIONSHIPS.close_friend;
          const isMe = op.id === activeOperator?.id;
          return (
            <div
              key={op.id}
              className={`lb-row ${isMe ? "is-me" : ""}`}
            >
              <div className="lb-rank">#{index + 1}</div>
              <SpriteAvatar
                kind={op.isHaloush ? "hala" : "guest"}
                expression="smile"
                guestSrc={op.guestAvatar}
                ringColor={index === 0 ? "#16A34A" : "#2563EB"}
                size="sm"
                alt={op.name}
              />
              <div className="lb-info">
                <div className="lb-name">
                  {op.name}
                  {op.isHaloush && <span className="vip-chip">👑 TOP VIP</span>}
                </div>
                <div className="lb-meta">
                  {rel.shortLabel} • Combos {(op.unlockedCombos || []).length}/{DISCOVERABLE_COMBOS.length} • Lvl{" "}
                  {op.highestLevel || 0}/4
                </div>
              </div>
              <div className="lb-score">
                <strong>{op.highScore || 0}</strong>
                <span>PTS</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
