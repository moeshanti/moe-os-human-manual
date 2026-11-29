import { initializeApp, getApps } from "firebase/app";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  onSnapshot,
  query,
  orderBy,
  limit,
  serverTimestamp,
} from "firebase/firestore";

/**
 * Firebase configuration.
 * Paste your Firebase project credentials into `.env` (see `.env.example`)
 * or directly replace the fallback strings below before running `firebase deploy`.
 */
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "",
};

const STORAGE_OPERATORS_KEY = "moeos_operators_v2";
const STORAGE_ACTIVE_KEY = "moeos_active_operator_v2";
const STORAGE_TOUR_KEY = "moeos_tour_seen_v2";

export const DEFAULT_HALOUSH = {
  id: "haloush",
  name: "Haloush",
  isHaloush: true,
  avatarType: "hala",
  gender: "female",
  guestAvatar: "/assets/avatars/hala-smile.png",
  relationship: "inner_circle",
  clearance: "FRIENDS SINCE UNI 🎓",
  favors: 5,
  unlockedCombos: [],
  achievements: [],
  highestLevel: 0,
  levelStars: {},
  highScore: 0,
  laughs: 0,
  meltdowns: 0,
  beverages: 0,
  food: 0,
  love: 0,
  gifts: 0,
  blackPresses: 0,
  wrongButtonCount: 0,
  totalPresses: 0,
};

const SEED_CREW = [
  {
    id: "crew-batrouz",
    name: "Batrouz",
    gender: "female",
    isHaloush: false,
    avatarType: "guest",
    guestAvatar: "/assets/avatars/guest-f-brunette.png",
    relationship: "close_friend",
    clearance: "CREW CHALLENGER",
    unlockedCombos: ["blue", "black_tap", "shift_white", "drink"],
    achievements: ["wrong_button_certified"],
    highestLevel: 2,
    levelStars: { 1: 2, 2: 2 },
    highScore: 1640,
    laughs: 11,
    meltdowns: 2,
    beverages: 7,
    food: 4,
    love: 3,
    gifts: 2,
    blackPresses: 6,
    wrongButtonCount: 3,
    totalPresses: 38,
  },
  {
    id: "crew-kato",
    name: "Kato",
    gender: "female",
    isHaloush: false,
    avatarType: "guest",
    guestAvatar: "/assets/avatars/guest-f-blonde.png",
    relationship: "inner_circle",
    clearance: "CREW CHALLENGER",
    unlockedCombos: ["blue", "food", "shift_food", "gift", "shift_gift"],
    achievements: ["peak_charm"],
    highestLevel: 2,
    levelStars: { 1: 3, 2: 2 },
    highScore: 1920,
    laughs: 14,
    meltdowns: 1,
    beverages: 4,
    food: 9,
    love: 5,
    gifts: 5,
    blackPresses: 3,
    wrongButtonCount: 1,
    totalPresses: 44,
  },
];

let db = null;
const hasValidConfig = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    !firebaseConfig.apiKey.includes("YOUR_")
);

if (hasValidConfig) {
  try {
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    db = getFirestore(app);
  } catch (err) {
    console.warn("MOE-OS Firebase init fell back to localStorage:", err);
    db = null;
  }
}

export function isCloudEnabled() {
  return Boolean(db);
}

export function readLocalOperators() {
  try {
    const raw = localStorage.getItem(STORAGE_OPERATORS_KEY);
    if (!raw) {
      const initial = [DEFAULT_HALOUSH, ...SEED_CREW];
      localStorage.setItem(STORAGE_OPERATORS_KEY, JSON.stringify(initial));
      return initial;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      const initial = [DEFAULT_HALOUSH, ...SEED_CREW];
      localStorage.setItem(STORAGE_OPERATORS_KEY, JSON.stringify(initial));
      return initial;
    }
    // Always ensure Haloush exists as default VIP operator
    if (!parsed.some((o) => o.id === "haloush")) {
      parsed.unshift(DEFAULT_HALOUSH);
    }
    // Upgrade legacy placeholder crew (Sami/Nour) -> Batrouz & Kato
    let migrated = parsed.filter(
      (o) => o.id !== "crew-sami" && o.id !== "crew-nour"
    );
    let changed = migrated.length !== parsed.length;
    for (const seed of SEED_CREW) {
      if (!migrated.some((o) => o.id === seed.id)) {
        migrated.push(seed);
        changed = true;
      }
    }
    if (changed) {
      localStorage.setItem(STORAGE_OPERATORS_KEY, JSON.stringify(migrated));
    }
    return migrated;
  } catch {
    return [DEFAULT_HALOUSH, ...SEED_CREW];
  }
}

