/**
 * Studio Audio Engine v2.3.2
 * - Warm Male Voice (Andrew Multilingual upbeat) + Female Voice (Ava Multilingual warm grounded) neural MP3s
 *   using native Arabic "هَلّوش" & natural "Fayrouz" pronunciation inside English lines
 * - Warm Arabic / Levantine Cafe Groove (Maqsum Darbuka + Oud + Qanun)
 * - Real Fairuz song preview playback + Fairuz Oud morning interlude fallback
 */
import { APP_VERSION } from "../config/version";

const BG_TRACKS = {
  tabla: `/assets/audio/bg-arabic-tabla.mp3?v=${APP_VERSION}`,
  funk: `/assets/audio/bg-funky-upbeat.mp3?v=${APP_VERSION}`,
};

const LAUGH_CLIPS = {
  male: `/assets/audio/laugh-male.mp3?v=${APP_VERSION}`,
  female: `/assets/audio/laugh-female.mp3?v=${APP_VERSION}`,
};

const HALA_LAUGH_CLIPS = new Set(["blue_5x", "favor_whatsapp_sticker"]);
const MOE_LAUGH_CLIPS = new Set([
  "blue",
  "love",
  "shift_love",
  "bribe",
  "favor_whatsapp_sticker",
  "favor_bestie_immunity",
  "blue_5x",
]);

const ROBOTIC_VOICE_DENYLIST = [
  "albert", "bad news", "bahh", "bells", "boing", "bubbles", "cellos",
  "fred", "good news", "jester", "junior", "organ", "ralph", "superstar",
  "trinoids", "whisper", "wobble", "zarvox", "espeak", "compact",
];

