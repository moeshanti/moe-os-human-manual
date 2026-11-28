import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { soundEngine } from "./audio/soundEngine";
import CombosDrawer from "./components/CombosDrawer";
import HardwareDeck from "./components/HardwareDeck";
import LeaderboardView from "./components/LeaderboardView";
import LevelHud from "./components/LevelHud";
import LevelsTab from "./components/LevelsTab";
import LicenseModal from "./components/LicenseModal";
import ManualView from "./components/ManualView";
import MicroTour from "./components/MicroTour";
import MoodTelemetry from "./components/MoodTelemetry";
import OperatorModal from "./components/OperatorModal";
import SplashScreen from "./components/SplashScreen";
import SpriteAvatar from "./components/SpriteAvatar";
import UpdateBanner from "./components/UpdateBanner";
import { APP_VERSION } from "./config/version";
import { ACHIEVEMENTS } from "./data/achievements";
import { DISCOVERABLE_COMBOS, resolveAction } from "./data/combos";
import { LEVELS } from "./data/levels";
import { GUEST_AVATARS, RELATIONSHIPS, getMoodTier } from "./data/relationships";
import {
  DEFAULT_HALOUSH,
  getSavedActiveOperatorId,
  hasSeenMicroTour,
  loadOperators,
  markMicroTourSeen,
  saveOperator,
  setSavedActiveOperatorId,
  subscribeLeaderboard,
} from "./firebase";

const HOLD_DURATION_MS = 1800;

