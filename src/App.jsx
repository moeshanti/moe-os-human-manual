import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { soundEngine } from "./audio/soundEngine";
import { VoiceWaveIcon } from "./components/AppIcons";
import CombosDrawer from "./components/CombosDrawer";
import FairuzJukeboxModal from "./components/FairuzJukeboxModal";
import FavorsPanel from "./components/FavorsPanel";
import LeaderboardView from "./components/LeaderboardView";
import LevelHud from "./components/LevelHud";
import LevelsTab from "./components/LevelsTab";
import LicenseModal from "./components/LicenseModal";
import ManualView from "./components/ManualView";
import MicroTour from "./components/MicroTour";
import MoodTelemetry from "./components/MoodTelemetry";
import MusicNoteIcon from "./components/MusicNoteIcon";
import OperatorModal from "./components/OperatorModal";
import PreIntroSplash from "./components/PreIntroSplash";
import SplashScreen from "./components/SplashScreen";
import ThreeGameStage from "./components/ThreeGameStage";
import UpdateBanner from "./components/UpdateBanner";
import { APP_VERSION } from "./config/version";
import { ACHIEVEMENTS } from "./data/achievements";
import { DISCOVERABLE_COMBOS, resolveAction } from "./data/combos";
import { FAIRUZ_SONGS } from "./data/fairuzSongs";
import { LEVELS } from "./data/levels";
import { GUEST_AVATARS, RELATIONSHIPS, getMoodTier } from "./data/relationships";
import {
  DEFAULT_HALOUSH,
  getSavedActiveOperatorId,
  hasSeenMicroTour,
  loadOperators,
  markMicroTourSeen,
  readLocalOperators,
  saveOperator,
  setSavedActiveOperatorId,
  subscribeLeaderboard,
} from "./firebase";

const HOLD_DURATION_MS = 1600;

const WA_STICKERS = [
  { id: "jinmiran", image: "/assets/stickers/baby-gif-1.gif", alt: "Funny toddler making a cheeky dramatic face GIF sticker" },
  { id: "shocked", image: "/assets/stickers/baby-gif-2.gif", alt: "Baby gasping in hilarious shock GIF sticker" },
  { id: "squint", image: "/assets/stickers/baby-gif-3.gif", alt: "Sassy toddler squinting and teasing GIF sticker" },
  { id: "laugh", image: "/assets/stickers/baby-gif-4.gif", alt: "Chubby baby in striped onesie belly-laughing GIF sticker" },
  { id: "dance", image: "/assets/stickers/baby-gif-5.gif", alt: "Funny baby dancing happily GIF sticker" },
  { id: "sideeye", image: "/assets/stickers/baby-gif-6.gif", alt: "Iconic toddler giving sassy side-eye GIF sticker" },
];

const STICKER_SLOTS = [
  { leftPct: 4, topPct: 54, delayMs: 0, rotateDeg: -10, driftX: 16 },
  { leftPct: 14, topPct: 24, delayMs: 180, rotateDeg: 8, driftX: -14 },
  { leftPct: 74, topPct: 26, delayMs: 340, rotateDeg: -7, driftX: 14 },
  { leftPct: 83, topPct: 56, delayMs: 520, rotateDeg: 11, driftX: -16 },
];

