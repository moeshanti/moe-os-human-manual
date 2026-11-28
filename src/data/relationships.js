export const RELATIONSHIPS = {
  inner_circle: {
    id: "inner_circle",
    label: "Inner Circle / Best Friend",
    shortLabel: "Inner Circle",
    badge: "VIP TIER",
    description:
      "Playful roasts, chaotic humor, high affection, and dangerously fast forgiveness.",
    positiveMult: 1.15,
    negativeMult: 0.85,
    careMult: 1.15,
    iceAgePenalty: 0,
    patienceDrainMult: 0.85,
    greeting: (name, isHaloush) =>
      isHaloush
        ? `VIP Operator Haloush detected. All 3 buttons + the infamous Orange SHIFT are unlocked. Please refrain from pressing SHIFT + White unless you want a 4-paragraph diplomatic audit.`
        : `Inner Circle clearance verified for ${name}. Expect unfiltered banter and rapid-fire roasts.`,
  },
  close_friend: {
    id: "close_friend",
    label: "Close Friend",
    shortLabel: "Close Friend",
    badge: "TRUSTED",
    description:
      "Witty banter, balanced patience, and elite food/beverage bribery efficiency.",
    positiveMult: 1.0,
    negativeMult: 1.0,
    careMult: 1.22,
    iceAgePenalty: 0,
    patienceDrainMult: 1.0,
    greeting: (name) =>
      `Welcome, ${name}. Standard friend diplomacy active—pro tip: coffee and snacks fix 92% of known hardware bugs.`,
  },
  colleague: {
    id: "colleague",
    label: "Colleague / Work Mode",
    shortLabel: "Work Mode",
    badge: "Q4 PROTOCOL",
    description:
      "Deadpan executive-speak, faster Corporate Ice Age triggers, and corporate buzzword roasts.",
    positiveMult: 0.92,
    negativeMult: 1.12,
    careMult: 1.0,
    iceAgePenalty: -10,
    patienceDrainMult: 1.15,
    greeting: (name) =>
      `Good day, ${name}. Per my last email, let us align our synergies and avoid pushing BLACK before 11:00 AM.`,
  },
  stranger: {
    id: "stranger",
    label: "Brave Stranger",
    shortLabel: "Stranger",
    badge: "PROBATION",
    description:
      "Strict clearance protocol, skeptical side-eye default, harder to unlock Perfect Mood.",
    positiveMult: 0.78,
    negativeMult: 1.15,
    careMult: 0.95,
    iceAgePenalty: -5,
    patienceDrainMult: 1.22,
    greeting: (name) =>
      `Unrecognized operator "${name}". Diplomatic side-eye engaged. Bribes via FOOD, DRINK, or GIFT strongly advised.`,
  },
};

export const GUEST_AVATARS = [
  {
    id: "guest-f-blonde",
    label: "Female • Blonde",
    src: "/assets/avatars/guest-f-blonde.png",
  },
  {
    id: "guest-f-brunette",
    label: "Female • Brunette",
    src: "/assets/avatars/guest-f-brunette.png",
  },
  {
    id: "guest-m-blonde",
    label: "Male • Blonde",
    src: "/assets/avatars/guest-m-blonde.png",
  },
  {
    id: "guest-m-brunette",
    label: "Male • Brunette",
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
    label: "VERY BAD — THERMAL MELTDOWN",
    short: "MELTDOWN",
    color: "#DC2626",
    bg: "rgba(220, 38, 38, 0.16)",
    emoji: "💀",
    music: "rage",
  },
  {
    min: 15,
    max: 29,
    id: "pissed",
    label: "PISSED OFF — DANGER ZONE",
    short: "PISSED OFF",
    color: "#EA580C",
    bg: "rgba(234, 88, 12, 0.16)",
    emoji: "😠",
    music: "rage",
  },
  {
    min: 30,
    max: 44,
    id: "overthinking",
    label: "OVERTHINKING — AUDIT ACTIVE",
    short: "OVERTHINKING",
    color: "#D97706",
    bg: "rgba(217, 119, 6, 0.16)",
    emoji: "🤨",
    music: "overthink",
  },
  {
    min: 45,
    max: 59,
    id: "standby",
    label: "DIPLOMATIC STANDBY",
    short: "STANDBY",
    color: "#64748B",
    bg: "rgba(100, 116, 139, 0.16)",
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
    bg: "rgba(37, 99, 235, 0.16)",
    emoji: "🙂",
    music: "happy",
  },
  {
    min: 75,
    max: 89,
    id: "great",
    label: "GREAT MOOD",
    short: "GREAT MOOD",
    color: "#0D9488",
    bg: "rgba(13, 148, 136, 0.16)",
    emoji: "😄",
    music: "happy",
  },
  {
    min: 90,
    max: 100,
    id: "perfect",
    label: "PERFECT MOOD — PEAK CHARM",
    short: "PERFECT MOOD",
    color: "#16A34A",
    bg: "rgba(22, 163, 74, 0.16)",
    emoji: "✨",
    music: "love",
  },
];

export function getMoodTier(mood) {
  const m = Math.max(0, Math.min(100, Math.round(mood)));
  return MOOD_TIERS.find((t) => m >= t.min && m <= t.max) || MOOD_TIERS[3];
}