export function writeLocalOperators(list) {
  try {
    localStorage.setItem(STORAGE_OPERATORS_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedActiveOperatorId() {
  try {
    return localStorage.getItem(STORAGE_ACTIVE_KEY) || "haloush";
  } catch {
    return "haloush";
  }
}

export function setSavedActiveOperatorId(id) {
  try {
    localStorage.setItem(STORAGE_ACTIVE_KEY, id);
  } catch {
    // Ignore
  }
}

export function hasSeenMicroTour() {
  try {
    return localStorage.getItem(STORAGE_TOUR_KEY) === "1";
  } catch {
    return false;
  }
}

export function markMicroTourSeen() {
  try {
    localStorage.setItem(STORAGE_TOUR_KEY, "1");
  } catch {
    // Ignore
  }
}

export async function loadOperators() {
  const local = readLocalOperators();
  if (!db) return local;

  try {
    const snap = await getDocs(
      query(collection(db, "operators"), orderBy("highScore", "desc"), limit(50))
    );
    const cloudList = [];
    snap.forEach((d) => cloudList.push({ id: d.id, ...d.data() }));
    const mergedMap = new Map();
    for (const op of local) mergedMap.set(op.id, op);
    for (const op of cloudList) {
      const existing = mergedMap.get(op.id);
      if (!existing || (op.totalPresses || 0) >= (existing.totalPresses || 0)) {
        mergedMap.set(op.id, { ...DEFAULT_HALOUSH, ...op, isHaloush: op.id === "haloush" });
      }
    }
    if (!mergedMap.has("haloush")) {
      mergedMap.set("haloush", DEFAULT_HALOUSH);
    }
    const merged = Array.from(mergedMap.values());
    writeLocalOperators(merged);
    return merged;
  } catch (err) {
    console.warn("MOE-OS loadOperators cloud fallback:", err);
    return local;
  }
}

export async function saveOperator(operator) {
  const current = readLocalOperators();
  const idx = current.findIndex((o) => o.id === operator.id);
  const updated =
    idx >= 0
      ? current.map((o) => (o.id === operator.id ? operator : o))
      : [operator, ...current];
  writeLocalOperators(updated);

  if (!db) return;
  try {
    const { gender: _g, favors: _f, ...cloudOperator } = operator;
    await setDoc(
      doc(db, "operators", operator.id),
      {
        ...cloudOperator,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await setDoc(
      doc(db, "leaderboard", operator.id),
      {
        id: operator.id,
        name: operator.name,
        avatarType: operator.avatarType,
        guestAvatar: operator.guestAvatar,
        relationship: operator.relationship,
        highScore: operator.highScore || 0,
        highestLevel: operator.highestLevel || 0,
        unlockedCount: (operator.unlockedCombos || []).length,
        laughs: operator.laughs || 0,
        blackPresses: operator.blackPresses || 0,
        beverages: operator.beverages || 0,
        gifts: operator.gifts || 0,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn("MOE-OS saveOperator cloud sync deferred:", err);
  }
}

export function subscribeLeaderboard(callback) {
  if (!db) {
    callback(readLocalOperators());
    return () => {};
  }
  try {
    const q = query(
      collection(db, "operators"),
      orderBy("highScore", "desc"),
      limit(30)
    );
    return onSnapshot(
      q,
      (snap) => {
        const list = [];
        snap.forEach((d) => list.push({ id: d.id, ...d.data() }));
        if (list.length > 0) {
          const mergedMap = new Map();
          for (const op of readLocalOperators()) mergedMap.set(op.id, op);
          for (const op of list) {
            if (op.id === "crew-sami" || op.id === "crew-nour") continue;
            const existing = mergedMap.get(op.id);
            if (!existing || (op.totalPresses || 0) >= (existing.totalPresses || 0)) {
              mergedMap.set(op.id, { ...DEFAULT_HALOUSH, ...op, isHaloush: op.id === "haloush" });
            }
          }
          callback(Array.from(mergedMap.values()));
        }
      },
      () => callback(readLocalOperators())
    );
  } catch {
    callback(readLocalOperators());
    return () => {};
  }
}
