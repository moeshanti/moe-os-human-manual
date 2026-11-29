/**
 * Studio Audio Engine v2.2.0
 * - Casual Male Voice (Brian) + Female Voice (Ava, "Haloosh") neural MP3s
 * - Infectious 114 BPM Nu-Disco / Slap-Funk groove (zero 8-bit Pac-Man!)
 * - Authentic Fairuz-inspired Levantine Oud & Strings morning interlude
 */

const ROBOTIC_VOICE_DENYLIST = [
  "albert", "bad news", "bahh", "bells", "boing", "bubbles", "cellos",
  "fred", "good news", "jester", "junior", "organ", "ralph", "superstar",
  "trinoids", "whisper", "wobble", "zarvox", "espeak", "compact",
];

// 114 BPM Nu-Disco / Funk chord + slap-bass progressions
const FUNK_GROOVES = {
  happy: [
    // Dm9 -> G13 -> Cmaj9 -> A7#9
    { bass: [73.42, 146.83, 73.42, 98.0], chord: [293.66, 349.23, 440.0, 523.25, 659.25] },
    { bass: [98.0, 196.0, 98.0, 110.0], chord: [246.94, 329.63, 349.23, 440.0, 587.33] },
    { bass: [65.41, 130.81, 65.41, 82.41], chord: [261.63, 329.63, 392.0, 493.88, 587.33] },
    { bass: [55.0, 110.0, 98.0, 110.0], chord: [220.0, 277.18, 329.63, 392.0, 523.25] },
  ],
  love: [
    // Bright Cmaj9 -> Am9 -> Fmaj9 -> G13
    { bass: [65.41, 130.81, 98.0, 130.81], chord: [261.63, 329.63, 392.0, 493.88] },
    { bass: [110.0, 220.0, 164.81, 196.0], chord: [220.0, 261.63, 329.63, 493.88] },
    { bass: [87.31, 174.61, 130.81, 146.83], chord: [174.61, 220.0, 261.63, 329.63] },
    { bass: [98.0, 196.0, 146.83, 174.61], chord: [196.0, 246.94, 329.63, 440.0] },
  ],
  standby: [
    // Smooth Stevie-style lounge funk
    { bass: [73.42, 146.83, 110.0, 130.81], chord: [293.66, 349.23, 440.0, 523.25] },
    { bass: [98.0, 196.0, 146.83, 174.61], chord: [293.66, 349.23, 466.16, 587.33] },
    { bass: [116.54, 233.08, 174.61, 196.0], chord: [233.08, 293.66, 349.23, 440.0] },
    { bass: [110.0, 220.0, 164.81, 196.0], chord: [220.0, 293.66, 329.63, 392.0] },
  ],
  overthink: [
    // Sneaky cool funk groove
    { bass: [65.41, 130.81, 116.54, 98.0], chord: [261.63, 311.13, 392.0, 466.16] },
    { bass: [87.31, 174.61, 155.56, 130.81], chord: [261.63, 311.13, 415.3, 523.25] },
  ],
  hungry: [
    { bass: [82.41, 164.81, 146.83, 130.81], chord: [246.94, 293.66, 392.0, 493.88] },
    { bass: [73.42, 146.83, 130.81, 110.0], chord: [220.0, 261.63, 329.63, 440.0] },
  ],
  rage: [
    // Playful funky spy-chase bassline
    { bass: [65.41, 130.81, 77.78, 98.0], chord: [261.63, 311.13, 392.0, 466.16] },
    { bass: [103.83, 207.65, 98.0, 77.78], chord: [207.65, 261.63, 311.13, 392.0] },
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
    this.fairuzLockUntil = 0;

    this.voices = [];
    this.speechToken = 0;
    this.activeAudio = null;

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
      this.master.gain.value = 0.85;
      this.master.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.16 : 0.0;
      this.musicGain.connect(this.master);

      const warmth = this.ctx.createBiquadFilter();
      warmth.type = "lowpass";
      warmth.frequency.value = 3200;
      warmth.connect(this.musicGain);

      const delay = this.ctx.createDelay();
      delay.delayTime.value = 0.24;
      const delayFb = this.ctx.createGain();
      delayFb.gain.value = 0.16;
      const delayWet = this.ctx.createGain();
      delayWet.gain.value = 0.18;

      delay.connect(delayFb);
      delayFb.connect(delay);
      delay.connect(delayWet);
      delayWet.connect(warmth);

      this.musicBus = this.ctx.createGain();
      this.musicBus.gain.value = 1.0;
      this.musicBus.connect(warmth);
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
    const target = !this.musicEnabled ? 0.0 : isSpeaking ? 0.055 : 0.16;
    this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.1);
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(
        enabled ? 0.16 : 0.0,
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
    if (!enabled) this.stopSpeech();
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
      if (p && typeof p.catch === "function") p.catch(() => done(false));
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

    const femaleHints = ["ava", "samantha", "serena", "karen", "moira", "tessa", "victoria", "female"];
    const maleHints = ["brian", "andrew", "daniel", "alex", "oliver", "aaron", "arthur", "male"];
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
        u.pitch = 1.0;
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

    if (operatorLine) {
      onSpeakerChange?.("operator");
      let playedMp3 = false;
      if (clipId && operatorGender === "female") {
        playedMp3 = await this.playAudioClip(`/assets/voices/op_${clipId}.mp3`, token);
      }
      if (!playedMp3 && token === this.speechToken) {
        const spokenOp = operatorLine.replace(/Haloush/gi, "Haloosh");
        await this.speakBrowserFallback(spokenOp, operatorGender, token);
      }
    }

    if (token !== this.speechToken) return;

    if (moeLine) {
      onSpeakerChange?.("moe");
      let playedMp3 = false;
      if (clipId) {
        playedMp3 = await this.playAudioClip(`/assets/voices/moe_${clipId}.mp3`, token);
      }
      if (!playedMp3 && token === this.speechToken) {
        const spokenMoe = moeLine.replace(/Haloush/gi, "Haloosh");
        await this.speakBrowserFallback(spokenMoe, "male", token);
      }
    }

    if (token === this.speechToken) {
      onSpeakerChange?.(null);
      this.duckMusic(false);
    }
  }

  // =============================================
  // FAIRUZ MORNING TRIBUTE INTERLUDE (Oud + Strings)
  // =============================================
  playFairuzInterlude() {
    const ctx = this.ensureContext();
    if (!ctx || !this.master) return;
    this.fairuzLockUntil = Date.now() + 5400;

    // Warm Hijaz/Bayati-inspired Levantine morning melody (D4=293.66, Eb4=311.13, F#4=369.99, G4=392, A4=440, Bb4=466.16, C5=523.25, D5=587.33)
    const melody = [
      { f: 440.0, t: 0.0, d: 0.45 },
      { f: 466.16, t: 0.42, d: 0.35 },
      { f: 440.0, t: 0.78, d: 0.35 },
      { f: 392.0, t: 1.15, d: 0.48 },
      { f: 369.99, t: 1.65, d: 0.45 },
      { f: 392.0, t: 2.1, d: 0.32 },
      { f: 440.0, t: 2.45, d: 0.65 },

      { f: 523.25, t: 3.15, d: 0.38 },
      { f: 466.16, t: 3.55, d: 0.35 },
      { f: 440.0, t: 3.92, d: 0.38 },
      { f: 392.0, t: 4.32, d: 0.35 },
      { f: 369.99, t: 4.68, d: 0.4 },
      { f: 311.13, t: 5.08, d: 0.32 },
      { f: 293.66, t: 5.4, d: 0.9 },
    ];

    const now = ctx.currentTime;
    // Warm Drone String Pad (D3 + A3)
    [146.83, 220.0].forEach((df) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(df, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.06, now + 0.5);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 6.2);
      osc.connect(g);
      g.connect(this.master);
      osc.start(now);
      osc.stop(now + 6.3);
    });

    // Plucked Oud + Singing String voice
    melody.forEach((n) => {
      const start = now + n.t;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.f, start);
      flt.type = "lowpass";
      flt.frequency.setValueAtTime(2400, start);
      flt.frequency.exponentialRampToValueAtTime(700, start + n.d);

      g.gain.setValueAtTime(0.0001, start);
      g.gain.linearRampToValueAtTime(0.16, start + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, start + n.d);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this.master);
      osc.start(start);
      osc.stop(start + n.d + 0.05);
    });
  }

  // =============================================
  // FUNKY SLAP-BASS + WAH-CLAV + DISCO-FUNK BEAT
  // =============================================
  playFunkBass(freq, dur = 0.22, vol = 0.25) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq, now);

    flt.type = "lowpass";
    flt.Q.value = 3.2;
    flt.frequency.setValueAtTime(1450, now);
    flt.frequency.exponentialRampToValueAtTime(220, now + dur);

    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  playFunkStab(chord, dur = 0.14, vol = 0.065) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    chord.forEach((freq) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);

      flt.type = "bandpass";
      flt.Q.value = 1.8;
      flt.frequency.setValueAtTime(900, now);
      flt.frequency.exponentialRampToValueAtTime(2200, now + 0.05);
      flt.frequency.exponentialRampToValueAtTime(700, now + dur);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(vol, now + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this.musicBus);
      osc.start(now);
      osc.stop(now + dur + 0.03);
    });
  }

  playDiscoKick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(132, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.11);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playFunkSnare() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * 0.09);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 2100;
    bp.Q.value = 0.8;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicBus);
    src.start(now);
  }

  playFunkHat(open = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const dur = open ? 0.11 : 0.035;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 7200;
    const g = ctx.createGain();
    g.gain.setValueAtTime(open ? 0.065 : 0.038, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(hp);
    hp.connect(g);
    g.connect(this.musicBus);
    src.start(now);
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
    this.tone(155, 0.06, "sine", 0.22, 0, 62);
    this.noiseBurst(0.025, 900, 0.055, 0);
  }

  playSfx(sfx) {
    if (!this.voiceEnabled) return;
    if (sfx === "fairuz") {
      this.playFairuzInterlude();
      return;
    }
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
    // 114 BPM 16th-note Funk-Pop / Nu-Disco groove (131ms per 16th note)
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running") return;
      if (Date.now() < this.fairuzLockUntil) return;

      const prog = FUNK_GROOVES[this.musicMood] || FUNK_GROOVES.happy;
      const step = this.stepIndex % 16;
      const bar = Math.floor(this.stepIndex / 16) % prog.length;
      const current = prog[bar];
      this.stepIndex += 1;

      // Syncopated Slap-Funk Bassline
      if (step === 0) this.playFunkBass(current.bass[0], 0.22, 0.24);
      else if (step === 3) this.playFunkBass(current.bass[1], 0.14, 0.2);
      else if (step === 6) this.playFunkBass(current.bass[2], 0.18, 0.22);
      else if (step === 10) this.playFunkBass(current.bass[1], 0.14, 0.2);
      else if (step === 14) this.playFunkBass(current.bass[3], 0.16, 0.22);

      // Syncopated Funky Wah-Clav Chord Stabs
      if (step === 2 || step === 7 || step === 10 || step === 13) {
        this.playFunkStab(current.chord, step === 7 ? 0.22 : 0.12, 0.06);
      }

      // Disco-Funk Drums
      if (step === 0 || step === 8 || step === 10) this.playDiscoKick();
      if (step === 4 || step === 12) this.playFunkSnare();
      if (step % 2 === 0) this.playFunkHat(step === 6 || step === 14);
    }, 131);
  }
}

export const soundEngine = new SoundEngine();
