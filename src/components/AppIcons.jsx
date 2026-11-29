import React, { useId } from "react";

export function VoiceWaveIcon({ size = 15, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`app-svg-icon voice-wave-icon ${className}`.trim()}
    >
      <path
        d="M4.5 9.5H8l4.5-3.8v12.6L8 14.5H4.5a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z"
        fill="#F8FAFC"
      />
      <path
        d="M15.8 8.8a4.8 4.8 0 0 1 0 6.4"
        stroke="#93C5FD"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M18.6 6.2a8.2 8.2 0 0 1 0 11.6"
        stroke="#FDE047"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function GradCapIcon({ size = 22, className = "" }) {
  const uid = useId();
  const goldId = `grad-cap-gold-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`app-svg-icon grad-cap-icon ${className}`.trim()}
    >
      <defs>
        <linearGradient id={goldId} x1="2" y1="4" x2="22" y2="19" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FDE047" />
          <stop offset="60%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#FB923C" />
        </linearGradient>
      </defs>
      <path
        d="M12 4.2 2.5 9 12 13.8 21.5 9 12 4.2Z"
        fill={`url(#${goldId})`}
      />
      <path
        d="M6.2 11.4v4.2c0 1.4 2.6 2.8 5.8 2.8s5.8-1.4 5.8-2.8v-4.2L12 14.3l-5.8-2.9Z"
        fill="#38BDF8"
        fillOpacity="0.92"
      />
      <path
        d="M20.2 9.6v5.8"
        stroke="#FDE047"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="20.2" cy="16.4" r="1.35" fill="#FDE047" />
    </svg>
  );
}
