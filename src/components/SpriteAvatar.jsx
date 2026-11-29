import React from "react";
import { HALA_AVATARS, MOE_AVATARS } from "../data/relationships";

/**
 * Reusable studio portrait renderer with pure-white studio frame,
 * animated mood rings, physics motion, and rich comic overlays.
 */
export default function SpriteAvatar({
  kind = "moe", // "moe" | "hala" | "guest"
  expression = "happy",
  guestSrc = "/assets/avatars/guest-f-blonde.png",
  ringColor = "#2563EB",
  overlay = null, // "hearts" | "gift" | "confetti" | "frost" | "rage" | "thought" | "caffeine" | "super" | "sparkles" | "keynote"
  iceAge = false,
  caffeineActive = false,
  needsFood = false,
  needsDrink = false,
  badge = null,
  bubble = null,
  size = "lg", // "sm" | "md" | "lg" | "xl"
  alt = "Avatar",
}) {
  let src = MOE_AVATARS.happy;
  if (kind === "moe") {
    src = MOE_AVATARS[expression] || MOE_AVATARS.happy;
  } else if (kind === "hala") {
    src = HALA_AVATARS[expression] || HALA_AVATARS.smile;
  } else {
    src = guestSrc || "/assets/avatars/guest-f-blonde.png";
  }

  let motionClass = "motion-idle";
  if (caffeineActive || overlay === "caffeine") {
    motionClass = "motion-caffeine";
  } else if (expression === "rage" || overlay === "rage") {
    motionClass = "motion-rage";
  } else if (expression === "laugh" || overlay === "confetti" || overlay === "super") {
    motionClass = "motion-giggle";
  } else if (expression === "annoyed") {
    motionClass = "motion-tremble";
  } else if (expression === "overthink") {
    motionClass = "motion-tilt";
  } else if (expression === "needs-drink") {
    motionClass = "motion-pulse";
  }

  const showFrost = iceAge || overlay === "frost";

  return (
    <div
      className={`sprite-stage sprite-stage--${size} ${motionClass} ${
        overlay === "super" ? "sprite-stage--super" : ""
      }`}
      style={{ "--ring-color": ringColor }}
    >
      <div className="sprite-frame">
        <img
          src={src}
          alt={alt}
          className="sprite-img"
          draggable="false"
        />

        {/* Corporate Ice Age: sleek sunglasses + frost crystals */}
        {kind === "moe" && showFrost && (
          <div className="fx-layer fx-frost" aria-hidden="true">
            <svg
              className="fx-sunglasses"
              viewBox="0 0 120 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="8" y="8" width="44" height="24" rx="6" fill="#0B0F17" stroke="#60A5FA" strokeWidth="2.5" />
              <rect x="68" y="8" width="44" height="24" rx="6" fill="#0B0F17" stroke="#60A5FA" strokeWidth="2.5" />
              <path d="M52 14H68" stroke="#0B0F17" strokeWidth="4" />
              <path d="M14 13L28 25" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
              <path d="M74 13L88 25" stroke="rgba(255,255,255,0.45)" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <span className="fx-flake fx-flake-1">❄️</span>
            <span className="fx-flake fx-flake-2">❄️</span>
            <span className="fx-flake fx-flake-3">🧊</span>
          </div>
        )}

        {/* Hearts overlay */}
        {kind === "moe" && overlay === "hearts" && (
          <div className="fx-layer fx-hearts" aria-hidden="true">
            <span className="fx-float fx-float-1">💖</span>
            <span className="fx-float fx-float-2">❤️</span>
            <span className="fx-float fx-float-3">💕</span>
            <span className="fx-float fx-float-4">✨</span>
          </div>
        )}

        {/* Gift & Gold Confetti */}
        {kind === "moe" && (overlay === "gift" || overlay === "confetti") && (
          <div className="fx-layer fx-confetti" aria-hidden="true">
            <span className="fx-float fx-float-1">✨</span>
            <span className="fx-float fx-float-2">🎉</span>
            <span className="fx-float fx-float-3">🪙</span>
            {overlay === "gift" && <span className="fx-gift-pop">🎁</span>}
          </div>
        )}

        {/* Sparkles / Super */}
        {kind === "moe" && (overlay === "sparkles" || overlay === "super") && (
          <div className="fx-layer fx-sparkles" aria-hidden="true">
            <span className="fx-float fx-float-1">✨</span>
            <span className="fx-float fx-float-2">⚡</span>
            <span className="fx-float fx-float-3">🌟</span>
          </div>
        )}

        {/* Overthinking bubbles */}
        {kind === "moe" && (expression === "overthink" || overlay === "thought" || overlay === "keynote") && (
          <div className="fx-layer fx-thought" aria-hidden="true">
            <span className="fx-thought-pill">
              {overlay === "keynote" ? "45:00" : "..."}
            </span>
          </div>
        )}

        {/* Rage lightning bolts */}
        {kind === "moe" && (expression === "rage" || overlay === "rage") && (
          <div className="fx-layer fx-rage-fx" aria-hidden="true">
            <span className="fx-bolt fx-bolt-1">⚡</span>
            <span className="fx-bolt fx-bolt-2">💢</span>
            <span className="fx-bolt fx-bolt-3">⚡</span>
          </div>
        )}

        {/* Needs Food / Drink floating craving */}
        {kind === "moe" && (needsFood || needsDrink || expression === "needs-drink") && !showFrost && expression !== "rage" && (
          <div className="fx-layer fx-craving" aria-hidden="true">
            <span className="fx-craving-badge">
              {needsDrink ? "🎶" : "🌸"}
            </span>
          </div>
        )}
      </div>

      {/* Haloush "Oops?!" comic bubble or Guest reaction badge */}
      {bubble && (
        <span className="avatar-comic-bubble" aria-hidden="true">
          {bubble}
        </span>
      )}
      {badge && (
        <span className="avatar-corner-badge" aria-hidden="true">
          {badge}
        </span>
      )}
    </div>
  );
}
