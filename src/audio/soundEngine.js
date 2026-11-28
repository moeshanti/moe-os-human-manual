/**
 * 100% browser-native Web Audio API + Web Speech API engine.
 * Zero external audio files required.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.musicEnabled = true;
    this.voiceEnabled = true;
    this.unlocked = false;
    this.musicMood = "standby";
    this.musicTimer = null;
    this.stepIndex = 0;
  }

  ensureContext() {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.72;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.11 : 0.0;
      this.musicGain.connect(this.master);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlockAudio() {
    const ctx = this.ensureContext();
    if (ctx && !this.unlocked) {
      try {
        const buf = ctx.createBuffer(1, 1, 22050);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(ctx.destination);
        src.start(0);
      } catch {
        // Ignore
      }
      this.unlocked = true;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.getVoices();
      } catch {
        // Ignore
      }
    }
    this.startMusicLoop();
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        enabled ? 0.11 : 0.0,
        this.ctx.currentTime,
        0.08
      );
    }
    if (enabled && this.unlocked) {
      this.startMusicLoop();
    }
  }

  setVoiceEnabled(enabled) {
    this.voiceEnabled = enabled;
    if (!enabled && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  setMusicMood(moodKey) {
    if (this.musicMood !== moodKey) {
      this.musicMood = moodKey;
    }
  }

  tone(freq, dur, type = "sine", vol = 0.22, delay = 0, targetGain = null, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    }
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(targetGain || this.master);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  noiseBurst(dur = 0.25, filterFreq = 1800, vol = 0.14, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime + delay;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.master);
    src.start(now);
  }

  playKeyThock(variant = "primary") {
    if (!this.voiceEnabled && variant !== "ui") return;
    if (variant === "modifier") {
      this.tone(920, 0.045, "triangle", 0.14, 0, null, 480);
      this.tone(1420, 0.025, "sine", 0.08, 0.01);
      return;
    }
    if (variant === "pinhole") {
      this.tone(1800, 0.03, "square", 0.07, 0, null, 700);
      return;
    }
    // Tactile OP-1 mechanical switch thock
    this.tone(175, 0.06, "triangle", 0.2, 0, null, 78);
    this.noiseBurst(0.028, 1200, 0.08, 0);
  }

  playSfx(sfx) {
    if (!this.voiceEnabled) return;
    switch (sfx) {
      case "laugh":
      case "blue":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, 0.13, "triangle", 0.17, i * 0.055)
        );
        break;
      case "white":
        this.tone(440, 0.14, "sine", 0.14, 0);
        this.tone(554.37, 0.16, "sine", 0.1, 0.07);
        break;
      case "overthink":
        [392, 415.3, 392, 349.23, 392].forEach((f, i) =>
          this.tone(f, 0.11, "triangle", 0.13, i * 0.085)
        );
        break;
      case "annoyed":
        this.tone(185, 0.18, "sawtooth", 0.14, 0, null, 130);
        this.tone(145, 0.22, "sawtooth", 0.14, 0.12, null, 105);
        break;
      case "rage":
        this.tone(240, 0.18, "sawtooth", 0.2, 0, null, 120);
        this.tone(280, 0.18, "sawtooth", 0.2, 0.16, null, 110);
        this.noiseBurst(0.45, 2800, 0.18, 0.08);
        break;
      case "food":
        this.noiseBurst(0.07, 2200, 0.14, 0);
        this.noiseBurst(0.07, 2600, 0.12, 0.09);
        this.tone(587.33, 0.12, "triangle", 0.14, 0.16);
        this.tone(783.99, 0.16, "triangle", 0.14, 0.24);
        break;
      case "drink":
        [360, 480, 640, 820].forEach((f, i) =>
          this.tone(f, 0.08, "sine", 0.15, i * 0.055, null, f * 1.18)
        );
        break;
      case "caffeine":
        [440, 554, 659, 880, 1108, 1318, 1760].forEach((f, i) =>
          this.tone(f, 0.07, "square", 0.11, i * 0.038)
        );
        break;
      case "love":
        [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) =>
          this.tone(f, 0.28, "sine", 0.14, i * 0.065)
        );
        break;
      case "gift":
        [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
          this.tone(f, 0.16, "triangle", 0.17, i * 0.06)
        );
        break;
      case "frost":
        [1567.98, 1396.91, 1174.66, 987.77].forEach((f, i) =>
          this.tone(f, 0.22, "sine", 0.13, i * 0.07)
        );
        break;
      case "super":
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) =>
          this.tone(f, 0.14, "triangle", 0.18, i * 0.05)
        );
        break;
      case "reset":
        this.tone(260, 0.35, "sine", 0.16, 0, null, 780);
        this.tone(780, 0.2, "triangle", 0.12, 0.25);
        break;
      case "achievement":
        [659.25, 880, 1174.66, 1567.98].forEach((f, i) =>
          this.tone(f, 0.16, "triangle", 0.15, i * 0.06)
        );
        break;
      case "levelWin":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
          this.tone(f, 0.22, "triangle", 0.18, i * 0.08)
        );
        break;
      case "levelFail":
        [330, 293.66, 261.63, 196].forEach((f, i) =>
          this.tone(f, 0.2, "sawtooth", 0.13, i * 0.11)
        );
        break;
      default:
        break;
    }
  }

  speak(text, moodKey = "happy") {
    if (!this.voiceEnabled || !text) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.volume = 0.85;
      if (moodKey === "rage" || moodKey === "annoyed") {
        utter.pitch = 0.85;
        utter.rate = 1.08;
      } else if (moodKey === "overthink") {
        utter.pitch = 1.0;
        utter.rate = 0.94;
      } else if (moodKey === "caffeine") {
        utter.pitch = 1.25;
        utter.rate = 1.32;
      } else {
        utter.pitch = 1.06;
        utter.rate = 1.04;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    const patterns = {
      happy: { notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0], wave: "triangle", dur: 0.22 },
      love: { notes: [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63], wave: "sine", dur: 0.28 },
      standby: { notes: [220.0, 261.63, 293.66, 261.63, 220.0, 246.94, 261.63, 246.94], wave: "sine", dur: 0.26 },
      overthink: { notes: [246.94, 0, 261.63, 246.94, 233.08, 0, 220.0, 233.08], wave: "triangle", dur: 0.14 },
      hungry: { notes: [196.0, 185.0, 174.61, 0, 164.81, 174.61, 185.0, 0], wave: "sine", dur: 0.3 },
      rage: { notes: [110.0, 116.54, 110.0, 130.81, 110.0, 123.47, 103.83, 98.0], wave: "sawtooth", dur: 0.15 },
    };

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running" || !this.musicGain) {
        return;
      }
      const pat = patterns[this.musicMood] || patterns.standby;
      const note = pat.notes[this.stepIndex % pat.notes.length];
      this.stepIndex += 1;
      if (note > 0) {
        this.tone(note, pat.dur, pat.wave, 0.35, 0, this.musicGain);
      }
    }, 340);
  }
}

export const soundEngine = new SoundEngine();
