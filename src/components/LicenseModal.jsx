import React, { useRef } from "react";
import { RELATIONSHIPS } from "../data/relationships";
import { useDialogLightDismiss } from "../utils/dialogHelper";
import SpriteAvatar from "./SpriteAvatar";

export default function LicenseModal({ open, onClose, operator }) {
  const dialogRef = useRef(null);
  useDialogLightDismiss(dialogRef, open, onClose);
  const rel = RELATIONSHIPS[operator?.relationship] || RELATIONSHIPS.inner_circle;

  return (
    <dialog
      ref={dialogRef}
      className="hw-dialog"
      closedby="any"
      aria-labelledby="license-modal-title"
    >
      <div className="dialog-header">
        <div>
          <p className="dialog-eyebrow">CERTIFICATION ISSUED • PAGES 14–16 CLEARANCE</p>
          <h1 id="license-modal-title" className="dialog-title">
            Master Operator License
          </h1>
        </div>
        <button
          type="button"
          className="dialog-close-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close license modal"
        >
          ✕
        </button>
      </div>

      <article className="license-card">
        <div className="license-banner">
          <span>MOE-OS™ EXECUTIVE CERTIFICATION</span>
          <span>ID #{(operator?.id || "HALOUSH").slice(0, 8).toUpperCase()}</span>
        </div>

        <div className="license-body">
          <div className="license-avatars">
            <SpriteAvatar
              kind={operator?.isHaloush ? "hala" : "guest"}
              expression="wink"
              guestSrc={operator?.guestAvatar}
              ringColor="#16A34A"
              size="md"
              badge="😎"
              alt={operator?.name || "Operator"}
            />
            <SpriteAvatar
              kind="moe"
              expression="happy"
              ringColor="#2563EB"
              size="sm"
              alt="Moe Approval"
            />
          </div>

          <div className="license-details">
            <div className="license-stamp">MOE APPROVED ✓</div>
            <h2 className="license-name">{operator?.name || "Haloush"}</h2>
            <p className="license-rank">
              OFFICIAL CERTIFIED MOE-OS™ MASTER OPERATOR
            </p>
            <p className="license-tier">
              Clearance: <strong>{operator?.clearance || rel.badge}</strong> ({rel.shortLabel})
            </p>
          </div>
        </div>

        <div className="license-stats-grid">
          <div className="license-stat">
            <span>HIGH SCORE</span>
            <strong>{operator?.highScore || 0}</strong>
          </div>
          <div className="license-stat">
            <span>COMBOS FOUND</span>
            <strong>{(operator?.unlockedCombos || []).length} / 18</strong>
          </div>
          <div className="license-stat">
            <span>LAUGHS EARNED</span>
            <strong>{operator?.laughs || 0}</strong>
          </div>
          <div className="license-stat">
            <span>COFFEE SERVED</span>
            <strong>{operator?.beverages || 0}</strong>
          </div>
        </div>

        <p className="license-footer-note">
          Holder is legally permitted to press BLUE, WHITE, and (with caution) ORANGE SHIFT. Pressing BLACK remains strictly under supervision. 📸 Screenshot ready!
        </p>
      </article>
    </dialog>
  );
}
