import React, { useRef } from "react";
import { FAIRUZ_SONGS } from "../data/fairuzSongs";
import { useDialogLightDismiss } from "../utils/dialogHelper";
import MusicNoteIcon from "./MusicNoteIcon";

export default function FairuzJukeboxModal({
  open,
  onClose,
  activeSongId,
  onSelectSong,
  favorCost = 0,
}) {
  const dialogRef = useRef(null);
  useDialogLightDismiss(dialogRef, open, onClose);

  return (
    <dialog
      ref={dialogRef}
      className="hw-dialog fairuz-dialog"
      closedby="any"
      aria-labelledby="fairuz-dialog-title"
    >
      <div className="dialog-header">
        <div>
          <h3 id="fairuz-dialog-title">
            🌸 Fairuz Morning Jukebox <MusicNoteIcon size={19} />
          </h3>
          <p className="dialog-sub">
            {favorCost > 0
              ? `Pick 1 of 5 Fairuz classics to calm Moe instantly (${favorCost} Favor)`
              : "Pick any Fairuz classic to play & send flowers 🌸🌺🌼"}
          </p>
        </div>
        <button
          type="button"
          className="dialog-close-btn"
          onClick={onClose}
          aria-label="Close"
        >
          ✕
        </button>
      </div>

      <div className="fairuz-list">
        {FAIRUZ_SONGS.map((song, idx) => {
          const isPlaying = activeSongId === song.id;
          return (
            <button
              key={song.id}
              type="button"
              className={`fairuz-track-btn ${isPlaying ? "is-playing" : ""}`}
              onClick={() => onSelectSong(song)}
            >
              <img
                src={song.artworkUrl}
                alt={`Fairuz — ${song.title}`}
                className="fairuz-track-art"
                width={54}
                height={54}
              />
              <div className="fairuz-track-meta">
                <div className="fairuz-track-top">
                  <strong>
                    {idx + 1}. {song.title}
                  </strong>
                  <span className="fairuz-arabic">{song.arabic}</span>
                </div>
                <span className="fairuz-track-sub">{song.subtitle}</span>
              </div>
              <span className="fairuz-play-pill">
                {isPlaying ? "🌸 Playing" : "▶ Play"}
              </span>
            </button>
          );
        })}
      </div>
    </dialog>
  );
}
