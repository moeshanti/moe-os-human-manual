import React from "react";
import { getFavorsForRelationship } from "../data/favors";
import { GradCapIcon } from "./AppIcons";
import MusicNoteIcon from "./MusicNoteIcon";

export default function FavorsPanel({
  operator,
  favorsCount,
  onUseFavor,
}) {
  const favors = getFavorsForRelationship(operator?.relationship);
  const isUni = operator?.relationship === "inner_circle";

  return (
    <section className="favors-panel" aria-label="Friendship Favors">
      <div className="favors-head">
        <div>
          <h2 className="section-heading">
            {isUni ? (
              <>
                <GradCapIcon size={22} /> Since University Favors
              </>
            ) : (
              "🎟️ Friendship Favors"
            )}
          </h2>
          <p className="section-sub">
            Cash in favors to rescue Moe&apos;s mood! Earn +1 🎟️ every 3 laughs or new combo.
          </p>
        </div>
        <div className="favor-balance-pill" aria-label={`${favorsCount} favors available`}>
          <span>🎟️</span>
          <strong>{favorsCount}</strong>
        </div>
      </div>

      <div className="favors-grid">
        {favors.map((fav) => {
          const canAfford = favorsCount >= fav.cost;
          return (
            <button
              key={fav.id}
              type="button"
              disabled={!canAfford}
              className={`favor-card ${canAfford ? "" : "is-empty"}`}
              onClick={() => onUseFavor(fav)}
            >
              <div className="favor-card-top">
                <span className="favor-icon" aria-hidden="true">
                  {fav.icon === "music" ? (
                    <MusicNoteIcon size={24} />
                  ) : fav.icon === "grad" ? (
                    <GradCapIcon size={24} />
                  ) : (
                    fav.icon
                  )}
                </span>
                <span className="favor-cost">
                  {fav.cost} 🎟️
                </span>
              </div>
              <div className="favor-title">{fav.title}</div>
              <div className="favor-hint">{fav.hint}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
