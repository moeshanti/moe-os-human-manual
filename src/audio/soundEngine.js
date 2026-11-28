/**
 * Natural Web Audio SFX + Toybox Music + Male (Moe) & Female (Haloush) Two-Way Speech Engine.
 */

const MALE_VOICE_HINTS = [
  "daniel",
  "alex",
  "aaron",
  "arthur",
  "oliver",
  "fred",
  "ralph",
  "albert",
  "bruce",
  "junior",
  "tom",
  "rishi",
  "lee",
  "google uk english male",
  "google us english male",
  "male",
  "guy",
  "david",
  "mark",
];

const FEMALE_VOICE_HINTS = [
  "samantha",
  "karen",
  "moira",
  "tessa",
  "serena",
  "victoria",
  "kate",
  "fiona",
  "veena",
  "allison",
  "ava",
  "susan",
  "zoe",
  "google uk english female",
  "female",
  "girl",
  "zira",
];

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
    this.voices = [];
    this.speechToken = 0;

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      const refresh = () => {
        try {
          this.voices = window.speechSynthesis.getVoices() || [];
        } catch {
          this.voices = [];
        }
      };
      refresh();
      window.speechSynthesis.onvoiceschanged = refresh;
    }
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
      this.musicGain.gain.value = this.musicEnabled ? 0.09 : 0.0;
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
        this.voices = window.speechSynthesis.getVoices() || [];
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
        enabled ? 0.09 : 0.0,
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
      this.speechToken += 1;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
  }

  setMusicMood(moodKey) {
    this.musicMood = moodKey;
  }

  pickVoice(gender = "male") {
    if (!this.voices || this.voices.length === 0) {
      try {
        this.voices = window.speechSynthesis?.getVoices() || [];
      } catch {
        this.voices = [];
      }
    }
    const enVoices = this.voices.filter((v) =>
      (v.lang || "").toLowerCase().startsWith("en")
    );
    const pool = enVoices.length > 0 ? enVoices : this.voices;
    if (!pool.length) return null;

    const hints = gender === "female" ? FEMALE_VOICE_HINTS : MALE_VOICE_HINTS;
    const otherHints = gender === "female" ? MALE_VOICE_HINTS : FEMALE_VOICE_HINTS;

    for (const h of hints) {
      const match = pool.find((v) => v.name.toLowerCase().includes(h));
      if (match) return match;
    }
    // Avoid accidentally casting the opposite gender if avoidable
    const neutral = pool.find(
      (v) => !otherHints.some((oh) => v.name.toLowerCase().includes(oh))
    );
    return neutral || pool[0];
  }

  speakExchange({
    operatorLine = "",
    operatorGender = "female",
    moeLine = "",
    moeMood = "happy",
    onSpeakerChange = null,
  }) {
    if (!this.voiceEnabled) return;
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    const token = ++this.speechToken;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }

    const speakSingle = (text, gender, moodKey, onDone) => {
      if (token !== this.speechToken || !text) {
        onDone?.();
        return;
      }
      try {
        const u = new SpeechSynthesisUtterance(text);
        const voice = this.pickVoice(gender);
        if (voice) u.voice = voice;
        u.volume = 0.9;

        if (gender === "female") {
          u.pitch = 1.12;
          u.rate = 1.05;
        } else {
          // Warm natural male tone for Moe
          if (moodKey === "rage" || moodKey === "annoyed") {
            u.pitch = 0.82;
            u.rate = 1.08;
          } else if (moodKey === "overthink") {
            u.pitch = 0.88;
            u.rate = 0.96;
          } else if (moodKey === "caffeine") {
            u.pitch = 1.05;
            u.rate = 1.26;
          } else {
            u.pitch = 0.88;
            u.rate = 1.01;
          }
        }

        let finished = false;
        const finish = () => {
          if (finished) return;
          finished = true;
          onDone?.();
        };
        u.onend = finish;
        u.onerror = finish;
        // Safety guard in case Safari/Chrome stalls onend
        window.setTimeout(finish, Math.max(1800, text.length * 75));
        window.speechSynthesis.speak(u);
      } catch {
        onDone?.();
      }
    };

    if (operatorLine) {
      onSpeakerChange?.("operator");
      speakSingle(operatorLine, operatorGender, "happy", () => {
        if (token !== this.speechToken) return;
        onSpeakerChange?.("moe");
        speakSingle(moeLine, "male", moeMood, () => {
          if (token === this.speechToken) onSpeakerChange?.(null);
        });
      });
    } else if (moeLine) {
      onSpeakerChange?.("moe");
      speakSingle(moeLine, "male", moeMood, () => {
        if (token === this.speechToken) onSpeakerChange?.(null);
      });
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
      this.tone(760, 0.05, "triangle", 0.14, 0, null, 1080);
      return;
    }
    if (variant === "pinhole") {
      this.tone(1400, 0.04, "sine", 0.1, 0, null, 800);
      return;
    }
    this.tone(240, 0.055, "triangle", 0.18, 0, null, 120);
  }

  playSfx(sfx) {
    if (!this.voiceEnabled) return;
    switch (sfx) {
      case "laugh":
      case "blue":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          this.tone(f, 0.12, "triangle", 0.15, i * 0.05)
        );
        break;
      case "white":
        this.tone(440, 0.12, "sine", 0.12, 0);
        this.tone(554.37, 0.14, "sine", 0.1, 0.06);
        break;
      case "overthink":
        [392, 415.3, 392, 349.23, 392].forEach((f, i) =>
          this.tone(f, 0.1, "triangle", 0.11, i * 0.08)
        );
        break;
      case "annoyed":
        this.tone(185, 0.18, "sawtooth", 0.12, 0, null, 130);
        this.tone(145, 0.22, "sawtooth", 0.12, 0.11, null, 105);
        break;
      case "rage":
        this.tone(240, 0.18, "sawtooth", 0.18, 0, null, 120);
        this.tone(280, 0.18, "sawtooth", 0.18, 0.15, null, 110);
        this.noiseBurst(0.4, 2800, 0.16, 0.08);
        break;
      case "food":
        this.noiseBurst(0.06, 2200, 0.12, 0);
        this.tone(587.33, 0.12, "triangle", 0.14, 0.1);
        this.tone(783.99, 0.15, "triangle", 0.14, 0.18);
        break;
      case "drink":
        [360, 480, 640, 820].forEach((f, i) =>
          this.tone(f, 0.08, "sine", 0.13, i * 0.05, null, f * 1.18)
        );
        break;
      case "caffeine":
        [440, 554, 659, 880, 1108, 1318, 1760].forEach((f, i) =>
          this.tone(f, 0.06, "square", 0.09, i * 0.035)
        );
        break;
      case "love":
        [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, i) =>
          this.tone(f, 0.24, "sine", 0.13, i * 0.06)
        );
        break;
      case "gift":
        [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
          this.tone(f, 0.14, "triangle", 0.15, i * 0.055)
        );
        break;
      case "frost":
        [1567.98, 1396.91, 1174.66, 987.77].forEach((f, i) =>
          this.tone(f, 0.2, "sine", 0.12, i * 0.065)
        );
        break;
      case "super":
        [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) =>
          this.tone(f, 0.13, "triangle", 0.16, i * 0.045)
        );
        break;
      case "reset":
        this.tone(280, 0.3, "sine", 0.14, 0, null, 780);
        break;
      case "achievement":
        [659.25, 880, 1174.66, 1567.98].forEach((f, i) =>
          this.tone(f, 0.14, "triangle", 0.14, i * 0.055)
        );
        break;
      case "levelWin":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
          this.tone(f, 0.2, "triangle", 0.16, i * 0.07)
        );
        break;
      case "levelFail":
        [330, 293.66, 261.63, 196].forEach((f, i) =>
          this.tone(f, 0.18, "sawtooth", 0.11, i * 0.1)
        );
        break;
      default:
        break;
    }
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    const patterns = {
      happy: { notes: [261.63, 329.63, 392.0, 493.88, 392.0, 329.63, 293.66, 392.0], wave: "triangle", dur: 0.2 },
      love: { notes: [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63], wave: "sine", dur: 0.26 },
      standby: { notes: [220.0, 261.63, 293.66, 261.63, 220.0, 246.94, 261.63, 246.94], wave: "sine", dur: 0.24 },
      overthink: { notes: [246.94, 0, 261.63, 246.94, 233.08, 0, 220.0, 233.08], wave: "triangle", dur: 0.14 },
      hungry: { notes: [196.0, 185.0, 174.61, 0, 164.81, 174.61, 185.0, 0], wave: "sine", dur: 0.28 },
      rage: { notes: [110.0, 116.54, 110.0, 130.81, 110.0, 123.47, 103.83, 98.0], wave: "sawtooth", dur: 0.14 },
    };

    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running" || !this.musicGain) {
        return;
      }
      const pat = patterns[this.musicMood] || patterns.standby;
      const note = pat.notes[this.stepIndex % pat.notes.length];
      this.stepIndex += 1;
      if (note > 0) {
        this.tone(note, pat.dur, pat.wave, 0.34, 0, this.musicGain);
      }
    }, 340);
  }
}

export const soundEngine = new SoundEngine();
