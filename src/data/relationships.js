export const RELATIONSHIPS = {
  inner_circle: {
    id: "inner_circle",
    label: "Friends Since Uni / Bestie",
    shortLabel: "Uni Bestie 🎓",
    badge: "FRIENDS SINCE UNI",
    startingFavors: 5,
    description:
      "Playful roasts, university inside jokes, huge affection, and fast forgiveness!",
    positiveMult: 1.15,
    negativeMult: 0.85,
    careMult: 1.15,
    iceAgePenalty: 0,
    patienceDrainMult: 0.85,
    greeting: (name, isHaloush) =>
      isHaloush
        ? `Hey Haloush! Welcome to your official Moe controller—just try not to hit Orange Shift plus White unless you want me overthinking all night!`
        : `Hey ${name}! Bestie mode is on—tap the 3D buttons below or cash in your Uni Favors!`,
  },
  close_friend: {
    id: "close_friend",
    label: "Close Friend",
    shortLabel: "Close Friend",
    badge: "GOOD VIBES",
    startingFavors: 3,
    description:
      "Witty banter, balanced patience, and elite flowers & music bribery!",
    positiveMult: 1.0,
    negativeMult: 1.0,
    careMult: 1.22,
    iceAgePenalty: 0,
    patienceDrainMult: 1.0,
    greeting: (name) =>
      `Hey ${name}! Tap any 3D key on the keyboard below—flowers, Fairuz, and jokes fix 92% of my bugs!`,
  },
  colleague: {
    id: "colleague",
    label: "Work Buddy",
    shortLabel: "Work Mode",
    badge: "MEETING SURVIVOR",
    startingFavors: 2,
    description:
      "Funny office sarcasm, dramatic Q4 Ice Ages, and meeting-cancellation favors!",
    positiveMult: 0.92,
    negativeMult: 1.12,
    careMult: 1.0,
    iceAgePenalty: -10,
    patienceDrainMult: 1.15,
    greeting: (name) =>
      `Morning ${name}! Please don't press Black before my morning playlist hits 50 percent.`,
  },
  stranger: {
    id: "stranger",
    label: "Brave Stranger",
    shortLabel: "New Face",
    badge: "ROOKIE GUEST",
    startingFavors: 1,
    description:
      "Skeptical side-eye at first—bribe Moe with flowers, music, or gifts to win him over!",
    positiveMult: 0.8,
    negativeMult: 1.15,
    careMult: 0.95,
    iceAgePenalty: -5,
    patienceDrainMult: 1.2,
    greeting: (name) =>
      `Whoa, ${name} just wandered up to the 3D keyboard! Bribes with flowers or gifts strongly encouraged.`,
  },
};

export const GUEST_AVATARS = [
  {
    id: "guest-f-blonde",
    label: "Girl • Blonde",
    gender: "female",
    src: "/assets/avatars/guest-f-blonde.png",
  },
  {
    id: "guest-f-brunette",
    label: "Girl • Brunette",
    gender: "female",
    src: "/assets/avatars/guest-f-brunette.png",
  },
  {
    id: "guest-m-blonde",
    label: "Guy • Blonde",
    gender: "male",
    src: "/assets/avatars/guest-m-blonde.png",
  },
  {
    id: "guest-m-brunette",
    label: "Guy • Brunette",
    gender: "male",
    src: "/assets/avatars/guest-m-brunette.png",
  },
];

export const MOE_AVATARS = {
  happy: "/assets/avatars/moe-happy.png",
  laugh: "/assets/avatars/moe-laugh.png",
  overthink: "/assets/avatars/moe-overthink.png",
  "needs-drink": "/assets/avatars/moe-needs-drink.png",
  annoyed: "/assets/avatars/moe-annoyed.png",
  rage: "/assets/avatars/moe-rage.png",
};

export const HALA_AVATARS = {
  smile: "/assets/avatars/hala-smile.png",
  laugh: "/assets/avatars/hala-laugh.png",
  smirk: "/assets/avatars/hala-smirk.png",
  oops: "/assets/avatars/hala-oops.png",
  sweet: "/assets/avatars/hala-sweet.png",
  wink: "/assets/avatars/hala-wink.png",
};

export const MOOD_TIERS = [
  {
    min: 0,
    max: 14,
    id: "meltdown",
    label: "VERY BAD — STEAM MELTDOWN!",
    short: "MELTDOWN",
    color: "#FF2E43",
    bg: "rgba(255, 46, 67, 0.14)",
    emoji: "🤬",
    music: "rage",
  },
  {
    min: 15,
    max: 29,
    id: "pissed",
    label: "GRUMPY — DANGER ZONE",
    short: "GRUMPY",
    color: "#FF6B2B",
    bg: "rgba(255, 107, 43, 0.14)",
    emoji: "😠",
    music: "rage",
  },
  {
    min: 30,
    max: 44,
    id: "overthinking",
    label: "OVERTHINKING EVERYTHING",
    short: "OVERTHINKING",
    color: "#F59E0B",
    bg: "rgba(245, 158, 11, 0.15)",
    emoji: "🤨",
    music: "overthink",
  },
  {
    min: 45,
    max: 59,
    id: "standby",
    label: "PLAYING IT COOL",
    short: "CHILL",
    color: "#64748B",
    bg: "rgba(100, 116, 139, 0.14)",
    emoji: "😐",
    music: "standby",
  },
  {
    min: 60,
    max: 74,
    id: "good",
    label: "GOOD VIBES",
    short: "GOOD VIBES",
    color: "#2563EB",
    bg: "rgba(37, 99, 235, 0.14)",
    emoji: "🙂",
    music: "happy",
  },
  {
    min: 75,
    max: 89,
    id: "great",
    label: "HYPE & HAPPY!",
    short: "HAPPY!",
    color: "#0D9488",
    bg: "rgba(13, 148, 136, 0.14)",
    emoji: "😄",
    music: "happy",
  },
  {
    min: 90,
    max: 100,
    id: "perfect",
    label: "PERFECT MOOD — PURE JOY!",
    short: "PERFECT!",
    color: "#16A34A",
    bg: "rgba(22, 163, 74, 0.15)",
    emoji: "✨",
    music: "love",
  },
];

export function getMoodTier(mood) {
  const m = Math.max(0, Math.min(100, Math.round(mood)));
  return MOOD_TIERS.find((t) => m >= t.min && m <= t.max) || MOOD_TIERS[3];
}