// Upbeat Arabic / Levantine Cafe Maqsum Grooves (Maqam Hijaz, Nahawand & Ajam)
const ARABIC_CAFE_GROOVES = {
  happy: [
    // Warm Beirut Morning (Ajam / Hijaz blend on D: D3 drone + dancing oud motif)
    { bass: 146.83, oud: [293.66, 369.99, 440.0, 587.33, 523.25, 440.0], qanun: [587.33, 440.0, 369.99] },
    { bass: 196.0, oud: [392.0, 466.16, 440.0, 392.0, 369.99, 293.66], qanun: [587.33, 466.16, 392.0] },
    { bass: 146.83, oud: [311.13, 369.99, 440.0, 466.16, 440.0, 392.0], qanun: [440.0, 369.99, 311.13] },
    { bass: 130.81, oud: [261.63, 311.13, 392.0, 440.0, 369.99, 293.66], qanun: [523.25, 392.0, 311.13] },
  ],
  love: [
    // Sweet Nahawand romantic cafe sway
    { bass: 130.81, oud: [261.63, 329.63, 392.0, 523.25, 493.88, 392.0], qanun: [523.25, 392.0, 329.63] },
    { bass: 174.61, oud: [349.23, 440.0, 523.25, 440.0, 392.0, 349.23], qanun: [523.25, 440.0, 349.23] },
    { bass: 196.0, oud: [392.0, 493.88, 587.33, 493.88, 440.0, 392.0], qanun: [587.33, 493.88, 392.0] },
    { bass: 130.81, oud: [261.63, 392.0, 493.88, 523.25, 440.0, 392.0], qanun: [523.25, 392.0, 261.63] },
  ],
  standby: [
    // Relaxed Fayrouz-style coastal dusk groove
    { bass: 146.83, oud: [293.66, 349.23, 440.0, 392.0, 349.23, 293.66], qanun: [440.0, 349.23, 293.66] },
    { bass: 116.54, oud: [233.08, 293.66, 349.23, 440.0, 392.0, 349.23], qanun: [466.16, 349.23, 293.66] },
  ],
  overthink: [
    // Cheeky minor Taqsim suspense groove
    { bass: 146.83, oud: [293.66, 311.13, 369.99, 440.0, 369.99, 311.13], qanun: [440.0, 369.99, 311.13] },
    { bass: 130.81, oud: [261.63, 311.13, 392.0, 369.99, 311.13, 293.66], qanun: [392.0, 311.13, 261.63] },
  ],
  hungry: [
    // Lively street-shawarma Maqsum bounce
    { bass: 164.81, oud: [329.63, 392.0, 440.0, 523.25, 440.0, 392.0], qanun: [523.25, 440.0, 329.63] },
    { bass: 146.83, oud: [293.66, 369.99, 440.0, 466.16, 440.0, 392.0], qanun: [587.33, 440.0, 369.99] },
  ],
  rage: [
    // Dramatic rapid darbuka chase
    { bass: 146.83, oud: [293.66, 440.0, 466.16, 369.99, 311.13, 293.66], qanun: [587.33, 466.16, 369.99] },
    { bass: 155.56, oud: [311.13, 466.16, 440.0, 369.99, 311.13, 293.66], qanun: [466.16, 369.99, 311.13] },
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
    this.musicVibe = "tabla";
    this.musicTimer = null;
    this.stepIndex = 0;
    this.fairuzLockUntil = 0;
    this.isSpeaking = false;
    this.isFairuzPlaying = false;

    this.voices = [];
    this.speechToken = 0;
    this.activeAudio = null;
    this.bgAudio = null;
    this.bgUsingRealAudio = false;
    this.fairuzAudio = null;
    this.fairuzFallbackTimer = null;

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

  updateBgVolume() {
    if (this.bgAudio) {
      if (!this.musicEnabled || this.isFairuzPlaying) {
        this.bgAudio.volume = 0;
      } else {
        this.bgAudio.volume = this.isSpeaking ? 0.055 : 0.26;
      }
    }
    if (this.musicGain && this.ctx) {
      const target =
        !this.musicEnabled || this.bgUsingRealAudio || this.isFairuzPlaying
          ? 0.0
          : this.isSpeaking
          ? 0.04
          : 0.14;
      this.musicGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.1);
    }
  }

  duckMusic(isSpeaking) {
    this.isSpeaking = Boolean(isSpeaking);
    this.updateBgVolume();
  }

  setMusicVibe(vibe) {
    if (vibe !== "tabla" && vibe !== "funk") return;
    this.musicVibe = vibe;
    if (this.bgAudio) {
      try {
        this.bgAudio.pause();
      } catch {
        // Ignore
      }
      this.bgAudio.src = BG_TRACKS[vibe];
      this.bgAudio.load();
    }
    if (this.musicEnabled && this.unlocked) {
      this.startRealBgTrack();
    }
  }

  isBgMusicPlaying() {
    return Boolean(this.bgAudio && !this.bgAudio.paused && this.musicEnabled);
  }

  async tryStartSplashMusic() {
    if (!this.musicEnabled || typeof Audio === "undefined") return false;
    try {
      const targetSrc = BG_TRACKS[this.musicVibe] || BG_TRACKS.tabla;
      if (!this.bgAudio) {
        this.bgAudio = new Audio(targetSrc);
        this.bgAudio.loop = true;
        this.bgAudio.preload = "auto";
      } else if (!this.bgAudio.src.includes(targetSrc)) {
        this.bgAudio.src = targetSrc;
      }
      if (!this.bgAudio.paused) {
        this.bgUsingRealAudio = true;
        this.updateBgVolume();
        return true;
      }
      this.bgAudio.volume = 0.22;
      await this.bgAudio.play();
      this.bgUsingRealAudio = true;
      this.updateBgVolume();
      return true;
    } catch {
      return false;
    }
  }

  startRealBgTrack() {
    if (typeof Audio === "undefined") return;
    if (!this.bgAudio) {
      this.bgAudio = new Audio(BG_TRACKS[this.musicVibe] || BG_TRACKS.tabla);
      this.bgAudio.loop = true;
      this.bgAudio.preload = "auto";
    }
    const targetSrc = BG_TRACKS[this.musicVibe] || BG_TRACKS.tabla;
    if (!this.bgAudio.src.includes(targetSrc)) {
      this.bgAudio.src = targetSrc;
    }
    if (!this.bgAudio.paused && this.bgAudio.src.includes(targetSrc)) {
      this.bgUsingRealAudio = true;
      this.updateBgVolume();
      return;
    }
    this.updateBgVolume();
    const p = this.bgAudio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        this.bgUsingRealAudio = true;
        this.updateBgVolume();
      }).catch(() => {
        this.bgUsingRealAudio = false;
        this.updateBgVolume();
      });
    } else {
      this.bgUsingRealAudio = true;
    }
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopFairuzSong();
      if (this.bgAudio) {
        try {
          this.bgAudio.pause();
        } catch {
          // Ignore
        }
      }
    } else if (this.unlocked) {
      this.startMusicLoop();
    }
    this.updateBgVolume();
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
    const maleHints = ["steffan", "liam", "daniel", "alex", "oliver", "aaron", "arthur", "male"];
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
        if (HALA_LAUGH_CLIPS.has(clipId)) {
          await this.playAudioClip(LAUGH_CLIPS.female, token);
        }
        if (token === this.speechToken) {
          playedMp3 = await this.playAudioClip(`/assets/voices/op_${clipId}.mp3?v=${APP_VERSION}`, token);
        }
      }
      if (!playedMp3 && token === this.speechToken) {
        const spokenOp = operatorLine.replace(/Haloush/gi, "Hal-loosh");
        await this.speakBrowserFallback(spokenOp, operatorGender, token);
      }
    }

    if (token !== this.speechToken) return;

    if (moeLine) {
      onSpeakerChange?.("moe");
      let playedMp3 = false;
      if (clipId) {
        if (MOE_LAUGH_CLIPS.has(clipId)) {
          await this.playAudioClip(LAUGH_CLIPS.male, token);
        }
        if (token === this.speechToken) {
          playedMp3 = await this.playAudioClip(`/assets/voices/moe_${clipId}.mp3?v=${APP_VERSION}`, token);
        }
      }
      if (!playedMp3 && token === this.speechToken) {
        const spokenMoe = moeLine.replace(/Haloush/gi, "Hal-loosh");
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

  stopFairuzSong() {
    this.fairuzLockUntil = 0;
    this.isFairuzPlaying = false;
    if (this.fairuzFallbackTimer) {
      window.clearTimeout(this.fairuzFallbackTimer);
      this.fairuzFallbackTimer = null;
    }
    if (this.fairuzAudio) {
      try {
        this.fairuzAudio.pause();
        this.fairuzAudio.currentTime = 0;
        this.fairuzAudio.onended = null;
        this.fairuzAudio.onerror = null;
      } catch {
        // Ignore
      }
    }
    this.updateBgVolume();
  }

  playFairuzSong(song, onEnded = null) {
    this.stopFairuzSong();
    this.ensureContext();
    let endedFired = false;
    const finish = () => {
      if (endedFired) return;
      endedFired = true;
      this.fairuzLockUntil = 0;
      this.isFairuzPlaying = false;
      this.updateBgVolume();
      onEnded?.();
    };

    this.isFairuzPlaying = true;
    this.updateBgVolume();

    let fallbackHandled = false;
    const runFallback = () => {
      if (fallbackHandled) return;
      fallbackHandled = true;
      this.fairuzLockUntil = Date.now() + 6200;
      this.playFairuzInterlude();
      this.fairuzFallbackTimer = window.setTimeout(finish, 6500);
    };

    if (!song?.previewUrl || typeof Audio === "undefined") {
      runFallback();
      return false;
    }

    const audio = this.fairuzAudio || new Audio();
    this.fairuzAudio = audio;
    this.fairuzLockUntil = Date.now() + 31000;
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0.025, this.ctx.currentTime, 0.15);
    }

    audio.onended = finish;
    audio.onerror = runFallback;
    audio.src = song.previewUrl;
    audio.volume = 0.82;

    const p = audio.play();
    if (p && typeof p.catch === "function") {
      p.catch(runFallback);
    }
    return true;
  }

  // =============================================
  // ARABIC / LEVANTINE CAFE MAQSUM + OUD + QANUN
  // =============================================
  playOudPluck(freq, dur = 0.36, vol = 0.17) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;

    // Double-course Oud shimmer (fundamental + subtle detuned octave/unison feel)
    [1, 1.003].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = idx === 0 ? "triangle" : "sine";
      osc.frequency.setValueAtTime(freq * mult, now);

      flt.type = "lowpass";
      flt.Q.value = 1.6;
      flt.frequency.setValueAtTime(2100, now);
      flt.frequency.exponentialRampToValueAtTime(420, now + dur);

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(idx === 0 ? vol : vol * 0.45, now + 0.014);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

      osc.connect(flt);
      flt.connect(g);
      g.connect(this.musicBus);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });
  }

  playQanunPluck(freq, dur = 0.22, vol = 0.075) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(freq * 2, now);
    flt.type = "bandpass";
    flt.Q.value = 2.0;
    flt.frequency.setValueAtTime(2800, now);
    flt.frequency.exponentialRampToValueAtTime(1100, now + dur);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(flt);
    flt.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  playDarbukaDoum() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(56, now + 0.14);
    g.gain.setValueAtTime(0.32, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2);
    osc.connect(g);
    g.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.22);
  }

  playDarbukaTek(accent = false) {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const sampleCount = Math.floor(ctx.sampleRate * 0.055);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = accent ? 2650 : 2100;
    bp.Q.value = 1.6;
    const g = ctx.createGain();
    g.gain.setValueAtTime(accent ? 0.15 : 0.095, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.musicBus);
    src.start(now);
  }

  playRiqqShimmer() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicBus) return;
    const now = ctx.currentTime;
    const dur = 0.045;
    const sampleCount = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 6800;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.032, now);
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
    this.startRealBgTrack();
    if (this.musicTimer) return;
    // Fallback upbeat synth groove (~124 BPM, 121ms per step) only if real MP3 playback is unavailable
    this.musicTimer = window.setInterval(() => {
      if (this.bgUsingRealAudio || this.isFairuzPlaying) return;
      if (!this.musicEnabled || !this.ctx || this.ctx.state !== "running") return;
      if (Date.now() < this.fairuzLockUntil) return;

      const prog = ARABIC_CAFE_GROOVES[this.musicMood] || ARABIC_CAFE_GROOVES.happy;
      const step = this.stepIndex % 16;
      const bar = Math.floor(this.stepIndex / 16) % prog.length;
      const current = prog[bar];
      this.stepIndex += 1;

      // Oud warm drone bass on downbeats
      if (step === 0 || step === 8) {
        this.playOudPluck(current.bass, 0.55, 0.16);
      }

      // Expressive Plucked Oud Maqam melody
      const oudSteps = { 0: 0, 2: 1, 5: 2, 8: 3, 11: 4, 14: 5 };
      if (step in oudSteps) {
        this.playOudPluck(current.oud[oudSteps[step]], 0.34, 0.14);
      }

      // Sparkling Qanun zither accents
      if (step === 4 || step === 10 || step === 13) {
        const qi = step === 4 ? 0 : step === 10 ? 1 : 2;
        this.playQanunPluck(current.qanun[qi], 0.24, 0.055);
      }

      // Classic Arabic Maqsum Darbuka (Doum - tek - _ - tek - Doum - _ - tek - ka)
      if (step === 0 || step === 8) this.playDarbukaDoum();
      if (step === 3 || step === 6 || step === 12) this.playDarbukaTek(step === 6);
      if (step === 14) this.playDarbukaTek(false);
      if (step % 2 === 0) this.playRiqqShimmer();
    }, 146);
  }
}

export const soundEngine = new SoundEngine();
