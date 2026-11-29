import React, { useCallback, useEffect, useRef, useState } from "react";
import { soundEngine } from "../audio/soundEngine";
import { MOE_AVATARS } from "../data/relationships";
import MusicNoteIcon from "./MusicNoteIcon";

const MOOD_BEATS = [
  {
    expr: "happy",
    mood: 68,
    label: "Chill Mode",
    color: "#3B82F6",
    glow: "rgba(59, 130, 246, 0.34)",
    shake: false,
  },
  {
    expr: "laugh",
    mood: 96,
    label: "Pure Joy",
    color: "#10B981",
    glow: "rgba(16, 185, 129, 0.36)",
    shake: false,
  },
  {
    expr: "overthink",
    mood: 42,
    label: "Overthinking...",
    color: "#F59E0B",
    glow: "rgba(245, 158, 11, 0.34)",
    shake: false,
  },
  {
    expr: "needs-drink",
    mood: 28,
    label: "Needs Fairuz",
    color: "#F97316",
    glow: "rgba(249, 115, 22, 0.36)",
    shake: false,
  },
  {
    expr: "rage",
    mood: 10,
    label: "Wrong Button!",
    color: "#EF4444",
    glow: "rgba(239, 68, 68, 0.42)",
    shake: true,
  },
  {
    expr: "laugh",
    mood: 100,
    label: "All Forgiven",
    color: "#FACC15",
    glow: "rgba(250, 204, 21, 0.38)",
    shake: false,
  },
];

const BEAT_DURATION_MS = 1100;
const TOTAL_DURATION_MS = MOOD_BEATS.length * BEAT_DURATION_MS;
const EXIT_FADE_MS = 360;

export default function PreIntroSplash({ onFinish }) {
  const [beatIndex, setBeatIndex] = useState(0);
  const [exiting, setExiting] = useState(false);
  const [musicActive, setMusicActive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );
  const doneRef = useRef(false);
  const exitTimerRef = useRef(null);

  const triggerExit = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onFinish?.();
    }, EXIT_FADE_MS);
  }, [onFinish]);

  const handleToggleMusic = useCallback((e) => {
    e.stopPropagation();
    if (musicActive) {
      soundEngine.setMusicEnabled(false);
      setMusicActive(false);
    } else {
      soundEngine.setMusicEnabled(true);
      soundEngine.unlockAudio();
      setMusicActive(true);
    }
  }, [musicActive]);

  const handleStageTap = useCallback(
    (e) => {
      if (musicActive) return;
      if (e.target instanceof Element && e.target.closest("button")) return;
      soundEngine.setMusicEnabled(true);
      soundEngine.unlockAudio();
      setMusicActive(true);
    },
    [musicActive]
  );

  useEffect(() => {
    let mounted = true;

    // Preload all 6 Moe expressions so transitions never flicker.
    Object.values(MOE_AVATARS).forEach((src) => {
      const img = new Image();
      img.src = src;
    });

    // Attempt autoplay of in-theme tabla groove; falls back cleanly to tap-to-enable on iOS/Chrome.
    soundEngine.tryStartSplashMusic().then((ok) => {
      if (mounted && ok) setMusicActive(true);
    });

    const mql = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const onMotionChange = (e) => setReducedMotion(e.matches);
    mql?.addEventListener?.("change", onMotionChange);

    const beatInterval = window.setInterval(() => {
      setBeatIndex((prev) =>
        prev < MOOD_BEATS.length - 1 ? prev + 1 : prev
      );
    }, BEAT_DURATION_MS);

    const autoFinish = window.setTimeout(triggerExit, TOTAL_DURATION_MS);

    const handleKeyDown = (e) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerExit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      mounted = false;
      window.clearInterval(beatInterval);
      window.clearTimeout(autoFinish);
      if (exitTimerRef.current) window.clearTimeout(exitTimerRef.current);
      window.removeEventListener("keydown", handleKeyDown);
      mql?.removeEventListener?.("change", onMotionChange);
    };
  }, [triggerExit]);

  const beat = MOOD_BEATS[beatIndex];
  const isShaking = beat.shake && !reducedMotion;

  return (
    <section
      className={`pre-splash ${exiting ? "is-exiting" : ""}`}
      aria-label="Moe's Buttons intro animation"
      onClick={handleStageTap}
      style={{
        "--mood-color": beat.color,
        "--mood-glow": beat.glow,
      }}
    >
      <button
        type="button"
        className={`pre-splash-sound ${musicActive ? "" : "is-prompt"}`.trim()}
        aria-pressed={musicActive}
        onClick={handleToggleMusic}
      >
        <MusicNoteIcon size={15} />
        <span>{musicActive ? "Music On" : "Tap for Music"}</span>
      </button>

      <button
        type="button"
        className="pre-splash-skip"
        onClick={(e) => {
          e.stopPropagation();
          triggerExit();
        }}
      >
        Skip <span aria-hidden="true">→</span>
      </button>

      <div className="pre-splash-hero">
        <div
          className={`pre-splash-avatar-ring ${isShaking ? "is-shaking" : ""}`}
        >
          <img
            key={`${beatIndex}-${beat.expr}`}
            src={MOE_AVATARS[beat.expr]}
            alt={`Moe ${beat.label}`}
            className="pre-splash-avatar-img"
          />
        </div>

        <div className="pre-splash-thermo" aria-hidden="true">
          <div className="pre-splash-thermo-body">
            <div className="pre-splash-thermo-tube">
              <div
                className="pre-splash-thermo-fill"
                style={{ height: `${beat.mood}%` }}
              />
            </div>
            <div className="pre-splash-thermo-bulb" />
          </div>
          <div className="pre-splash-thermo-ticks">
            <span>100%</span>
            <span>50%</span>
            <span>0%</span>
          </div>
        </div>
      </div>

      <div className="pre-splash-readout" aria-live="polite">
        <span className="pre-splash-pct">{beat.mood}%</span>
        <span className="pre-splash-dot" aria-hidden="true">
          •
        </span>
        <span className="pre-splash-label">{beat.label}</span>
      </div>

      <footer className="pre-splash-footer">
        <p className="pre-splash-brand">Moe&apos;s Buttons</p>
        <div className="pre-splash-progress-track" aria-hidden="true">
          <div className="pre-splash-progress-fill" />
        </div>
      </footer>
    </section>
  );
}