export default function App() {
  const [entered, setEntered] = useState(false);
  const [showTour, setShowTour] = useState(() => !hasSeenMicroTour());
  const [mode, setMode] = useState("sandbox"); // "sandbox" | "levels" | "manual" | "leaderboard"

  // Operators & Cloud Sync
  const [operators, setOperators] = useState([DEFAULT_HALOUSH]);
  const [activeOperatorId, setActiveOperatorId] = useState(() =>
    getSavedActiveOperatorId()
  );

  // Audio toggles
  const [musicOn, setMusicOn] = useState(true);
  const [voiceOn, setVoiceOn] = useState(true);

  // Live Moe & Reaction Cam State
  const [mood, setMood] = useState(68);
  const [patience, setPatience] = useState(74);
  const [hunger, setHunger] = useState(72);
  const [beverage, setBeverage] = useState(68);
  const [lastDelta, setLastDelta] = useState(null);

  const [moeExpr, setMoeExpr] = useState("happy");
  const [halaExpr, setHalaExpr] = useState("smile");
  const [guestBadge, setGuestBadge] = useState("🙂");
  const [halaBubble, setHalaBubble] = useState(null);
  const [speech, setSpeech] = useState(
    RELATIONSHIPS.inner_circle.greeting("Haloush", true)
  );
  const [burstText, setBurstText] = useState(null);
  const [overlayFx, setOverlayFx] = useState(null);
  const [iceAge, setIceAge] = useState(false);
  const [caffeineActive, setCaffeineActive] = useState(false);
  const [screenShake, setScreenShake] = useState(false);
  const [logs, setLogs] = useState([
    `[SYS] MOE-OS v${APP_VERSION} booted // Default VIP: Haloush`,
  ]);

  // Combo & Key Mechanics
  const [armedModifier, setArmedModifier] = useState(null); // null | "shift" | "alt"
  const [blackHoldProgress, setBlackHoldProgress] = useState(0);
  const blackHoldRef = useRef({ active: false, start: 0, timer: null, firedHold: false });
  const blueTapTimesRef = useRef([]);
  const pressCountRef = useRef(0);
  const physicalModRef = useRef({ shift: false, alt: false });

  // Modals & Toasts
  const [operatorModalOpen, setOperatorModalOpen] = useState(false);
  const [combosOpen, setCombosOpen] = useState(false);
  const [licenseOpen, setLicenseOpen] = useState(false);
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

  // Service Worker Update Banner
  const [waitingWorker, setWaitingWorker] = useState(null);

  // Load initial operators & subscribe Firestore leaderboard
  useEffect(() => {
    let active = true;
    loadOperators().then((list) => {
      if (active && list.length) {
        setOperators(list);
      }
    });
    const unsub = subscribeLeaderboard((list) => {
      if (active && list.length) {
        setOperators(list);
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Register Service Worker & detect updates
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        if (reg.waiting) {
          setWaitingWorker(reg.waiting);
        }
        reg.addEventListener("updatefound", () => {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener("statechange", () => {
            if (nw.state === "installed" && navigator.serviceWorker.controller) {
              setWaitingWorker(nw);
            }
          });
        });
        reg.update().catch(() => {});
      })
      .catch(() => {});

    let refreshing = false;
    const onCtrl = () => {
      if (!refreshing) {
        refreshing = true;
        window.location.reload();
      }
    };
    navigator.serviceWorker.addEventListener("controllerchange", onCtrl);
    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", onCtrl);
  }, []);

  const activeOperator = useMemo(
    () =>
      operators.find((o) => o.id === activeOperatorId) ||
      operators.find((o) => o.id === "haloush") ||
      DEFAULT_HALOUSH,
    [operators, activeOperatorId]
  );

  const relationship = useMemo(
    () =>
      RELATIONSHIPS[activeOperator.relationship] || RELATIONSHIPS.inner_circle,
    [activeOperator]
  );

  const moodTier = useMemo(() => getMoodTier(mood), [mood]);

  // Keep dynamic situational music in sync with live mood & needs
  useEffect(() => {
    if (!entered) return;
    if (mood < 30) {
      soundEngine.setMusicMood("rage");
    } else if (hunger < 35 || beverage < 35) {
      soundEngine.setMusicMood("hungry");
    } else {
      soundEngine.setMusicMood(moodTier.music);
    }
  }, [entered, mood, hunger, beverage, moodTier]);

  const showToastMsg = useCallback((title, sub) => {
    setToast({ title, sub, id: Date.now() });
    window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const appendLog = useCallback((entry) => {
    const t = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    setLogs((prev) => [`[${t}] ${entry}`, ...prev].slice(0, 8));
  }, []);

  const updateOperatorProgress = useCallback(
    (updater) => {
      setOperators((prev) => {
        const next = prev.map((op) => {
          if (op.id !== activeOperator.id) return op;
          const updated = updater(op);
          saveOperator(updated);
          return updated;
        });
        return next;
      });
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

      // Keep valid achievement IDs only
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

  // Core action dispatcher
  const fireAction = useCallback(
    (rawActionId) => {
      let actionId = rawActionId;

      // Rapid 5x BLUE Easter egg detection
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

      // Relationship scaling
      const scaleDelta = (val) => {
        if (val > 0) {
          return Math.round(val * relationship.positiveMult);
        }
        if (val < 0) {
          return Math.round(val * relationship.negativeMult);
        }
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

      // Expression updates (with low-need override check when appropriate)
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
      setGuestBadge(result.guestBadge || "🙂");
      setHalaBubble(result.halaBubble || null);

      setSpeech(result.speech);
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

      appendLog(result.log);

      // Audio feedback
      soundEngine.playSfx(result.sfx);
      soundEngine.speak(
        result.voice,
        actionId === "alt_drink" ? "caffeine" : result.moeExpr
      );

      // Track level progress
      if (activeLevel) {
        const run = levelRunRef.current;
        if (actionId === "drink" || actionId === "alt_drink") run.didDrink = true;
        if (actionId === "food" || actionId === "shift_food" || actionId === "alt_food")
          run.didFood = true;
        if (nextMood >= 60) run.reached60 = true;
        if (nextMood >= 85) run.reached85 = true;
        if (nextMood >= 90) run.reached90 = true;
        if (nextMood < 15) run.hitMeltdown = true;
        if (wasIceAge && (actionId === "shift_gift" || actionId === "reset")) {
          run.defrosted = true;
        }
        if (nextMood - prevMood > 0) {
          run.positiveActions += 1;
          setLevelScore((s) => s + Math.max(40, (nextMood - prevMood) * 12));
        }
      }

      // Persist combo discoveries & lifetime stats
      updateOperatorProgress((op) => {
        const existingCombos = op.unlockedCombos || [];
        const isNewCombo =
          result.comboId && !existingCombos.includes(result.comboId);
        const unlockedCombos = isNewCombo
          ? [...existingCombos, result.comboId]
          : existingCombos;

        if (isNewCombo) {
          const meta = DISCOVERABLE_COMBOS.find((c) => c.id === result.comboId);
          if (meta) {
            showToastMsg(
              `🔓 Combo Discovered (${unlockedCombos.length}/${DISCOVERABLE_COMBOS.length})`,
              `${meta.keys} — ${meta.title}`
            );
          }
        }

        const nextStats = {
          ...op,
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
      mood,
      patience,
      hunger,
      beverage,
      iceAge,
      relationship,
      activeLevel,
      appendLog,
      updateOperatorProgress,
      evaluateAchievements,
      showToastMsg,
    ]
  );

  // Modifier toggle & key execution
  const handleToggleModifier = useCallback(
    (mod) => {
      soundEngine.playKeyThock("modifier");
      // Secret Easter Egg: combining SHIFT + ALT!
      if (armedModifier && armedModifier !== mod) {
        setArmedModifier(null);
        fireAction("shift_alt");
        return;
      }
      setArmedModifier((prev) => {
        const next = prev === mod ? null : mod;
        if (next) {
          setHalaExpr("smirk");
          setGuestBadge("🤔");
        }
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
        const valid = resolveAction(candidate, {
          operator: activeOperator,
          mood,
        });
        fireAction(valid ? candidate : baseKey);
        return;
      }

      if (baseKey === "black") {
        fireAction("black_tap");
      } else {
        fireAction(baseKey);
      }
    },
    [armedModifier, activeOperator, mood, fireAction]
  );

  // BLACK 1.8s press & hold handler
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
    }, 30);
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
  }, [fireAction]);

  // Physical keyboard support (Mac/Windows)
  useEffect(() => {
    if (!entered) return;
    const onKeyDown = (e) => {
      if (
        e.target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(e.target.tagName)
      ) {
        return;
      }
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

  // Passive gentle sandbox need warning + Level real-time simulation loop
  useEffect(() => {
    if (!entered) return;

    if (!activeLevel) {
      const id = window.setInterval(() => {
        setHunger((h) => Math.max(15, h - 0.35));
        setBeverage((b) => Math.max(15, b - 0.45));
      }, 2500);
      return () => window.clearInterval(id);
    }

    // Active level timer
    const timer = window.setInterval(() => {
      setTimeLeft((prev) => {
        const nextT = prev - 1;
        const run = levelRunRef.current;

        // Drain stats
        const d = activeLevel.drain;
        setHunger((h) => Math.max(0, h - d.hunger));
        setBeverage((b) => Math.max(0, b - d.beverage));
        setPatience((p) =>
          Math.max(0, p - d.patience * relationship.patienceDrainMult)
        );
        setMood((m) => {
          const nextM = Math.max(0, m - d.mood);
          if (nextM < 15) run.hitMeltdown = true;
          return nextM;
        });

        // Scripted level crises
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
            setSpeech(`ALERT: ${crisis.title}`);
            setMoeExpr(crisis.effect.iceAge ? "annoyed" : "overthink");
            soundEngine.playSfx(crisis.effect.iceAge ? "frost" : "annoyed");
            appendLog(`CRISIS // ${crisis.title}`);
          }
        }

        // Level 3 Friends Chaos Mode sabotage ticks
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
                    name: "Friend #2 (Always Late)",
                    guestAvatar: GUEST_AVATARS[2].src,
                  };

            if (sab.effect.mood)
              setMood((v) => Math.max(0, v + sab.effect.mood));
            if (sab.effect.patience)
              setPatience((v) => Math.max(0, v + sab.effect.patience));
            if (sab.effect.hunger)
              setHunger((v) => Math.max(0, v + sab.effect.hunger));
            if (sab.effect.beverage)
              setBeverage((v) => Math.max(0, v + sab.effect.beverage));

            setMoeExpr(sab.moeExpr || "annoyed");
            setHalaExpr("oops");
            setBurstText({ text: "SABOTAGE!", key: Date.now() });
            setSpeech(`${saboteur.name} ${sab.action}`);
            soundEngine.playSfx("annoyed");
            appendLog(`CHAOS // ${saboteur.name} ${sab.action}`);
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

        if (nextT <= 0) {
          return 0;
        }
        return nextT;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [entered, activeLevel, relationship.patienceDrainMult, operators, activeOperator.id, appendLog]);

  // Complete level when timeLeft hits 0
  useEffect(() => {
    if (!activeLevel || timeLeft > 0) return;

    const checks = activeLevel.checkObjectives(levelRunRef.current, mood);
    const doneCount = checks.filter((c) => c.done).length;
    const won = doneCount === checks.length;
    const stars = won ? (mood >= 88 ? 3 : mood >= 72 ? 2 : 1) : doneCount >= 2 ? 1 : 0;
    const finalScore = Math.round(levelScore + mood * 15 + stars * 300);

    if (won) {
      soundEngine.playSfx("levelWin");
    } else {
      soundEngine.playSfx("levelFail");
    }

    const lvlNum = activeLevel.number;
    setLastRunResult({
      levelNumber: lvlNum,
      won,
      stars: won ? Math.max(1, stars) : 0,
      score: finalScore,
      summary: won
        ? `Cleared with ${Math.round(mood)}% final Mood! ${
            lvlNum === 4
              ? "Official Master Operator License unlocked!"
              : "Next level ready."
          }`
        : `Completed ${doneCount}/${checks.length} objectives (Final Mood: ${Math.round(
            mood
          )}%). Try again!`,
    });

    updateOperatorProgress((op) => {
      const prevStars = op.levelStars?.[lvlNum] || 0;
      const earned = won ? Math.max(prevStars, Math.max(1, stars)) : prevStars;
      const next = {
        ...op,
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
    if (won && lvlNum === 4) {
      setLicenseOpen(true);
    }
  }, [activeLevel, timeLeft, mood, levelScore, updateOperatorProgress, evaluateAchievements]);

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
    setSpeech(`MISSION START: ${lvl.briefing}`);
    setMode("sandbox");
    appendLog(`LEVEL_${lvl.number} STARTED // ${lvl.title}`);
  };

  const handleSelectOperator = (opId) => {
    setActiveOperatorId(opId);
    setSavedActiveOperatorId(opId);
    const chosen = operators.find((o) => o.id === opId) || DEFAULT_HALOUSH;
    const rel = RELATIONSHIPS[chosen.relationship] || RELATIONSHIPS.close_friend;
    setSpeech(rel.greeting(chosen.name, chosen.isHaloush));
    setMoeExpr(chosen.relationship === "stranger" ? "overthink" : "happy");
    setHalaExpr("smile");
    setGuestBadge("👋");
    appendLog(`OPERATOR_SWITCH // ${chosen.name} (${rel.shortLabel})`);
  };

  const handleCreateOperator = ({ name, guestAvatar, relationship: relId }) => {
    const id = `op-${Date.now().toString(36)}`;
    const rel = RELATIONSHIPS[relId] || RELATIONSHIPS.close_friend;
    const newOp = {
      ...DEFAULT_HALOUSH,
      id,
      name,
      isHaloush: false,
      avatarType: "guest",
      guestAvatar,
      relationship: relId,
      clearance: rel.badge,
      unlockedCombos: [],
      achievements: [],
      levelStars: {},
    };
    setOperators((prev) => [newOp, ...prev]);
    saveOperator(newOp);
    setActiveOperatorId(id);
    setSavedActiveOperatorId(id);
    setSpeech(rel.greeting(name, false));
    setMoeExpr(relId === "stranger" ? "overthink" : "happy");
    setGuestBadge("😎");
    appendLog(`OPERATOR_REGISTERED // ${name} (${rel.shortLabel})`);
  };

  const handleEnterConsole = () => {
    soundEngine.unlockAudio();
    soundEngine.playSfx("blue");
    setEntered(true);
  };

  const liveObjectives = activeLevel
    ? activeLevel.checkObjectives(levelRunRef.current, mood)
    : [];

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

  return (
    <div className={`app-shell ${screenShake ? "is-shaking" : ""}`}>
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

      {/* Top Hardware Header */}
      <header className="console-header">
        <div className="header-brand">
          <span className="brand-dot" aria-hidden="true" />
          <div>
            <div className="brand-title">MOE-OS™</div>
            <div className="brand-sub">PAGES 14–16 • v{APP_VERSION}</div>
          </div>
        </div>

        <div className="header-controls">
          {/* Active Operator Switcher + Quick Add (+) */}
          <div className="operator-pill-group">
            <button
              type="button"
              className="operator-switch-btn"
              onClick={() => setOperatorModalOpen(true)}
              title="Switch active operator"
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
              aria-label="Add friend or switch operator"
              title="Add Friend / Switch Operator"
            >
              +
            </button>
          </div>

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
            🎵 <span>MUSIC</span>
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
            🔊 <span>VOICE</span>
          </button>
        </div>
      </header>

      {/* Mode Navigation Bar */}
      <nav className="mode-bar" aria-label="Console Modes">
        {[
          { id: "sandbox", label: "SANDBOX" },
          { id: "levels", label: activeLevel ? `LVL ${activeLevel.number} ●` : "LEVELS" },
          { id: "manual", label: "MANUAL" },
          { id: "leaderboard", label: "LEADERBOARD" },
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

      {/* Main Content */}
      <main className="console-main">
        {showTour && mode === "sandbox" && (
          <MicroTour
            onDismiss={() => {
              setShowTour(false);
              markMicroTourSeen();
            }}
          />
        )}

        {activeLevel && mode === "sandbox" && (
          <LevelHud
            level={activeLevel}
            timeLeft={timeLeft}
            score={levelScore}
            objectives={liveObjectives}
            groupTicker={groupTicker}
            onQuit={() => setActiveLevel(null)}
          />
        )}

        {mode === "sandbox" && (
          <div className="studio-console-grid">
            {/* LEFT COLUMN: Stage + Operator Reaction Cam + Mood Telemetry */}
            <div className="console-stage-col">
              <section
                className={`obsidian-stage ${
                  mood < 15 ? "is-meltdown" : iceAge ? "is-ice-age" : ""
                }`}
                aria-label="Live Moe and Operator Display"
              >
                <div className="stage-statusbar">
                  <span>
                    REL: <strong>{relationship.shortLabel.toUpperCase()}</strong>
                  </span>
                  <span>
                    {iceAge ? "❄️ ICE AGE ACTIVE" : `STATUS: ${moodTier.short}`}
                  </span>
                </div>

                <div className="dual-avatar-row">
                  {/* Moe Primary Stage */}
                  <div className="moe-center-stage">
                    {burstText && (
                      <div key={burstText.key} className="comic-burst">
                        {burstText.text}
                      </div>
                    )}
                    <SpriteAvatar
                      kind="moe"
                      expression={moeExpr}
                      ringColor={moodTier.color}
                      overlay={overlayFx}
                      iceAge={iceAge}
                      caffeineActive={caffeineActive}
                      needsFood={hunger < 35}
                      needsDrink={beverage < 35}
                      size="lg"
                      alt={`Moe looking ${moeExpr}`}
                    />
                  </div>

                  {/* Haloush / Active Operator Live Reaction Cam Pip */}
                  <div className="operator-cam-pip">
                    <div className="pip-label">OPERATOR CAM</div>
                    <SpriteAvatar
                      kind={activeOperator.isHaloush ? "hala" : "guest"}
                      expression={halaExpr}
                      guestSrc={activeOperator.guestAvatar}
                      ringColor="#FF5C00"
                      size="sm"
                      bubble={activeOperator.isHaloush ? halaBubble : null}
                      badge={!activeOperator.isHaloush ? guestBadge : null}
                      alt={`${activeOperator.name} reaction`}
                    />
                    <div className="pip-name">{activeOperator.name}</div>
                  </div>
                </div>

                {/* Live Speech Output */}
                <div className="speech-readout" aria-live="polite">
                  <p>{speech}</p>
                </div>
              </section>

              <MoodTelemetry
                mood={mood}
                patience={patience}
                hunger={hunger}
                beverage={beverage}
                lastDelta={lastDelta}
              />

              {/* Deadpan System Telemetry Log */}
              <section className="system-log-box" aria-label="Hardware Telemetry Log">
                <div className="system-log-head">SYSTEM TELEMETRY STREAM</div>
                <ul className="system-log-list">
                  {logs.slice(0, 4).map((line, i) => (
                    <li key={`${i}-${line}`}>{line}</li>
                  ))}
                </ul>
              </section>
            </div>

            {/* RIGHT COLUMN: Tactile Hardware Keypad */}
            <div className="console-deck-col">
              <HardwareDeck
                armedModifier={armedModifier}
                onToggleModifier={handleToggleModifier}
                onTriggerKey={handleTriggerKey}
                onReset={handleResetPinhole}
                unlockedCombos={activeOperator.unlockedCombos || []}
                totalCombos={DISCOVERABLE_COMBOS.length}
                onOpenCombos={() => setCombosOpen(true)}
                blackHoldProgress={blackHoldProgress}
                onBlackDown={handleBlackDown}
                onBlackUp={handleBlackUp}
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

      {/* Native Modals */}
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
    </div>
  );
}
