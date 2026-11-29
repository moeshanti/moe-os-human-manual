import React, { useRef, useState } from "react";
import { DISCOVERABLE_COMBOS } from "../data/combos";
import { GUEST_AVATARS, RELATIONSHIPS } from "../data/relationships";
import { useDialogLightDismiss } from "../utils/dialogHelper";
import SpriteAvatar from "./SpriteAvatar";

export default function OperatorModal({
  open,
  onClose,
  operators,
  activeOperatorId,
  onSelectOperator,
  onCreateOperator,
}) {
  const dialogRef = useRef(null);
  useDialogLightDismiss(dialogRef, open, onClose);

  const [mode, setMode] = useState("switch"); // "switch" | "add"
  const [name, setName] = useState("");
  const [avatarSrc, setAvatarSrc] = useState(GUEST_AVATARS[0].src);
  const [relationship, setRelationship] = useState("close_friend");

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onCreateOperator({
      name: trimmed,
      guestAvatar: avatarSrc,
      relationship,
    });
    setName("");
    setMode("switch");
    onClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className="hw-dialog"
      closedby="any"
      aria-labelledby="operator-modal-title"
    >
      <div className="dialog-header">
        <div>
          <p className="dialog-eyebrow">FRIENDS &amp; CREW</p>
          <h1 id="operator-modal-title" className="dialog-title">
            {mode === "switch" ? "Switch or Add Friend" : "Add a New Friend"}
          </h1>
        </div>
        <button
          type="button"
          className="dialog-close-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close friends dialog"
        >
          ✕
        </button>
      </div>

      <div className="dialog-tabs">
        <button
          type="button"
          className={`dialog-tab ${mode === "switch" ? "is-active" : ""}`}
          onClick={() => setMode("switch")}
        >
          Crew ({operators.length})
        </button>
        <button
          type="button"
          className={`dialog-tab ${mode === "add" ? "is-active" : ""}`}
          onClick={() => setMode("add")}
        >
          + Add Friend
        </button>
      </div>

      {mode === "switch" ? (
        <div className="operator-list">
          {operators.map((op) => {
            const rel = RELATIONSHIPS[op.relationship] || RELATIONSHIPS.close_friend;
            const active = op.id === activeOperatorId;
            return (
              <button
                key={op.id}
                type="button"
                className={`operator-row ${active ? "is-active" : ""}`}
                onClick={() => {
                  onSelectOperator(op.id);
                  dialogRef.current?.close();
                }}
              >
                <SpriteAvatar
                  kind={op.isHaloush ? "hala" : "guest"}
                  expression="smile"
                  guestSrc={op.guestAvatar}
                  ringColor={active ? "#FF5C00" : "#2563EB"}
                  size="sm"
                  alt={op.name}
                />
                <div className="operator-row-info">
                  <div className="operator-row-name">
                    <span>{op.name}</span>
                    {op.isHaloush && <span className="vip-chip">VIP DEFAULT</span>}
                    {active && <span className="active-chip">ACTIVE</span>}
                  </div>
                  <div className="operator-row-sub">
                    {rel.label} • Combos {(op.unlockedCombos || []).length}/{DISCOVERABLE_COMBOS.length} • Best{" "}
                    {op.highScore || 0} pts
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <form className="add-operator-form" onSubmit={handleSubmit}>
          <label className="field-label" htmlFor="new-op-name">
            Your Name or Nickname
          </label>
          <input
            id="new-op-name"
            type="text"
            className="text-input"
            placeholder="e.g. Layla, Omar, Yara..."
            maxLength={24}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autofocus
            required
          />

          <div className="field-label">Pick Your Avatar</div>
          <div className="avatar-picker-grid">
            {GUEST_AVATARS.map((av) => {
              const selected = avatarSrc === av.src;
              return (
                <button
                  key={av.id}
                  type="button"
                  className={`avatar-pick-card ${selected ? "is-selected" : ""}`}
                  onClick={() => setAvatarSrc(av.src)}
                >
                  <SpriteAvatar
                    kind="guest"
                    guestSrc={av.src}
                    ringColor={selected ? "#FF5C00" : "#CBD5E1"}
                    size="sm"
                    alt={av.label}
                  />
                  <span className="avatar-pick-label">{av.label}</span>
                </button>
              );
            })}
          </div>

          <div className="field-label">Relationship Mode (Shapes Moe&apos;s Reactions!)</div>
          <div className="rel-picker-grid">
            {Object.values(RELATIONSHIPS).map((rel) => {
              const selected = relationship === rel.id;
              return (
                <button
                  key={rel.id}
                  type="button"
                  className={`rel-pick-card ${selected ? "is-selected" : ""}`}
                  onClick={() => setRelationship(rel.id)}
                >
                  <div className="rel-pick-top">
                    <strong>{rel.shortLabel}</strong>
                    <span className="rel-badge">{rel.badge}</span>
                  </div>
                  <p>{rel.description}</p>
                </button>
              );
            })}
          </div>

          <button type="submit" className="cta-primary-btn">
            <span>JOIN THE CREW!</span>
          </button>
        </form>
      )}
    </dialog>
  );
}
