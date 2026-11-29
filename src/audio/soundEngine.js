/**
 * Studio Audio Engine v2.1.0
 * - Pre-rendered Neural Human Voice MP3s (Andrew = Moe male, Ava = Haloush female)
 * - Auto-ducking Lo-Fi Chill-Hop / Rhodes Electric Piano synth groove (zero 8-bit Pac-Man beeps)
 * - Clean mechanical tactile switch SFX
 */

const ROBOTIC_VOICE_DENYLIST = [
  "albert", "bad news", "bahh", "bells", "boing", "bubbles", "cellos",
  "fred", "good news", "jester", "junior", "organ", "ralph", "superstar",
  "trinoids", "whisper", "wobble", "zarvox", "espeak", "compact",
];

// Lush jazz-pop Rhodes chord voicings (Hz)
const LOFI_PROGRESSIONS = {
  happy: [
    { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63, 392.0] },   // Fmaj9
    { bass: 82.41, chord: [164.81, 196.0, 246.94, 293.66, 392.0] },   // Em7
    { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63, 329.63] },  // Dm9
    { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94, 293.66] },  // Cmaj9
  ],
  love: [
    { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94, 293.66] },  // Cmaj9
    { bass: 110.0, chord: [220.0, 261.63, 329.63, 392.0, 493.88] },   // Am9
    { bass: 87.31, chord: [174.61, 220.0, 261.63, 329.63, 392.0] },   // Fmaj9
    { bass: 98.0, chord: [196.0, 246.94, 329.63, 349.23, 440.0] },    // G13
  ],
  standby: [
    { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63, 329.63] },  // Dm9
    { bass: 98.0, chord: [196.0, 233.08, 293.66, 349.23, 440.0] },    // Gm9
    { bass: 116.54, chord: [233.08, 293.66, 349.23, 440.0] },         // Bbmaj7
    { bass: 110.0, chord: [220.0, 293.66, 329.63, 392.0] },           // A7sus4
  ],
  overthink: [
    { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63] },          // Dm7
    { bass: 92.5, chord: [185.0, 220.0, 277.18, 329.63] },            // F#m7b5 mood
    { bass: 87.31, chord: [174.61, 207.65, 261.63, 311.13] },         // Fm7
    { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] },          // Cmaj7
  ],
  hungry: [
    { bass: 82.41, chord: [164.81, 196.0, 246.94, 293.66] },
    { bass: 73.42, chord: [146.83, 174.61, 220.0, 261.63] },
    { bass: 69.3, chord: [138.59, 174.61, 207.65, 261.63] },
    { bass: 65.41, chord: [130.81, 164.81, 196.0, 246.94] },
  ],
  rage: [
    { bass: 65.41, chord: [130.81, 155.56, 196.0, 233.08, 293.66] },  // Cm9 smooth heist
    { bass: 103.83, chord: [207.65, 261.63, 311.13, 392.0] },         // Abmaj7
    { bass: 87.31, chord: [174.61, 207.65, 261.63, 311.13, 392.0] },  // Fm9
    { bass: 98.0, chord: [196.0, 246.94, 311.13, 349.23] },           // G7#5
  ],
};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicGain = null;
    this.musicBus = null;
    this.musicEnabled = true;
    this.voiceEnabled = true;
    this.unlocked = false;
    this.musicMood = "happy";
    this.musicTimer = null;
    this.stepIndex = 0;

    this.voices = [];
    this.speechToken = 0;
    this.activeAudio = null;
    this.audioPool = new Map();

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
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);

      // Warm Lo-Fi Bus: Low-pass filter + subtle tape echo
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.14 : 0.0;
      this.musicGain.connect(this.master);

      const warmthFilter = this.ctx.createBiquadFilter();
      warmthFilter.type = "lowpass";
      warmthFilter.frequency.value = 1450;
      warmthFilter.Q.value = 0.6;
      warmthFilter.connect(this.musicGain);

      const delay = this.ctx.createDelay();
      delay.delayTime.value = 0.28;
      const delayFb = this.ctx.createGain();
      delayFb.gain.value = 0.22;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.24;

      delay.connect(delayFb);
      delayFb.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(warmthFilter);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;
      this.musicBus.connect(warmthFilter);
      this.musicBus.connect(delay);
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
    if (!this.activeAudio && typeof Audio !== "undefined") {
      this.activeAudio = new Audio();
      this.activeAudio.preload = "auto";
    }
    this.startMusicLoop();
  }

  duckMusic(isSpeaking) {
    if (!this.musicGain || !this.ctx) return;
    const target = !this.musicEnabled ? 0.0 : isSpeaking ? 0.045 : 0.14;
    this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.12);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        enabled ? 0.14 : 0.0,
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
    if (!enabled) {
      this.stopSpeech();
    }
  }

  stopSpeech() {
    this.speechToken += 1;
    if (this.activeAudio) {
      try {
        this.activeAudio.pause();
        this.activeAudio.currentTime = 0;
      } catch {
        // Ignore
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.duckMusic(false);
  }

  setMusicMood(moodKey) {
    this.musicMood = moodKey;
  }

  playAudioClip(url, token) {
    return new Promise((resolve) => {
      if (token !== this.speechToken || typeof Audio === "undefined") {
        resolve(false);
        return;
      }
      const audio = this.activeAudio || new Audio();
      this.activeAudio = audio;

      let settled = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        audio.onended = null;
        audio.onerror = null;
        resolve(ok);
      };

      audio.onended = () => done(true);
      audio.onerror = () => done(false);
      audio.src = url;
      audio.volume = 0.96;

      const p = audio.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => done(false));
      }
      // Safety guard
      window.setTimeout(() => done(true), 12000);
    });
  }

  pickNaturalVoice(gender = "male") {
    if (!this.voices?.length && typeof window !== "undefined" && "speechSynthesis" in window) {
      try {
        this.voices = window.speechSynthesis.getVoices() || [];
      } catch {
        this.voices = [];
      }
    }
    const clean = (this.voices || []).filter((v) => {
      const n = v.name.toLowerCase();
      return (v.lang || "").toLowerCase().startsWith("en") &&
        !ROBOTIC_VOICE_DENYLIST.some((bad) => n.includes(bad));
    });
    if (!clean.length) return null;

    const femaleHints = ["ava", "samantha", "serena", "karen", "moira", "tessa", "victoria", "allison", "zoe", "female"];
    const maleHints = ["andrew", "daniel", "alex", "oliver", "aaron", "arthur", "tom", "david", "male"];
    const hints = gender === "female" ? femaleHints : maleHints;

    for (const h of hints) {
      const match = clean.find((v) => v.name.toLowerCase().includes(h));
      if (match) return match;
    }
    return clean[0];
  }

  speakBrowserFallback(text, gender, token) {
    return new Promise((resolve) => {
      if (token !== this.speechToken || !text || typeof window === "undefined" || !("speechSynthesis" in window)) {
        resolve();
        return;
      }
      try {
        const u = new SpeechSynthesisUtterance(text);
        const voice = this.pickNaturalVoice(gender);
        if (voice) u.voice = voice;
        u.pitch = 1.0; // Never warp pitch artificially
        u.rate = 1.02;
        u.volume = 0.9;
        let done = false;
        const fin = () => {
          if (done) return;
          done = true;
          resolve();
        };
        u.onend = fin;
        u.onerror = fin;
        window.setTimeout(fin, Math.max(2000, text.length * 75));
        window.speechSynthesis.speak(u);
      } catch {
        resolve();
      }
    });
  }

  async speakExchange({
    clipId = "",
    operatorLine = "",
    operatorGender = "female",
    moeLine = "",
    onSpeakerChange = null,
  }) {
    if (!this.voiceEnabled) return;
    this.stopSpeech();
    const token = this.speechToken;
    this.duckMusic(true);

    // 1. Operator (Haloush / Guest) speaks first
    if (operatorLine) {
      onSpeakerChange?.("operator");
      let playedMp3 = false;
      if (clipId && operatorGender === "female") {
        playedMp3 = await this.playAudioClip(`/assets/voices/op_${clipId}.mp3`, token);
      }
      if (!playedMp3 && token === this.speechToken) {
        await this.speakBrowserFallback(operatorLine, operatorGender, token);
      }
    }

    if (token !== this.speechToken) return;

    // 2. Moe replies warmly in male neural voice
    if (moeLine) {
      onSpeakerChange?.("moe");
      let playedMp3 = false;
      if (clipId) {
        playedMp3 = await this.playAudioClip(`/assets/voices/moe_${clipId}.mp3`, token);
      }
      if (!playedMp3 && token === this.speechToken) {
        await this.speakBrowserFallback(moeLine, "male", token);
      }
    }

    if (token === this.speechToken) {
      onSpeakerChange?.(null);
      this.duckMusic(false);
    }
  }

  // Warm Rhodes Electric Piano chord voice (sine + gentle 2nd harmonic)
  playRhodesNote(freq, dur, vol = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime + delay;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const g = ctx.createGain();

    osc1.type = "sine";
    osc1.frequency.setValueAtTime(freq, now);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, now);

    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.16, now);
    g2.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.035);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(g);
    osc2.connect(g2);
    g2.connect(g);
    g.connect(this.musicBus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.05);
    osc2.stop(now + dur + 0.05);
  }

  playSubBass(freq, dur, vol = 0.24) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + dur + 0.04);
  }

  playSoftKick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(108, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
    g.gain.setValueAtTime(0.28, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  playBrushedHat(vol = 0.045) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * 0.045);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start(now);
  }

  playSoftRim() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.04);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  tone(freq, dur, type = "sine", vol = 0.18, delay = 0, slideTo = null) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  noiseBurst(dur = 0.25, filterFreq = 1800, vol = 0.12, delay = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    const now = ctx.currentTime + delay;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.value = 1.4;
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
      this.tone(540, 0.045, "sine", 0.12, 0, 720);
      return;
    }
    if (variant === "pinhole") {
      this.tone(980, 0.04, "sine", 0.1, 0, 520);
      return;
    }
    // Deep warm custom mechanical switch thock
    this.tone(155, 0.06, "sine", 0.22, 0, 62);
    this.noiseBurst(0.025, 900, 0.055, 0);
  }

  playSfx(sfx) {
    if (!this.voiceEnabled) return;
    switch (sfx) {
      case "laugh":
      case "blue":
        [523.25, 659.25, 783.99, 987.77].forEach((f, i) =>
          this.tone(f, 0.18, "sine", 0.12, i * 0.045)
        );
        break;
      case "white":
        this.tone(440, 0.14, "sine", 0.1, 0);
        this.tone(554.37, 0.16, "sine", 0.08, 0.05);
        break;
      case "overthink":
        this.tone(392, 0.14, "sine", 0.11, 0);
        this.tone(369.99, 0.16, "sine", 0.1, 0.09);
        break;
      case "annoyed":
        this.tone(210, 0.14, "triangle", 0.14, 0, 145);
        break;
      case "rage":
        this.tone(140, 0.25, "triangle", 0.18, 0, 75);
        this.noiseBurst(0.36, 2200, 0.14, 0.06);
        break;
      case "food":
      case "drink":
        this.tone(420, 0.09, "sine", 0.12, 0, 680);
        this.tone(680, 0.12, "sine", 0.1, 0.06, 880);
        break;
      case "caffeine":
        [523, 659, 784, 1046, 1318].forEach((f, i) =>
          this.tone(f, 0.07, "sine", 0.1, i * 0.035)
        );
        break;
      case "love":
      case "gift":
      case "super":
        [523.25, 659.25, 783.99, 987.77, 1174.66].forEach((f, i) =>
          this.tone(f, 0.28, "sine", 0.11, i * 0.055)
        );
        break;
      case "frost":
        [1318.5, 1174.66, 987.77].forEach((f, i) =>
          this.tone(f, 0.24, "sine", 0.1, i * 0.06)
        );
        break;
      case "reset":
        this.tone(320, 0.25, "sine", 0.13, 0, 680);
        break;
      case "achievement":
      case "levelWin":
        [587.33, 739.99, 880, 1174.66].forEach((f, i) =>
          this.tone(f, 0.2, "sine", 0.12, i * 0.06)
        );
        break;
      case "levelFail":
        [329.63, 293.66, 246.94].forEach((f, i) =>
          this.tone(f, 0.2, "sine", 0.1, i * 0.1)
        );
        break;
      default:
        break;
    }
  }

  startMusicLoop() {
    if (this.musicTimer) return;
    // 84 BPM 8th-note grid (~357ms per step, 8 steps per bar, 4 bars = 32 steps)
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running") return;

      const prog = LOFI_PROGRESSIONS[this.musicMood] || LOFI_PROGRESSIONS.happy;
      const stepInBar = this.stepIndex % 8;
      const barIndex = Math.floor(this.stepIndex / 8) % prog.length;
      const bar = prog[barIndex];
      this.stepIndex += 1;

      // Bar downbeat: warm Rhodes chord + sub-bass
      if (stepInBar === 0) {
        this.playSubBass(bar.bass, 2.4, 0.22);
        bar.chord.forEach((freq, idx) =>
          this.playRhodesNote(freq, 2.3, 0.085, idx * 0.025)
        );
        this.playSoftKick();
      } else if (stepInBar === 3) {
        this.playSoftKick();
      } else if (stepInBar === 5) {
        // Gentle syncopated Rhodes chord re-touch
        bar.chord.slice(1, 4).forEach((freq, idx) =>
          this.playRhodesNote(freq, 0.9, 0.055, idx * 0.02)
        );
      }

      if (stepInBar === 2 || stepInBar === 6) {
        this.playSoftRim();
      }
      if (stepInBar % 2 === 1) {
        this.playBrushedHat(0.036);
      }
    }, 357);
  }
}

export const soundEngine = new SoundEngine();
