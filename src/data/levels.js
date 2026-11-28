export const LEVELS = [
  {
    id: 1,
    number: 1,
    title: "Rookie Operator (1-on-1)",
    subtitle: "Guided Warm-Up",
    duration: 45,
    difficulty: "EASY",
    briefing:
      "Uh oh—someone hit Orange SHIFT + WHITE and Moe's coffee cup is almost empty! Serve a DRINK, boost his spirits with BLUE or LOVE, and reach 90% Perfect Mood before the timer runs out.",
    initialState: {
      mood: 38,
      patience: 55,
      hunger: 65,
      beverage: 24,
      iceAge: false,
      overthinking: true,
    },
    drain: { mood: 0.25, patience: 0.4, hunger: 0.45, beverage: 0.7 },
    crises: [],
    checkObjectives: (run) => [
      {
        id: "drink",
        label: "Serve Moe a Beverage (DRINK)",
        done: run.didDrink,
      },
      {
        id: "calm",
        label: "Exit Overthinking (Mood >= 60%)",
        done: run.reached60,
      },
      {
        id: "perfect",
        label: "Hit 90%+ Perfect Mood",
        done: run.reached90,
      },
    ],
  },
  {
    id: 2,
    number: 2,
    title: "Hangry & Under-Caffeinated",
    subtitle: "Real-Time Needs Crisis",
    duration: 50,
    difficulty: "MEDIUM",
    briefing:
      "Lunch was skipped and the group chat is testing his patience. Keep Hunger & Beverage above critical levels, survive all 50s without hitting VERY BAD (<15%), and finish at 65%+ Mood.",
    initialState: {
      mood: 58,
      patience: 60,
      hunger: 32,
      beverage: 30,
      iceAge: false,
      overthinking: false,
    },
    drain: { mood: 0.75, patience: 1.05, hunger: 1.35, beverage: 1.45 },
    crises: [
      {
        atRemaining: 38,
        title: "Moe skipped lunch!",
        effect: { hunger: -18, mood: -12 },
        badge: "🍔 HUNGER DROP",
      },
      {
        atRemaining: 24,
        title: "Dry 'k.' text detected!",
        effect: { patience: -18, mood: -12 },
        badge: "💬 DRY TEXT",
      },
      {
        atRemaining: 12,
        title: "Coffee cup is bone dry!",
        effect: { beverage: -20, mood: -10 },
        badge: "☕ EMPTY MUG",
      },
    ],
    checkObjectives: (run, currentMood) => [
      {
        id: "no_rage",
        label: "Zero Meltdowns (Never <15% Mood)",
        done: !run.hitMeltdown,
      },
      {
        id: "feed_drink",
        label: "Feed & Hydrate (1+ FOOD & 1+ DRINK)",
        done: run.didFood && run.didDrink,
      },
      {
        id: "finish_good",
        label: "Finish >= 65% Mood",
        done: currentMood >= 65,
      },
    ],
  },
  {
    id: 3,
    number: 3,
    title: "Friends Chaos Mode (2–3 People)",
    subtitle: "Live Sabotage Defense",
    duration: 60,
    difficulty: "HARD",
    briefing:
      "Your crew joined the console! Watch the live Group Chat Ticker—friends will randomly tap BLACK, steal fries, and ask 'Did I push a wrong button?'. Counter their chaos and finish at 70%+ Mood!",
    initialState: {
      mood: 64,
      patience: 65,
      hunger: 55,
      beverage: 55,
      iceAge: false,
      overthinking: false,
    },
    drain: { mood: 0.65, patience: 0.9, hunger: 0.95, beverage: 1.0 },
    sabotageInterval: 8,
    sabotages: [
      {
        action: "tapped BLACK while laughing!",
        effect: { mood: -18, patience: -15 },
        moeExpr: "annoyed",
      },
      {
        action: `asked "Did I push a wrong button?"`,
        effect: { mood: -14, patience: -14 },
        moeExpr: "overthink",
      },
      {
        action: "drank the last iced coffee!",
        effect: { beverage: -25, mood: -10 },
        moeExpr: "needs-drink",
      },
      {
        action: "ate Moe's emergency fries!",
        effect: { hunger: -26, mood: -12 },
        moeExpr: "needs-drink",
      },
      {
        action: "sent 7 voice notes at 2x speed!",
        effect: { patience: -20, mood: -10 },
        moeExpr: "overthink",
      },
    ],
    checkObjectives: (run, currentMood) => [
      {
        id: "survive",
        label: "Survive All 60s Without Meltdown",
        done: !run.hitMeltdown,
      },
      {
        id: "counters",
        label: "Fire 4+ Recovery Actions / Combos",
        done: run.positiveActions >= 4,
      },
      {
        id: "finish_70",
        label: "Finish >= 70% Mood",
        done: currentMood >= 70,
      },
    ],
  },
  {
    id: 4,
    number: 4,
    title: "Boss Mode: Corporate Ice Age",
    subtitle: "Master License Gauntlet",
    duration: 60,
    difficulty: "BOSS",
    briefing:
      "Q4 Audits, double-crises, and Corporate Ice Age strikes! Use SHIFT + GIFT to defrost Ice Age, keep needs alive, hit 85%+ peak mood at least once, and survive at 75%+ to earn your Official Master Operator License!",
    initialState: {
      mood: 46,
      patience: 48,
      hunger: 40,
      beverage: 38,
      iceAge: true,
      overthinking: false,
    },
    drain: { mood: 1.0, patience: 1.25, hunger: 1.2, beverage: 1.3 },
    crises: [
      {
        atRemaining: 46,
        title: "Q4 Synergy Audit! Corporate Ice Age triggered!",
        effect: { mood: -18, patience: -18, iceAge: true },
        badge: "🧊 ICE AGE",
      },
      {
        atRemaining: 30,
        title: "Mystery Double-Shot + Missed Lunch!",
        effect: { hunger: -22, beverage: -22, mood: -12 },
        badge: "⚡ DOUBLE CRISIS",
      },
      {
        atRemaining: 16,
        title: "Final Boss: Someone held BLACK!",
        effect: { mood: -22, patience: -20 },
        badge: "🔥 BOSS STRIKE",
      },
    ],
    checkObjectives: (run, currentMood) => [
      {
        id: "defrost",
        label: "Defrost Ice Age (SHIFT + GIFT or RESET)",
        done: run.defrosted,
      },
      {
        id: "peak_85",
        label: "Hit 85%+ Mood During Run",
        done: run.reached85,
      },
      {
        id: "finish_75",
        label: "Finish >= 75% Mood (No Meltdown)",
        done: !run.hitMeltdown && currentMood >= 75,
      },
    ],
  },
];
