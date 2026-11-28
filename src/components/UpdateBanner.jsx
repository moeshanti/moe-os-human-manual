import React from "react";

export default function UpdateBanner({ onApplyUpdate, onDismiss }) {
  return (
    <div className="update-banner" role="status">
      <div className="update-banner-text">
        <span>📘</span>
        <span>New Manual Revision Available — Tap to Update</span>
      </div>
      <div className="update-banner-actions">
        <button type="button" className="update-btn" onClick={onApplyUpdate}>
          Update Now
        </button>
        <button
          type="button"
          className="update-dismiss"
          onClick={onDismiss}
          aria-label="Dismiss update notification"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
