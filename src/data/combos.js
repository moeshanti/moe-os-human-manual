function timeStamp() {
  const now = new Date();
  return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function pick(arr, idx) {
  return arr[idx % arr.length];
}

export const DISCOVERABLE_COMBOS = [
  {
    id: "blue",
    keys: "BLUE",
    title: "Peak Charm & Banter",
    category: "Core",
    hint: "Tap the matte cobalt BLUE button.",
    secret: false,
  },
  {
    id: "white",
    keys: "WHITE",
    title: "Diplomatic Standby",
    category: "Core",
    hint: "Tap the ceramic WHITE button.",
    secret: false,
  },
  {
    id: "black_tap",
    keys: "BLACK (Tap)",
    title: "Short Dry Reply Mode",
    category: "Core",
    hint: "Quickly tap the obsidian BLACK button.",
    secret: false,
  },
  {
    id: "black_hold",
    keys: "BLACK (Hold 1.8s)",
    title: "Thermal Rage Meltdown",
    category: "Core",
    hint: "Press and hold BLACK for 1.8 seconds.",
    secret: false,
  },
  {
    id: "shift_white",
    keys: "SHIFT + WHITE",
    title: "Polite Overthinking Mode",
    category: "Signature",
    hint: "The inside joke! Arm Orange SHIFT + tap WHITE.",
    secret: false,
  },
  {
    id: "shift_blue",
    keys: "SHIFT + BLUE",
    title: "Maximum Enthusiasm",
    category: "Combo",
    hint: "Arm Orange SHIFT + tap BLUE.",
    secret: false,
  },
  {
    id: "shift_black",
    keys: "SHIFT + BLACK",
    title: "Corporate Ice Age",
    category: "Combo",
    hint: "Arm Orange SHIFT + tap BLACK.",
    secret: false,
  },
  {
    id: "alt_blue",
    keys: "ALT + BLUE",
    title: "Affectionate Roast Mode",
    category: "Combo",
    hint: "Arm ALT + tap BLUE.",
    secret: false,
  },
  {
    id: "alt_white",
    keys: "ALT + WHITE",
    title: "Late-Night Philosopher",
    category: "Combo",
    hint: "Arm ALT + tap WHITE.",
    secret: false,
  },
  {
    id: "alt_black",
    keys: "ALT + BLACK",
    title: "Dramatic Silent Treatment",
    category: "Combo",
    hint: "Arm ALT + tap BLACK.",
    secret: false,
  },
  {
    id: "shift_food",
    keys: "SHIFT + FOOD",
    title: "5-Star Royal Feast",
    category: "Care Combo",
    hint: "Arm Orange SHIFT + tap FOOD.",
    secret: false,
  },
  {
    id: "alt_drink",
    keys: "ALT + DRINK",
    title: "Accidental Regular Caffeine",
    category: "Care Combo",
    hint: "Arm ALT + tap DRINK.",
    secret: false,
  },
  {
    id: "alt_love",
    keys: "ALT + LOVE",
    title: "Poetic Devotion Storm",
    category: "Care Combo",
    hint: "Arm ALT + tap LOVE.",
    secret: false,
  },
  {
    id: "shift_gift",
    keys: "SHIFT + GIFT",
    title: "VIP Luxury Bribe",
    category: "Care Combo",
    hint: "Arm Orange SHIFT + tap GIFT to neutralize any rage.",
    secret: false,
  },
  {
    id: "shift_alt",
    keys: "SHIFT + ALT",
    title: "Root Developer Override",
    category: "Secret",
    hint: "What happens if you combine BOTH modifiers?",
    secret: true,
  },
  {
    id: "blue_5x",
    keys: "BLUE × 5 Rapid",
    title: "SUPER CHARM OVERDRIVE",
    category: "Secret",
    hint: "Smash BLUE five times in a row like a combo arcade!",
    secret: true,
  },
  {
    id: "alt_food",
    keys: "ALT + FOOD",
    title: "3AM Shawarma Diplomacy",
    category: "Secret",
    hint: "Try ALT + a late-night snack.",
    secret: true,
  },
  {
    id: "shift_love",
    keys: "SHIFT + LOVE",
    title: "VIP Emergency Hug Protocol",
    category: "Secret",
    hint: "Arm Orange SHIFT + send maximum LOVE.",
    secret: true,
  },
];

export const KEY_COMBO_PREVIEW = {
  shift: {
    blue: { id: "shift_blue", label: "Max Hype" },
    white: { id: "shift_white", label: "Overthink!" },
    black: { id: "shift_black", label: "Ice Age" },
    food: { id: "shift_food", label: "Royal Feast" },
    drink: { id: "drink", label: "Iced Latte" },
    love: { id: "shift_love", label: "Hug Shield" },
    gift: { id: "shift_gift", label: "VIP Bribe" },
    alt: { id: "shift_alt", label: "Root Hack" },
  },
  alt: {
    blue: { id: "alt_blue", label: "Roast Mode" },
    white: { id: "alt_white", label: "Philosopher" },
    black: { id: "alt_black", label: "Seen 7:04" },
    food: { id: "alt_food", label: "3AM Shawarma" },
    drink: { id: "alt_drink", label: "NOT Decaf!" },
    love: { id: "alt_love", label: "Poetic Love" },
    gift: { id: "gift", label: "Rare Box" },
    shift: { id: "shift_alt", label: "Root Hack" },
  },
};

export function resolveAction(actionId, ctx) {
  const { operator, pressCount = 0, mood = 68 } = ctx;
  const name = operator.name || "Friend";
  const isHaloush = Boolean(operator.isHaloush);
  const rel = operator.relationship || "close_friend";

  const roastPool = {
    inner_circle: [
      `Okay ${name}, bold outfit choice—looks like you dressed using shuffle mode. Still iconic though.`,
      `${name}, your ability to say "Wait, did I push a wrong button?" right after pushing BLACK is elite comedy.`,
      `Fun fact ${name}: 87% of my gray hairs are strictly from your spontaneous "quick 5-minute" detours.`,
      `${name}, you have main-character energy and zero directional awareness. Honestly, I respect it.`,
      `Breaking news ${name}: your screen time report just applied for hazard pay.`,
      `${name}, if overconfidence burned calories you'd be invisible by Tuesday.`,
    ],
    close_friend: [
      `${name}, you always show up 22 minutes late holding iced coffee like nothing happened. Iconic.`,
      `Honestly ${name}, your advice is 40% wisdom and 60% chaotic improv.`,
      `${name}, you type "on my way" while literally still in the shower. Respect the commitment.`,
      `I trust you with my secrets ${name}, just never with holding my fries.`,
      `${name}, your playlist has two masterpieces followed by a questionable 2009 remix.`,
      `${name}, even my calendar sighs when you say "let's wing it."`,
    ],
    colleague: [
      `${name}, let's circle back on that idea right after Q4 ends... in 2029.`,
      `Strong slide deck, ${name}. Zero data, immaculate vibes, 100% confidence.`,
      `${name}, that "quick sync" could have been a 4-word Slack emoji.`,
      `Per my previous eyebrow raise, ${name}, please do not add "urgent" to non-urgent snacks.`,
      `${name}, your calendar says "Focus Time" yet you are poking a human control deck.`,
      `Synergy levels critical, ${name}. Moving this roast to a follow-up deck.`,
    ],
    stranger: [
      `Bold move poking a stranger's Roast button, ${name}. I admire the reckless curiosity.`,
      `${name}, you give "reads the terms of service at 0.2 seconds" energy.`,
      `Look at ${name}, wandering into a classified manual like you own the hardware.`,
      `${name}, I'm giving you polite small-talk credit, though you clearly skipped Page 1.`,
      `Not bad, ${name}. Only mildly suspicious.`,
      `${name}, you press buttons first and read warnings never. Classic.`,
    ],
  };

  switch (actionId) {
    case "blue": {
      const lines = isHaloush
        ? [
            `Now we're talking, Haloush! Zero wrong buttons pushed today—pure good vibes.`,
            `Peak charm unlocked for Haloush. See? That's why you're VIP Inner Circle.`,
            `Haha! Haloush hits BLUE and immediately boosts the room's Wi-Fi and morale.`,
          ]
        : [
            `Ayy ${name}! That's the Blue button magic right there. Vibes are immaculate.`,
            `Solid press, ${name}. Humor module online, sarcasm calibrated to friendly.`,
            `${name} knows Page 14! Effortless charm and zero diplomatic incidents.`,
          ];
      return {
        comboId: "blue",
        moodDelta: 14,
        patienceDelta: 8,
        hungerDelta: -2,
        beverageDelta: -2,
        moeExpr: "laugh",
        halaExpr: "laugh",
        guestBadge: "😂",
        burst: pick(["HAHAHA!", "VIBES++", "CHARM!"], pressCount),
        speech: pick(lines, pressCount),
        sfx: "laugh",
        voice: "Ha ha ha! Now we're talking!",
        overlay: "sparkles",
        log: `BLUE_ENGAGED // Charm +14 // Operator: ${name}`,
        statKey: "laughs",
      };
    }

    case "white": {
      const lines = isHaloush
        ? [
            `Diplomatic Standby, Haloush. Everything is chill... unless you accidentally touch Orange SHIFT next.`,
            `Smooth neutral press, Haloush. No alarms, no paragraphs, just pure peace.`,
          ]
        : [
            `Diplomatic Standby active, ${name}. Polite nodding engaged.`,
            `Clean WHITE press, ${name}. Neutral, composed, mildly squinting at the horizon.`,
          ];
      return {
        comboId: "white",
        moodDelta: 3,
        patienceDelta: 4,
        hungerDelta: -1,
        beverageDelta: -1,
        moeExpr: "overthink",
        halaExpr: "smile",
        guestBadge: "🙂",
        burst: "STANDBY",
        speech: pick(lines, pressCount),
        sfx: "white",
        voice: "Diplomatic standby.",
        overlay: "thought",
        log: `WHITE_STANDBY // Neutral calibration // Operator: ${name}`,
      };
    }

    case "black_tap": {
      const lines = isHaloush
        ? [
            `"Fine." ...Haloush, please do NOT ask "Did I push a wrong button?" right now.`,
            `"Noted." Haloush, your finger slipped onto the obsidian danger key, didn't it?`,
            `"Whatever." Look at your own Reaction Cam, Haloush—classic oops face!`,
          ]
        : [
            `"Fine." — ${name}, you just tapped the BLACK button. Bold.`,
            `"Noted." — Dry reply mode deployed for ${name}.`,
            `"Sure." — Patience dropping rapidly, ${name}.`,
          ];
      return {
        comboId: "black_tap",
        moodDelta: -24,
        patienceDelta: -22,
        hungerDelta: -2,
        beverageDelta: -2,
        moeExpr: "annoyed",
        halaExpr: "oops",
        guestBadge: "😅",
        halaBubble: "Oops?!",
        burst: pick(["NOTED.", "OUCH!", "FINE."], pressCount),
        speech: pick(lines, pressCount),
        sfx: "annoyed",
        voice: pick(["Ouch! Watch the buttons!", "Hey! Careful!"], pressCount),
        overlay: "danger",
        log: `BLACK_TAP_FAULT // Dry reply issued // Operator: ${name}`,
        statKey: "blackPresses",
      };
    }

    case "black_hold": {
      return {
        comboId: "black_hold",
        moodDelta: -48,
        patienceDelta: -45,
        hungerDelta: -4,
        beverageDelta: -5,
        moeExpr: "rage",
        halaExpr: "oops",
        guestBadge: "😱",
        halaBubble: "OOPS!!",
        burst: "CRITICAL!!",
        speech: isHaloush
          ? `THERMAL MELTDOWN!! Haloush, you HELD Black for 1.8 seconds! Do NOT ask me "Are you mad?" — deploy GIFT or RESET immediately!`
          : `FULL RAGE MELTDOWN!! ${name}, do NOT ask me "Are you mad?" right now! Hit Emergency RESET or bribe with ORANGE SHIFT + GIFT!`,
        sfx: "rage",
        voice: "Whoa! Too far!",
        overlay: "rage",
        screenShake: true,
        log: `THERMAL_MELTDOWN // 1.8s BLACK HOLD // Emergency recommended`,
        statKey: "meltdowns",
      };
    }

    case "shift_white": {
      return {
        comboId: "shift_white",
        moodDelta: -10,
        patienceDelta: -12,
        hungerDelta: -1,
        beverageDelta: -3,
        moeExpr: "overthink",
        halaExpr: "oops",
        guestBadge: "😬",
        halaBubble: "Wrong button?!",
        burst: "AUDIT!!",
        speech: isHaloush
          ? `I'm totally fine, Haloush. Just drafting a 4-paragraph diplomatic audit to make sure nobody pressed Orange SHIFT + White... again.`
          : `I'm totally fine, ${name}. Just drafting a 4-paragraph diplomatic audit to make sure nobody pressed a wrong button.`,
        sfx: "overthink",
        voice: "Wait a second... I'm totally fine.",
        overlay: "thought",
        log: `SHIFT+WHITE // Diplomatic Audit 4-paragraph draft started`,
        statKey: "wrongButtonCount",
      };
    }

    case "shift_blue": {
      return {
        comboId: "shift_blue",
        moodDelta: 25,
        patienceDelta: 15,
        hungerDelta: -2,
        beverageDelta: -3,
        moeExpr: "laugh",
        halaExpr: "laugh",
        guestBadge: "🤩",
        burst: "HYPE!!",
        speech: isHaloush
          ? `MAXIMUM ENTHUSIASM!! Haloush just unlocked legendary plans + 3 incoming voice notes (all under 90 seconds, probably).`
          : `MAXIMUM ENTHUSIASM, ${name}! Legendary weekend plans initiated + 3 excited voice notes incoming!`,
        sfx: "super",
        voice: "Ha ha ha! Legendary mode!",
        overlay: "confetti",
        log: `SHIFT+BLUE // Max Enthusiasm // 3 voice notes queued`,
        statKey: "laughs",
      };
    }

    case "shift_black": {
      return {
        comboId: "shift_black",
        moodDelta: -28,
        patienceDelta: -25,
        hungerDelta: -2,
        beverageDelta: -2,
        moeExpr: "annoyed",
        halaExpr: "oops",
        guestBadge: "🥶",
        halaBubble: "So cold...",
        burst: "ICE AGE",
        speech: `Thank you for your feedback, ${name}. Let us circle back in Q4 regarding your action items. Warm regards.`,
        sfx: "frost",
        voice: "Thank you for your feedback. Let us circle back in Q4.",
        overlay: "frost",
        clearStateHint: "Use SHIFT + GIFT to defrost!",
        log: `SHIFT+BLACK // Corporate Ice Age initiated // Q4 deferral`,
        statKey: "blackPresses",
      };
    }

    case "alt_blue": {
      const pool = roastPool[rel] || roastPool.close_friend;
      return {
        comboId: "alt_blue",
        moodDelta: 16,
        patienceDelta: 10,
        hungerDelta: -1,
        beverageDelta: -2,
        moeExpr: "laugh",
        halaExpr: "laugh",
        guestBadge: "🔥",
        burst: "ROASTED!",
        speech: pick(pool, pressCount),
        sfx: "laugh",
        voice: "Ha ha! Don't say I didn't warn you!",
        overlay: "sparkles",
        log: `ALT+BLUE // Affectionate Roast delivered [${rel}]`,
        statKey: "laughs",
      };
    }

    case "alt_white": {
      return {
        comboId: "alt_white",
        moodDelta: 5,
        patienceDelta: 2,
        hungerDelta: -2,
        beverageDelta: -3,
        moeExpr: "overthink",
        halaExpr: "smirk",
        guestBadge: "🧠",
        burst: "45M TED TALK",
        speech: `Wait—look at it from the other angle, ${name}... [Mock 45:00 Keynote Timer Started: "Why Doors Are Just Horizontal Walls"]`,
        sfx: "overthink",
        voice: "Wait. Look at it from the other angle.",
        overlay: "keynote",
        log: `ALT+WHITE // Late-Night Philosopher // 45:00 Keynote armed`,
      };
    }

    case "alt_black": {
      const stamp = timeStamp();
      return {
        comboId: "alt_black",
        moodDelta: -22,
        patienceDelta: -18,
        hungerDelta: -1,
        beverageDelta: -1,
        moeExpr: "annoyed",
        halaExpr: "oops",
        guestBadge: "👀",
        halaBubble: "Typing...?!",
        burst: "SEEN.",
        speech: `Seen at ${stamp}. Typing... [stopped typing]. ${name}, please reconsider your life choices.`,
        sfx: "annoyed",
        voice: "Noted.",
        overlay: "danger",
        log: `ALT+BLACK // Seen at ${stamp} // Typing indicator canceled`,
        statKey: "blackPresses",
      };
    }

    case "food": {
      return {
        comboId: "food",
        moodDelta: 14,
        patienceDelta: 10,
        hungerDelta: 42,
        beverageDelta: -4,
        moeExpr: "happy",
        halaExpr: "sweet",
        guestBadge: "😋",
        burst: "MMM, YES!",
        speech: `Crisis averted, ${name}! Turns out 80% of my personality bugs are actually just low blood sugar.`,
        sfx: "food",
        voice: "Ooh, finally! Much better!",
        overlay: "sparkles",
        log: `CARE_FOOD // Hunger +42 // Hangry threat reduced`,
        statKey: "food",
      };
    }

    case "shift_food": {
      return {
        comboId: "shift_food",
        moodDelta: 28,
        patienceDelta: 22,
        hungerDelta: 65,
        beverageDelta: 10,
        moeExpr: "laugh",
        halaExpr: "sweet",
        guestBadge: "🍽️",
        burst: "ROYAL FEAST!",
        speech: `5-STAR ROYAL FEAST! ${name}, you just solved global diplomacy and restored every bar on the console!`,
        sfx: "gift",
        voice: "Ooh, five star feast! Now we're talking!",
        overlay: "confetti",
        log: `SHIFT+FOOD // 5-Star Royal Feast // Massive recovery`,
        statKey: "food",
      };
    }

    case "alt_food": {
      return {
        comboId: "alt_food",
        moodDelta: 22,
        patienceDelta: 18,
        hungerDelta: 55,
        beverageDelta: -5,
        moeExpr: "laugh",
        halaExpr: "laugh",
        guestBadge: "🌯",
        burst: "3AM SHAWARMA!",
        speech: `3AM Shawarma & Garlic Fries Diplomacy, ${name}! All grudges officially forgiven under snack law.`,
        sfx: "food",
        voice: "Three AM shawarma! All is forgiven!",
        overlay: "confetti",
        log: `ALT+FOOD // Secret 3AM Shawarma protocol activated`,
        statKey: "food",
      };
    }

    case "drink": {
      return {
        comboId: "drink",
        moodDelta: 14,
        patienceDelta: 12,
        hungerDelta: 0,
        beverageDelta: 45,
        moeExpr: "happy",
        halaExpr: "sweet",
        guestBadge: "☕",
        burst: "SIPPP!",
        speech: `Smooth decaf espresso / cold brew delivered by ${name}. Hydration levels stabilized!`,
        sfx: "drink",
        voice: "Ahh, much better!",
        overlay: "sparkles",
        log: `CARE_DRINK // Beverage +45 // Caffeine equilibrium restored`,
        statKey: "beverages",
      };
    }

    case "alt_drink": {
      return {
        comboId: "alt_drink",
        moodDelta: 12,
        patienceDelta: -6,
        hungerDelta: -4,
        beverageDelta: 60,
        moeExpr: "overthink",
        halaExpr: "laugh",
        guestBadge: "⚡",
        burst: "NOT DECAF?!",
        speech: `WAIT—WAS THAT NOT DECAF, ${name.toUpperCase()}?! I can hear Wi-Fi signals and color in 8K right now!`,
        sfx: "caffeine",
        voice: "Wait! Was that not decaf?!",
        overlay: "caffeine",
        log: `ALT+DRINK // CAFFEINE OVERLOAD // Vibration 240Hz`,
        statKey: "beverages",
      };
    }

    case "love": {
      return {
        comboId: "love",
        moodDelta: 18,
        patienceDelta: 16,
        hungerDelta: 0,
        beverageDelta: 0,
        moeExpr: "laugh",
        halaExpr: "sweet",
        guestBadge: "💖",
        burst: "AWWW!",
        speech: isHaloush
          ? `Aww, Haloush! Instant heart-shield active. Honestly you could press Black twice and I'd still smile after this.`
          : `Aww, smooth move ${name}! Appreciation received—Patience & Mood surging.`,
        sfx: "love",
        voice: "Aww, smooth move!",
        overlay: "hearts",
        log: `CARE_LOVE // Hearts deployed // Operator: ${name}`,
        statKey: "love",
      };
    }

    case "alt_love": {
      return {
        comboId: "alt_love",
        moodDelta: 26,
        patienceDelta: 25,
        hungerDelta: 0,
        beverageDelta: 0,
        moeExpr: "laugh",
        halaExpr: "sweet",
        guestBadge: "💘",
        burst: "POETIC!",
        speech: `"Shall I compare ${name} to a summer's day? Thou art more charming and far less likely to press BLACK."`,
        sfx: "love",
        voice: "Aww, pure poetry!",
        overlay: "hearts",
        log: `ALT+LOVE // Over-the-top Poetic Devotion // Heart storm`,
        statKey: "love",
      };
    }

    case "shift_love": {
      return {
        comboId: "shift_love",
        moodDelta: 32,
        patienceDelta: 40,
        hungerDelta: 5,
        beverageDelta: 5,
        moeExpr: "laugh",
        halaExpr: "sweet",
        guestBadge: "🫂",
        burst: "HUG SHIELD!",
        speech: `VIP EMERGENCY HUG PROTOCOL! ${name}, Patience completely restored and all diplomatic audits permanently shredded!`,
        sfx: "love",
        voice: "Emergency hug protocol activated!",
        overlay: "hearts",
        log: `SHIFT+LOVE // VIP Hug Shield // Full Patience reset`,
        statKey: "love",
      };
    }

    case "gift": {
      return {
        comboId: "gift",
        moodDelta: 22,
        patienceDelta: 18,
        hungerDelta: 5,
        beverageDelta: 5,
        moeExpr: "laugh",
        halaExpr: "wink",
        guestBadge: "🎁",
        burst: "BRIBE ACCEPTED!",
        speech: `A wrapped surprise box from ${name}?! My favorite love language: shameless bribery!`,
        sfx: "gift",
        voice: "Ooh, a surprise gift! Smooth move!",
        overlay: "gift",
        log: `CARE_GIFT // Bribe accepted // Confetti burst`,
        statKey: "gifts",
      };
    }

    case "shift_gift": {
      const wasBad = mood < 30;
      return {
        comboId: "shift_gift",
        moodDelta: wasBad ? Math.max(45, 78 - mood) : 30,
        patienceDelta: 45,
        hungerDelta: 15,
        beverageDelta: 15,
        forceMinMood: 78,
        clearIceAge: true,
        moeExpr: "laugh",
        halaExpr: "wink",
        guestBadge: "👑",
        burst: "VIP BRIBE!!",
        speech: wasBad
          ? `RAGE & ICE AGE INSTANTLY NEUTRALIZED! ${name}'s VIP Luxury Bribe worked like a diplomatic cheat code!`
          : `VIP LUXURY BRIBE! Gold confetti deployed for ${name}. You now own 14% of my emotional stock.`,
        sfx: "super",
        voice: "VIP Luxury Bribe accepted! All is forgiven!",
        overlay: "gift",
        log: `SHIFT+GIFT // VIP Luxury Bribe // Rage & Ice Age cleared`,
        statKey: "gifts",
      };
    }

    case "shift_alt": {
      return {
        comboId: "shift_alt",
        moodDelta: 20,
        patienceDelta: 20,
        hungerDelta: 10,
        beverageDelta: 10,
        moeExpr: "overthink",
        halaExpr: "wink",
        guestBadge: "🕶️",
        burst: "ROOT ACCESS!",
        speech: `WAIT A SECOND, ${name.toUpperCase()}—how did you unlock Developer Mode?! Who leaked Page 404?!`,
        sfx: "super",
        voice: "Developer mode unlocked! Who leaked page four oh four?",
        overlay: "super",
        log: `SHIFT+ALT // ROOT_OVERRIDE // Page 404 telemetry exposed`,
      };
    }

    case "blue_5x": {
      return {
        comboId: "blue_5x",
        moodDelta: 100,
        patienceDelta: 50,
        hungerDelta: 15,
        beverageDelta: 15,
        forceMinMood: 100,
        clearIceAge: true,
        moeExpr: "laugh",
        halaExpr: "wink",
        guestBadge: "🌟",
        burst: "SUPER MODE!!",
        speech: `5× RAPID BLUE COMBO!! SUPER CHARM OVERDRIVE UNLOCKED! ${name}, you have officially broken the charisma ceiling!`,
        sfx: "super",
        voice: "Super charm overdrive! One hundred percent!",
        overlay: "super",
        log: `EASTER_EGG // 5x BLUE OVERDRIVE // Mood pinned to 100%`,
        statKey: "laughs",
      };
    }

    case "reset": {
      return {
        comboId: null,
        moodDelta: Math.max(0, 62 - mood),
        patienceDelta: 35,
        hungerDelta: 15,
        beverageDelta: 15,
        forceExactMood: mood < 60 ? 62 : undefined,
        clearIceAge: true,
        moeExpr: "happy",
        halaExpr: "sweet",
        guestBadge: "🩺",
        burst: "REBOOTED!",
        speech: `Emergency cute baby photo & good joke deployed. System stabilized for ${name}.`,
        sfx: "reset",
        voice: "System stabilized.",
        overlay: "sparkles",
        log: `PINHOLE_RESET // Emergency cute photo deployed // Crisis cleared`,
      };
    }

    default:
      return null;
  }
}