export default function App() {
  const [entered, setEntered] = useState(false);
  const [showPreSplash, setShowPreSplash] = useState(true);
  const [showTour, setShowTour] = useState(() => !hasSeenMicroTour());
  const [mode, setMode] = useState("play"); // "play" | "levels" | "manual" | "leaderboard"

  const [operators, setOperators] = useState(() => readLocalOperators());
  const [activeOperatorId, setActiveOperatorId] = useState(() =>
    getSavedActiveOperatorId()
  );

  const [musicOn, setMusicOn] = useState(true);
  const [musicVibe, setMusicVibe] = useState("tabla");
  const [voiceOn, setVoiceOn] = useState(true);
  const [voiceLang, setVoiceLang] = useState(() => soundEngine.getVoiceLang());

  const [mood, setMood] = useState(68);
  const [patience, setPatience] = useState(74);
  const [hunger, setHunger] = useState(72);
  const [beverage, setBeverage] = useState(68);
  const [lastDelta, setLastDelta] = useState(null);

  const [moeExpr, setMoeExpr] = useState("happy");
  const [halaExpr, setHalaExpr] = useState("smile");
  const [operatorSpeech, setOperatorSpeech] = useState(
    `Ooh look, a 3D keyboard! Wait—which button shouldn't I press?`
  );
  const [moeSpeech, setMoeSpeech] = useState(
    RELATIONSHIPS.inner_circle.greeting("Haloush", true)
  );
  const [activeSpeaker, setActiveSpeaker] = useState(null);
  const [burstText, setBurstText] = useState(null);
  const [overlayFx, setOverlayFx] = useState(null);
  const [iceAge, setIceAge] = useState(false);
  const [caffeineActive, setCaffeineActive] = useState(false);
  const [screenShake, setScreenShake] = useState(false);

  const [armedModifier, setArmedModifier] = useState(null);
  const [blackHoldProgress, setBlackHoldProgress] = useState(0);
  const blackHoldRef = useRef({ active: false, start: 0, timer: null, firedHold: false });
  const blueTapTimesRef = useRef([]);
  const pressCountRef = useRef(0);
  const physicalModRef = useRef({ shift: false, alt: false });

  const [operatorModalOpen, setOperatorModalOpen] = useState(false);
  const [combosOpen, setCombosOpen] = useState(false);
  const [licenseOpen, setLicenseOpen] = useState(false);
  const [fairuzJukeboxOpen, setFairuzJukeboxOpen] = useState(false);
  const [activeFairuzSong, setActiveFairuzSong] = useState(null);
  const [pendingFairuzFavor, setPendingFairuzFavor] = useState(null);
  const fairuzIndexRef = useRef(0);
  const [floatingStickers, setFloatingStickers] = useState([]);
  const stickerIndexRef = useRef(0);
  const stickerTimerRef = useRef(null);
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  // Level Run State
  const [activeLevel, setActiveLevel] = useState(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [levelScore, setLevelScore] = useState(0);
  const [groupTicker, setGroupTicker] = useState([]);
  const [lastRunResult, setLastRunResult] = useState(null);
  const levelRunRef = useRef({
    didDrink: false,
    didFood: false,
    reached60: false,
    reached85: false,
    reached90: false,
    hitMeltdown: false,
    defrosted: false,
    positiveActions: 0,
    firedCrises: new Set(),
    sabotageElapsed: 0,
  });

  const [waitingWorker, setWaitingWorker] = useState(null);
  const activeLevelRef = useRef(null);
  activeLevelRef.current = activeLevel;

  useEffect(() => {
    let active = true;
    loadOperators().then((list) => {
      if (active && list.length) setOperators(list);
    });
    const unsub = subscribeLeaderboard((list) => {
      if (active && list.length) setOperators(list);
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    const hadController = Boolean(navigator.serviceWorker.controller);

    const activateOrPrompt = (worker) => {
      if (!worker || !navigator.serviceWorker.controller) return;
      const canAutoReload =
        navigator.onLine !== false &&
        !activeLevelRef.current &&
        window.sessionStorage.getItem("moe_sw_reloaded") !== APP_VERSION;

      if (canAutoReload) {
        try {
          window.sessionStorage.setItem("moe_sw_reloaded", APP_VERSION);
        } catch {
          // Ignore storage restrictions in private mode
        }
        worker.postMessage({ type: "SKIP_WAITING" });
      } else {
        setWaitingWorker(worker);
      }
    };

    let regRef = null;
    const checkForUpdates = () => {
      if (regRef && navigator.onLine !== false) {
        regRef.update().catch(() => {});
      }
    };

    navigator.serviceWorker
      .register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        regRef = reg;
        if (reg.waiting) activateOrPrompt(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              activateOrPrompt(nw);
            }
          });
        });
        checkForUpdates();
      })
      .catch(() => {});

    const onVisibility = () => {
      if (document.visibilityState === "visible") checkForUpdates();
    };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pageshow", checkForUpdates);
    window.addEventListener("online", checkForUpdates);
    const intervalId = window.setInterval(checkForUpdates, 30 * 60 * 1000);

    let refreshing = false;
    const onCtrl = () => {
      if (hadController && !refreshing && navigator.onLine !== false) {
        refreshing = true;
        window.location.reload();
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", onCtrl);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pageshow", checkForUpdates);
      window.removeEventListener("online", checkForUpdates);
      window.clearInterval(intervalId);
      navigator.serviceWorker.removeEventListener("controllerchange", onCtrl);
    };
  }, []);

  const activeOperator = useMemo(
    () =>
      operators.find((o) => o.id === activeOperatorId) ||
      operators.find((o) => o.id === "haloush") ||
      DEFAULT_HALOUSH,
    [operators, activeOperatorId]
  );

  const operatorGender = useMemo(() => {
    if (activeOperator.isHaloush) return "female";
    if (activeOperator.gender) return activeOperator.gender;
    const match = GUEST_AVATARS.find((g) => g.src === activeOperator.guestAvatar);
    return match?.gender || "female";
  }, [activeOperator]);

  const relationship = useMemo(
    () =>
      RELATIONSHIPS[activeOperator.relationship] || RELATIONSHIPS.inner_circle,
    [activeOperator]
  );

  const favorsCount =
    typeof activeOperator.favors === "number"
      ? activeOperator.favors
      : relationship.startingFavors;

  const moodTier = useMemo(() => getMoodTier(mood), [mood]);

  useEffect(() => {
    if (!entered) return;
    if (mood < 30) soundEngine.setMusicMood("rage");
    else if (hunger < 35 || beverage < 35) soundEngine.setMusicMood("hungry");
    else soundEngine.setMusicMood(moodTier.music);
  }, [entered, mood, hunger, beverage, moodTier]);

  const showToastMsg = useCallback((title, sub) => {
    setToast({ title, sub, id: Date.now() });
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const updateOperatorProgress = useCallback(
    (updater) => {
      setOperators((prev) =>
        prev.map((op) => {
          if (op.id !== activeOperator.id) return op;
          const updated = updater(op);
          saveOperator(updated);
          return updated;
        })
      );
    },
    [activeOperator.id]
  );

  const evaluateAchievements = useCallback(
    (op, ctx) => {
      const earned = new Set(op.achievements || []);
      const newlyUnlocked = [];
      const grant = (id) => {
        if (!earned.has(id)) {
          earned.add(id);
          const meta = ACHIEVEMENTS.find((a) => a.id === id);
          if (meta) newlyUnlocked.push(meta);
        }
      };

      if (ctx.comboId === "shift_white") grant("wrong_button_certified");
      if (ctx.comboId === "alt_drink") grant("decaf_detective");
      if (ctx.wasIceAge && ctx.comboId === "shift_gift")
        grant("corporate_defroster");
      if (ctx.nextMood >= 95) grant("peak_charm");
      if (ctx.comboId === "blue_5x") grant("blue_overdrive");
      if (ctx.actionId === "reset" && ctx.wasBad) grant("pin_paramedic");
      if (ctx.comboId === "shift_alt") grant("root_hacker");
      if ((ctx.unlockedCombos || []).length >= 10) grant("combo_hunter");
      if (ctx.beatLevel === 3) grant("group_firefighter");
      if (ctx.beatLevel === 4) grant("master_operator");

      const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));
      const finalArr = Array.from(earned).filter((id) => validIds.has(id));
      if (newlyUnlocked.length > 0) {
        soundEngine.playSfx("achievement");
        const first = newlyUnlocked[0];
        showToastMsg(`🏆 Trophy Unlocked: ${first.title}`, first.desc);
      }
      return finalArr;
    },
    [showToastMsg]
  );

  const fireAction = useCallback(
    (rawActionId) => {
      let actionId = rawActionId;

      if (actionId === "blue") {
        const now = Date.now();
        blueTapTimesRef.current = [
          ...blueTapTimesRef.current.filter((t) => now - t < 2400),
          now,
        ];
        if (blueTapTimesRef.current.length >= 5) {
          blueTapTimesRef.current = [];
          actionId = "blue_5x";
        }
      } else if (actionId !== "blue_5x") {
        blueTapTimesRef.current = [];
      }

      pressCountRef.current += 1;
      const result = resolveAction(actionId, {
        operator: activeOperator,
        pressCount: pressCountRef.current,
        mood,
      });
      if (!result) return;

      const scaleDelta = (val) => {
        if (val > 0) return Math.round(val * relationship.positiveMult);
        if (val < 0) return Math.round(val * relationship.negativeMult);
        return 0;
      };

      const prevMood = mood;
      const wasIceAge = iceAge;
      const wasBad = mood < 30;

      let nextMood = mood + scaleDelta(result.moodDelta);
      if (actionId === "shift_black" && relationship.iceAgePenalty) {
        nextMood += relationship.iceAgePenalty;
      }
      if (typeof result.forceMinMood === "number") {
        nextMood = Math.max(nextMood, result.forceMinMood);
      }
      if (typeof result.forceExactMood === "number") {
        nextMood = result.forceExactMood;
      }
      nextMood = Math.max(0, Math.min(100, nextMood));

      const careMult =
        actionId.includes("food") || actionId.includes("drink")
          ? relationship.careMult
          : 1;
      const nextPatience = Math.max(
        0,
        Math.min(100, patience + Math.round(result.patienceDelta * careMult))
      );
      const nextHunger = Math.max(
        0,
        Math.min(100, hunger + Math.round(result.hungerDelta * careMult))
      );
      const nextBeverage = Math.max(
        0,
        Math.min(100, beverage + Math.round(result.beverageDelta * careMult))
      );

      setMood(nextMood);
      setPatience(nextPatience);
      setHunger(nextHunger);
      setBeverage(nextBeverage);
      setLastDelta(Math.round(nextMood - prevMood));

      if (
        (nextHunger < 35 || nextBeverage < 35) &&
        result.moeExpr === "happy" &&
        actionId !== "food" &&
        actionId !== "drink"
      ) {
        setMoeExpr("needs-drink");
      } else if (nextMood >= 85 && result.moeExpr === "happy") {
        setMoeExpr("laugh");
      } else if (nextMood < 15 && result.moeExpr !== "laugh") {
        setMoeExpr("rage");
      } else {
        setMoeExpr(result.moeExpr);
      }

      if (nextMood >= 90 && result.halaExpr === "smile") {
        setHalaExpr("wink");
      } else {
        setHalaExpr(result.halaExpr || "smile");
      }

      setOperatorSpeech(result.operatorSpeech || "");
      setMoeSpeech(result.speech);
      setBurstText({ text: result.burst, key: Date.now() });
      setOverlayFx(result.overlay || null);
      if (result.clearIceAge) setIceAge(false);
      if (actionId === "shift_black") setIceAge(true);

      if (actionId === "alt_drink") {
        setCaffeineActive(true);
        window.setTimeout(() => setCaffeineActive(false), 3200);
      }
      if (result.screenShake) {
        setScreenShake(true);
        window.setTimeout(() => setScreenShake(false), 750);
      }

      if (actionId === "drink") {
        const song = FAIRUZ_SONGS[fairuzIndexRef.current % FAIRUZ_SONGS.length];
        fairuzIndexRef.current += 1;
        soundEngine.stopSpeech();
        setActiveFairuzSong(song);
        soundEngine.playFairuzSong(song, () => {
          setActiveFairuzSong((curr) => (curr?.id === song.id ? null : curr));
        });
        setOperatorSpeech(`Playing "${song.title}" by Fairuz just for you 🌸🎶`);
        setMoeSpeech(song.line);
      } else if (actionId === "shift_drink") {
        soundEngine.stopSpeech();
        setPendingFairuzFavor(null);
        setFairuzJukeboxOpen(true);
      } else {
        soundEngine.playSfx(result.sfx);
        soundEngine.speakExchange({
          clipId: actionId,
          operatorLine: result.operatorSpeech || "",
          operatorGender,
          moeLine: result.speech,
          onSpeakerChange: setActiveSpeaker,
        });
      }

      if (activeLevel) {
        const run = levelRunRef.current;
        if (actionId === "drink" || actionId === "alt_drink") run.didDrink = true;
        if (actionId === "food" || actionId === "shift_food" || actionId === "alt_food")
          run.didFood = true;
        if (nextMood >= 60) run.reached60 = true;
        if (nextMood >= 85) run.reached85 = true;
        if (nextMood >= 90) run.reached90 = true;
        if (nextMood < 15) run.hitMeltdown = true;
        if (wasIceAge && (actionId === "shift_gift" || actionId === "shift_bribe" || actionId === "reset")) {
          run.defrosted = true;
        }
        if (nextMood - prevMood > 0) {
          run.positiveActions += 1;
          setLevelScore((s) => s + Math.max(40, (nextMood - prevMood) * 12));
        }
      }

      updateOperatorProgress((op) => {
        const existingCombos = op.unlockedCombos || [];
        const isNewCombo =
          result.comboId && !existingCombos.includes(result.comboId);
        const unlockedCombos = isNewCombo
          ? [...existingCombos, result.comboId]
          : existingCombos;

        let nextFavors =
          typeof op.favors === "number" ? op.favors : relationship.startingFavors;
        if (isNewCombo) nextFavors += 1;
        const nextLaughs =
          result.statKey === "laughs" ? (op.laughs || 0) + 1 : op.laughs || 0;
        if (result.statKey === "laughs" && nextLaughs % 3 === 0) {
          nextFavors += 1;
          showToastMsg("🎟️ +1 Favor Earned!", "You made Moe laugh 3 times!");
        } else if (isNewCombo) {
          const meta = DISCOVERABLE_COMBOS.find((c) => c.id === result.comboId);
          if (meta) {
            showToastMsg(
              `🔓 Combo ${unlockedCombos.length}/${DISCOVERABLE_COMBOS.length} (+1 🎟️ Favor!)`,
              `${meta.keys} — ${meta.title}`
            );
          }
        }

        const nextStats = {
          ...op,
          favors: Math.min(99, nextFavors),
          unlockedCombos,
          totalPresses: (op.totalPresses || 0) + 1,
          [result.statKey || "__noop"]:
            result.statKey ? (op[result.statKey] || 0) + 1 : undefined,
        };
        delete nextStats.__noop;

        nextStats.achievements = evaluateAchievements(nextStats, {
          comboId: result.comboId,
          actionId,
          wasIceAge,
          wasBad,
          nextMood,
          unlockedCombos,
        });

        return nextStats;
      });
    },
    [
      activeOperator,
      operatorGender,
      mood,
      patience,
      hunger,
      beverage,
      iceAge,
      relationship,
      activeLevel,
      updateOperatorProgress,
      evaluateAchievements,
      showToastMsg,
    ]
  );

  const showNextBabySticker = useCallback(() => {
    const startIdx = stickerIndexRef.current;
    stickerIndexRef.current = (startIdx + 2) % WA_STICKERS.length;
    const waveId = Date.now();
    const wave = STICKER_SLOTS.map((slot, i) => {
      const base = WA_STICKERS[(startIdx + i) % WA_STICKERS.length];
      return {
        ...base,
        ...slot,
        waveId,
        uid: `${waveId}-${base.id}-${i}`,
      };
    });
    setFloatingStickers(wave);
    if (stickerTimerRef.current) window.clearTimeout(stickerTimerRef.current);
    stickerTimerRef.current = window.setTimeout(() => {
      setFloatingStickers((curr) => (curr[0]?.waveId === waveId ? [] : curr));
    }, 5800);
  }, []);

  const applyFavorEffects = useCallback(
    (favor, selectedSong = null) => {
      if (favorsCount < favor.cost) return;
      soundEngine.playKeyThock("modifier");
      const name = activeOperator.name || "Friend";
      const opLine = selectedSong
        ? `Putting on Fairuz — "${selectedSong.title}" (${selectedSong.arabic}) 🌸🎶`
        : favor.operatorLine(name);
      const moeLine = selectedSong ? selectedSong.line : favor.moeReply(name);

      const prevMood = mood;
      let nextMood = mood + (favor.effects.mood || 0);
      if (favor.effects.forceMinMood) {
        nextMood = Math.max(nextMood, favor.effects.forceMinMood);
      }
      nextMood = Math.max(0, Math.min(100, nextMood));

      setMood(nextMood);
      setPatience((p) => Math.min(100, p + (favor.effects.patience || 0)));
      setHunger((h) =>
        favor.effects.hunger === 100 ? 100 : Math.min(100, h + (favor.effects.hunger || 0))
      );
      setBeverage((b) =>
        favor.effects.beverage === 100 ? 100 : Math.min(100, b + (favor.effects.beverage || 0))
      );
      setLastDelta(Math.round(nextMood - prevMood));

      if (favor.effects.clearIceAge || favor.effects.iceAge === false) {
        setIceAge(false);
      }
      setMoeExpr(favor.moeExpr || "laugh");
      setHalaExpr(favor.halaExpr || "sweet");
      setOperatorSpeech(opLine);
      setMoeSpeech(moeLine);
      setBurstText({
        text: selectedSong ? `🌸 ${selectedSong.title.toUpperCase()} 🌸` : favor.title.toUpperCase(),
        key: Date.now(),
      });
      setOverlayFx(favor.overlay || "hearts");

      if (favor.id === "whatsapp_sticker") {
        showNextBabySticker();
      }

      if (selectedSong) {
        soundEngine.stopSpeech();
        setActiveFairuzSong(selectedSong);
        soundEngine.playFairuzSong(selectedSong, () => {
          setActiveFairuzSong((curr) => (curr?.id === selectedSong.id ? null : curr));
        });
      } else {
        soundEngine.playSfx(favor.sfx || "love");
        soundEngine.speakExchange({
          clipId: `favor_${favor.id}`,
          operatorLine: opLine,
          operatorGender,
          moeLine,
          onSpeakerChange: setActiveSpeaker,
        });
      }

      updateOperatorProgress((op) => ({
        ...op,
        favors: Math.max(0, favorsCount - favor.cost),
      }));
    },
    [favorsCount, activeOperator, mood, operatorGender, updateOperatorProgress]
  );

  // Cash in a Relationship / University Favor!
  const handleUseFavor = useCallback(
    (favor) => {
      if (favorsCount < favor.cost) return;
      if (favor.id === "fairuz_song") {
        soundEngine.playKeyThock("modifier");
        setPendingFairuzFavor(favor);
        setFairuzJukeboxOpen(true);
        return;
      }
      applyFavorEffects(favor, null);
    },
    [favorsCount, applyFavorEffects]
  );

  const handleSelectFairuzSong = useCallback(
    (song) => {
      setFairuzJukeboxOpen(false);
      if (pendingFairuzFavor) {
        const favor = pendingFairuzFavor;
        setPendingFairuzFavor(null);
        applyFavorEffects(favor, song);
        return;
      }

      soundEngine.stopSpeech();
      setActiveFairuzSong(song);
      soundEngine.playFairuzSong(song, () => {
        setActiveFairuzSong((curr) => (curr?.id === song.id ? null : curr));
      });
      setMood((m) => Math.min(100, m + 16));
      setPatience((p) => Math.min(100, p + 12));
      setBeverage((b) => Math.min(100, b + 15));
      setMoeExpr("happy");
      setHalaExpr("sweet");
      setOverlayFx("sparkles");
      setBurstText({ text: `🌸 ${song.title.toUpperCase()} 🌸`, key: Date.now() });
      setOperatorSpeech(`Playing Fairuz — "${song.title}" (${song.arabic}) 🌸🎶`);
      setMoeSpeech(song.line);
    },
    [pendingFairuzFavor, applyFavorEffects]
  );

  const handleToggleModifier = useCallback(
    (mod) => {
      soundEngine.playKeyThock("modifier");
      if (armedModifier && armedModifier !== mod) {
        setArmedModifier(null);
        fireAction("shift_alt");
        return;
      }
      setArmedModifier((prev) => {
        const next = prev === mod ? null : mod;
        if (next) setHalaExpr("smirk");
        return next;
      });
    },
    [armedModifier, fireAction]
  );

  const handleTriggerKey = useCallback(
    (baseKey) => {
      soundEngine.playKeyThock("primary");
      const activeMod =
        armedModifier ||
        (physicalModRef.current.shift
          ? "shift"
          : physicalModRef.current.alt
          ? "alt"
          : null);

      if (activeMod) {
        setArmedModifier(null);
        const candidate = `${activeMod}_${baseKey}`;
        const valid = resolveAction(candidate, { operator: activeOperator, mood });
        fireAction(valid ? candidate : baseKey);
        return;
      }

      if (baseKey === "black") fireAction("black_tap");
      else fireAction(baseKey);
    },
    [armedModifier, activeOperator, mood, fireAction]
  );

  const handleBlackDown = useCallback(() => {
    soundEngine.playKeyThock("primary");
    const activeMod =
      armedModifier ||
      (physicalModRef.current.shift
        ? "shift"
        : physicalModRef.current.alt
        ? "alt"
        : null);

    if (activeMod) {
      setArmedModifier(null);
      fireAction(`${activeMod}_black`);
      return;
    }

    const state = blackHoldRef.current;
    state.active = true;
    state.firedHold = false;
    state.start = performance.now();
    window.clearInterval(state.timer);
    state.timer = window.setInterval(() => {
      const elapsed = performance.now() - state.start;
      const pct = Math.min(1, elapsed / HOLD_DURATION_MS);
      setBlackHoldProgress(pct);
      if (pct >= 1 && !state.firedHold) {
        state.firedHold = true;
        state.active = false;
        window.clearInterval(state.timer);
        setBlackHoldProgress(0);
        fireAction("black_hold");
      }
    }, 35);
  }, [armedModifier, fireAction]);

  const handleBlackUp = useCallback(
    (canceled = false) => {
      const state = blackHoldRef.current;
      if (!state.active && !state.firedHold) return;
      window.clearInterval(state.timer);
      setBlackHoldProgress(0);
      if (!canceled && !state.firedHold && state.active) {
        fireAction("black_tap");
      }
      state.active = false;
    },
    [fireAction]
  );

  const handleResetPinhole = useCallback(() => {
    soundEngine.playKeyThock("pinhole");
    setArmedModifier(null);
    fireAction("reset");
    showNextBabySticker();
  }, [fireAction, showNextBabySticker]);

  useEffect(() => {
    if (!entered) return;
    const onKeyDown = (e) => {
      if (e.target && ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName))
        return;
      if (e.key === "Shift") physicalModRef.current.shift = true;
      if (e.key === "Alt") physicalModRef.current.alt = true;
      if (e.repeat) return;
      const k = e.key.toLowerCase();
      if (k === "1" || k === "b") handleTriggerKey("blue");
      else if (k === "2" || k === "w") handleTriggerKey("white");
      else if (k === "3" || k === "k") handleTriggerKey("black");
      else if (k === "f") handleTriggerKey("food");
      else if (k === "d") handleTriggerKey("drink");
      else if (k === "l") handleTriggerKey("love");
      else if (k === "g") handleTriggerKey("gift");
      else if (k === "r") handleResetPinhole();
    };
    const onKeyUp = (e) => {
      if (e.key === "Shift") physicalModRef.current.shift = false;
      if (e.key === "Alt") physicalModRef.current.alt = false;
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [entered, handleTriggerKey, handleResetPinhole]);

  useEffect(() => {
    if (!entered) return;
    if (!activeLevel) {
      const id = window.setInterval(() => {
        setHunger((h) => Math.max(15, h - 0.35));
        setBeverage((b) => Math.max(15, b - 0.45));
      }, 2500);
      return () => window.clearInterval(id);
    }

    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const nextT = prev - 1;
        const run = levelRunRef.current;
        const d = activeLevel.drain;
        setHunger((h) => Math.max(0, h - d.hunger));
        setBeverage((b) => Math.max(0, h - d.beverage));
        setPatience((p) =>
          Math.max(0, p - d.patience * relationship.patienceDrainMult)
        );
        setMood((m) => {
          const nextM = Math.max(0, m - d.mood);
          if (nextM < 15) run.hitMeltdown = true;
          return nextM;
        });

        for (const crisis of activeLevel.crises || []) {
          if (nextT === crisis.atRemaining && !run.firedCrises.has(crisis.atRemaining)) {
            run.firedCrises.add(crisis.atRemaining);
            if (crisis.effect.hunger)
              setHunger((v) => Math.max(0, v + crisis.effect.hunger));
            if (crisis.effect.beverage)
              setBeverage((v) => Math.max(0, v + crisis.effect.beverage));
            if (crisis.effect.patience)
              setPatience((v) => Math.max(0, v + crisis.effect.patience));
            if (crisis.effect.mood)
              setMood((v) => Math.max(0, v + crisis.effect.mood));
            if (crisis.effect.iceAge) setIceAge(true);
            setBurstText({ text: crisis.badge, key: Date.now() });
            setMoeSpeech(`Whoa! ${crisis.title}`);
            setMoeExpr(crisis.effect.iceAge ? "annoyed" : "overthink");
            soundEngine.playSfx(crisis.effect.iceAge ? "frost" : "annoyed");
          }
        }

        if (activeLevel.sabotageInterval && nextT > 3) {
          run.sabotageElapsed += 1;
          if (run.sabotageElapsed >= activeLevel.sabotageInterval) {
            run.sabotageElapsed = 0;
            const sabList = activeLevel.sabotages;
            const sab = sabList[Math.floor(Math.random() * sabList.length)];
            const crew = operators.filter((o) => o.id !== activeOperator.id);
            const saboteur =
              crew.length > 0
                ? crew[Math.floor(Math.random() * crew.length)]
                : {
                    name: "Sami (Always Late)",
                    guestAvatar: GUEST_AVATARS[2].src,
                  };

            if (sab.effect.mood) setMood((v) => Math.max(0, v + sab.effect.mood));
            if (sab.effect.patience)
              setPatience((v) => Math.max(0, v + sab.effect.patience));
            if (sab.effect.hunger)
              setHunger((v) => Math.max(0, v + sab.effect.hunger));
            if (sab.effect.beverage)
              setBeverage((v) => Math.max(0, v + sab.effect.beverage));

            setMoeExpr(sab.moeExpr || "annoyed");
            setHalaExpr("oops");
            setBurstText({ text: "SABOTAGE!", key: Date.now() });
            setMoeSpeech(`${saboteur.name} ${sab.action}`);
            soundEngine.playSfx("annoyed");
            setGroupTicker((gt) => [
              {
                id: `${Date.now()}-${Math.random()}`,
                who: saboteur.name,
                text: sab.action,
                avatar: saboteur.guestAvatar || GUEST_AVATARS[2].src,
              },
              ...gt.slice(0, 4),
            ]);
          }
        }

        return nextT <= 0 ? 0 : nextT;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [entered, activeLevel, relationship.patienceDrainMult, operators, activeOperator.id]);

  useEffect(() => {
    if (!activeLevel || timeLeft > 0) return;

    const checks = activeLevel.checkObjectives(levelRunRef.current, mood);
    const doneCount = checks.filter((c) => c.done).length;
    const won = doneCount === checks.length;
    const stars = won ? (mood >= 88 ? 3 : mood >= 72 ? 2 : 1) : doneCount >= 2 ? 1 : 0;
    const finalScore = Math.round(levelScore + mood * 15 + stars * 300);

    soundEngine.playSfx(won ? "levelWin" : "levelFail");

    const lvlNum = activeLevel.number;
    setLastRunResult({
      levelNumber: lvlNum,
      won,
      stars: won ? Math.max(1, stars) : 0,
      score: finalScore,
      summary: won
        ? `Cleared at ${Math.round(mood)}% Mood! +1 🎟️ Favor earned!`
        : `Completed ${doneCount}/${checks.length} goals (${Math.round(mood)}% Mood). Try again!`,
    });

    updateOperatorProgress((op) => {
      const prevStars = op.levelStars?.[lvlNum] || 0;
      const earned = won ? Math.max(prevStars, Math.max(1, stars)) : prevStars;
      const next = {
        ...op,
        favors: (op.favors ?? relationship.startingFavors) + (won ? 1 : 0),
        highScore: Math.max(op.highScore || 0, finalScore),
        highestLevel: won
          ? Math.max(op.highestLevel || 0, lvlNum)
          : op.highestLevel || 0,
        levelStars: { ...(op.levelStars || {}), [lvlNum]: earned },
      };
      next.achievements = evaluateAchievements(next, {
        beatLevel: won ? lvlNum : null,
        nextMood: mood,
        unlockedCombos: next.unlockedCombos,
      });
      return next;
    });

    setActiveLevel(null);
    setMode("levels");
    if (won && lvlNum === 4) setLicenseOpen(true);
  }, [activeLevel, timeLeft, mood, levelScore, relationship.startingFavors, updateOperatorProgress, evaluateAchievements]);

  const startLevel = (levelId) => {
    const lvl = LEVELS.find((l) => l.id === levelId);
    if (!lvl) return;
    setMood(lvl.initialState.mood);
    setPatience(lvl.initialState.patience);
    setHunger(lvl.initialState.hunger);
    setBeverage(lvl.initialState.beverage);
    setIceAge(Boolean(lvl.initialState.iceAge));
    setMoeExpr(lvl.initialState.overthinking ? "overthink" : "needs-drink");
    setHalaExpr("smirk");
    setGroupTicker([]);
    setLevelScore(0);
    setLastDelta(null);
    levelRunRef.current = {
      didDrink: false,
      didFood: false,
      reached60: lvl.initialState.mood >= 60,
      reached85: lvl.initialState.mood >= 85,
      reached90: lvl.initialState.mood >= 90,
      hitMeltdown: false,
      defrosted: false,
      positiveActions: 0,
      firedCrises: new Set(),
      sabotageElapsed: 0,
    };
    setActiveLevel(lvl);
    setTimeLeft(lvl.duration);
    setOperatorSpeech(`Challenge ${lvl.number} started—let's do this!`);
    setMoeSpeech(lvl.briefing);
    setMode("play");
  };

  const handleSelectOperator = (opId) => {
    setActiveOperatorId(opId);
    setSavedActiveOperatorId(opId);
    const chosen = operators.find((o) => o.id === opId) || DEFAULT_HALOUSH;
    const rel = RELATIONSHIPS[chosen.relationship] || RELATIONSHIPS.close_friend;
    setOperatorSpeech(`Hey Moe! ${chosen.name} is on the 3D buttons now!`);
    setMoeSpeech(rel.greeting(chosen.name, chosen.isHaloush));
    setMoeExpr(chosen.relationship === "stranger" ? "overthink" : "happy");
    setHalaExpr("smile");
  };

  const handleCreateOperator = ({ name, guestAvatar, relationship: relId }) => {
    const id = `op-${Date.now().toString(36)}`;
    const rel = RELATIONSHIPS[relId] || RELATIONSHIPS.close_friend;
    const gMatch = GUEST_AVATARS.find((g) => g.src === guestAvatar);
    const newOp = {
      ...DEFAULT_HALOUSH,
      id,
      name,
      isHaloush: false,
      avatarType: "guest",
      gender: gMatch?.gender || "female",
      guestAvatar,
      relationship: relId,
      clearance: rel.badge,
      favors: rel.startingFavors,
      unlockedCombos: [],
      achievements: [],
      levelStars: {},
    };
    setOperators((prev) => [newOp, ...prev]);
    saveOperator(newOp);
    setActiveOperatorId(id);
    setSavedActiveOperatorId(id);
    setOperatorSpeech(`Hi Moe! It's ${name}!`);
    setMoeSpeech(rel.greeting(name, false));
    setMoeExpr(relId === "stranger" ? "overthink" : "happy");
  };

  const handleEnterConsole = () => {
    soundEngine.unlockAudio();
    soundEngine.playSfx("blue");
    setEntered(true);
    const greet = relationship.greeting(activeOperator.name, activeOperator.isHaloush);
    soundEngine.speakExchange({
      clipId: activeOperator.isHaloush ? "welcome" : "",
      operatorLine: activeOperator.isHaloush
        ? `Ooh, a 3D keyboard! Okay, let's see what happens!`
        : `Hey Moe! Ready to test your buttons!`,
      operatorGender,
      moeLine: greet,
      onSpeakerChange: setActiveSpeaker,
    });
  };

  const liveObjectives = activeLevel
    ? activeLevel.checkObjectives(levelRunRef.current, mood)
    : [];

  if (!entered && showPreSplash) {
    return (
      <>
        {waitingWorker && (
          <UpdateBanner
            onApplyUpdate={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
            onDismiss={() => setWaitingWorker(null)}
          />
        )}
        <PreIntroSplash onFinish={() => setShowPreSplash(false)} />
      </>
    );
  }

  if (!entered) {
    return (
      <>
        {waitingWorker && (
          <UpdateBanner
            onApplyUpdate={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
            onDismiss={() => setWaitingWorker(null)}
          />
        )}
        <SplashScreen
          activeOperator={activeOperator}
          onEnterConsole={handleEnterConsole}
          onSwitchOperator={() => setOperatorModalOpen(true)}
        />
        <OperatorModal
          open={operatorModalOpen}
          onClose={() => setOperatorModalOpen(false)}
          operators={operators}
          activeOperatorId={activeOperator.id}
          onSelectOperator={handleSelectOperator}
          onCreateOperator={handleCreateOperator}
        />
      </>
    );
  }

  const moodZone = iceAge
    ? "ice"
    : mood < 30
    ? "rage"
    : mood < 50
    ? "overthink"
    : "happy";

  return (
    <div
      data-mood-zone={moodZone}
      className={`app-shell ${screenShake ? "is-shaking" : ""}`}
    >
      {waitingWorker && (
        <UpdateBanner
          onApplyUpdate={() => waitingWorker.postMessage({ type: "SKIP_WAITING" })}
          onDismiss={() => setWaitingWorker(null)}
        />
      )}

      {toast && (
        <div key={toast.id} className="toast-popup" role="status" aria-live="polite">
          <strong>{toast.title}</strong>
          <span>{toast.sub}</span>
        </div>
      )}

      {/* Playful Rounded Game Header */}
      <header className="console-header">
        <div className="header-brand">
          <span className="brand-dot" aria-hidden="true" />
          <div>
            <div className="brand-title">Moe&apos;s Buttons</div>
            <div className="brand-sub">3D Edition • v{APP_VERSION}</div>
          </div>
        </div>

        <div className="header-controls">
          <div className="operator-pill-group">
            <button
              type="button"
              className="operator-switch-btn"
              onClick={() => setOperatorModalOpen(true)}
            >
              <img
                src={
                  activeOperator.isHaloush
                    ? "/assets/avatars/hala-smile.png"
                    : activeOperator.guestAvatar
                }
                alt=""
                className="header-mini-avatar"
              />
              <span className="header-op-name">{activeOperator.name}</span>
            </button>
            <button
              type="button"
              className="operator-add-btn"
              onClick={() => setOperatorModalOpen(true)}
              aria-label="Add friend or switch player"
            >
              +
            </button>
          </div>

          <button
            type="button"
            className="audio-toggle-btn is-vibe"
            onClick={() => {
              const next = musicVibe === "tabla" ? "funk" : "tabla";
              setMusicVibe(next);
              if (!musicOn) {
                setMusicOn(true);
                soundEngine.setMusicEnabled(true);
              }
              soundEngine.setMusicVibe(next);
            }}
            title="Switch music groove (Arabic Tabla / Upbeat Funk)"
          >
            {musicVibe === "tabla" ? "🥁 Tabla" : "🎸 Funk"}
          </button>

          <button
            type="button"
            aria-pressed={musicOn}
            className={`audio-toggle-btn ${musicOn ? "is-on" : ""}`}
            onClick={() => {
              const next = !musicOn;
              setMusicOn(next);
              soundEngine.setMusicEnabled(next);
            }}
          >
            <MusicNoteIcon size={14} /> Music
          </button>

          <button
            type="button"
            aria-pressed={voiceOn}
            className={`audio-toggle-btn ${voiceOn ? "is-on" : ""}`}
            onClick={() => {
              const next = !voiceOn;
              setVoiceOn(next);
              soundEngine.setVoiceEnabled(next);
            }}
          >
            <VoiceWaveIcon size={15} /> Voices
          </button>

          <button
            type="button"
            aria-pressed={voiceLang === "ar"}
            title="Switch voiceover language: English or Levantine Arabic"
            className={`audio-toggle-btn ${voiceLang === "ar" ? "is-lang-ar" : "is-lang-en"}`}
            onClick={() => {
              const next = voiceLang === "en" ? "ar" : "en";
              setVoiceLang(next);
              soundEngine.setVoiceLang(next);
              showToastMsg(
                next === "ar"
                  ? "Voice switched to Levantine Arabic (Hamoudeh & Haloush)!"
                  : "Voice switched to English (Moe & Haloush)!"
              );
            }}
          >
            {voiceLang === "ar" ? "🌐 عربي" : "🌐 EN"}
          </button>
        </div>
      </header>

      {/* Friendly Mode Tabs */}
      <nav className="mode-bar" aria-label="Game Sections">
        {[
          { id: "play", label: "🕹️ Play" },
          { id: "levels", label: activeLevel ? `🏆 Lvl ${activeLevel.number}` : "🏆 Challenges" },
          { id: "manual", label: "📖 Joke Guide" },
          { id: "leaderboard", label: "👑 Crew" },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`mode-tab ${mode === tab.id ? "is-active" : ""}`}
            onClick={() => setMode(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <main className="console-main">
        {showTour && mode === "play" && (
          <MicroTour
            onDismiss={() => {
              setShowTour(false);
              markMicroTourSeen();
            }}
          />
        )}

        {activeLevel && mode === "play" && (
          <LevelHud
            level={activeLevel}
            timeLeft={timeLeft}
            score={levelScore}
            objectives={liveObjectives}
            groupTicker={groupTicker}
            onQuit={() => setActiveLevel(null)}
          />
        )}

        {mode === "play" && (
          <div className="game-layout-grid">
            {/* 3D Interactive Game World (Thermometer + Moe + Haloush + 3D Keyboard) */}
            <div className="game-stage-col">
              <ThreeGameStage
                mood={mood}
                moeExpr={moeExpr}
                halaExpr={halaExpr}
                activeOperator={activeOperator}
                armedModifier={armedModifier}
                unlockedCombos={activeOperator.unlockedCombos || []}
                overlayFx={overlayFx}
                iceAge={iceAge}
                caffeineActive={caffeineActive}
                blackHoldProgress={blackHoldProgress}
                activeSpeaker={activeSpeaker}
                operatorSpeech={operatorSpeech}
                moeSpeech={moeSpeech}
                burstText={burstText}
                activeFairuzSong={activeFairuzSong}
                onCloseFairuzSong={() => {
                  soundEngine.stopFairuzSong();
                  setActiveFairuzSong(null);
                }}
                onOpenFairuzJukebox={() => {
                  setPendingFairuzFavor(null);
                  setFairuzJukeboxOpen(true);
                }}
                floatingStickers={floatingStickers}
                onTriggerKey={handleTriggerKey}
                onToggleModifier={handleToggleModifier}
                onReset={handleResetPinhole}
                onBlackDown={handleBlackDown}
                onBlackUp={handleBlackUp}
              />
            </div>

            {/* Right / Below: Thermometer Needs + Uni Favors */}
            <div className="game-side-col">
              <MoodTelemetry
                mood={mood}
                patience={patience}
                hunger={hunger}
                beverage={beverage}
                lastDelta={lastDelta}
                unlockedCount={(activeOperator.unlockedCombos || []).length}
                totalCombos={DISCOVERABLE_COMBOS.length}
                onOpenCombos={() => setCombosOpen(true)}
              />

              <FavorsPanel
                operator={activeOperator}
                favorsCount={favorsCount}
                onUseFavor={handleUseFavor}
              />
            </div>
          </div>
        )}

        {mode === "levels" && (
          <LevelsTab
            operator={activeOperator}
            lastRunResult={lastRunResult}
            onStartLevel={startLevel}
            onOpenLicense={() => setLicenseOpen(true)}
          />
        )}

        {mode === "manual" && <ManualView />}

        {mode === "leaderboard" && (
          <LeaderboardView
            operators={operators}
            activeOperator={activeOperator}
          />
        )}
      </main>

      <OperatorModal
        open={operatorModalOpen}
        onClose={() => setOperatorModalOpen(false)}
        operators={operators}
        activeOperatorId={activeOperator.id}
        onSelectOperator={handleSelectOperator}
        onCreateOperator={handleCreateOperator}
      />

      <CombosDrawer
        open={combosOpen}
        onClose={() => setCombosOpen(false)}
        unlockedCombos={activeOperator.unlockedCombos || []}
        unlockedAchievements={activeOperator.achievements || []}
        onFireCombo={(comboId) => fireAction(comboId)}
      />

      <LicenseModal
        open={licenseOpen}
        onClose={() => setLicenseOpen(false)}
        operator={activeOperator}
      />

      <FairuzJukeboxModal
        open={fairuzJukeboxOpen}
        onClose={() => {
          setFairuzJukeboxOpen(false);
          setPendingFairuzFavor(null);
        }}
        activeSongId={activeFairuzSong?.id || null}
        favorCost={pendingFairuzFavor?.cost || 0}
        onSelectSong={handleSelectFairuzSong}
      />
    </div>
  );
}
