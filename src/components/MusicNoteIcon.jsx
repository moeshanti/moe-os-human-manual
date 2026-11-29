import React, { useId } from "react";

export default function MusicNoteIcon({ size = 20, className = "" }) {
  const uid = useId();
  const gradId = `music-note-grad-${uid}`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={`music-note-icon ${className}`.trim()}
    >
      <defs>
        <linearGradient id={gradId} x1="3" y1="3" x2="21" y2="21" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6EE7B7" />
          <stop offset="55%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#38BDF8" />
        </linearGradient>
      </defs>
      <path
        d="M9 17.5V5.6c0-.76.53-1.42 1.28-1.57l8.8-1.76A1.4 1.4 0 0 1 20.75 3.64V15.5"
        stroke={`url(#${gradId})`}
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 9.2l11.75-2.35"
        stroke={`url(#${gradId})`}
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <circle cx="6.2" cy="17.8" r="3.1" fill={`url(#${gradId})`} />
      <circle cx="17.95" cy="15.8" r="3.1" fill={`url(#${gradId})`} />
    </svg>
  );
}
