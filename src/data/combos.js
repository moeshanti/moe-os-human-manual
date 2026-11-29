function timeStamp() {
  return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function pick(arr, idx) {
  return arr[idx % arr.length];
}

export const DISCOVERABLE_COMBOS = [
  { id: "blue", keys: "BLUE", title: "Make Moe Laugh", category: "Main Keys", hint: "Tap the 3D Blue key.", secret: false },
  { id: "white", keys: "WHITE", title: "Play It Cool", category: "Main Keys", hint: "Tap the 3D White key.", secret: false },
  { id: "black_tap", keys: "BLACK (Tap)", title: "Dry 'Fine.' Reply", category: "Main Keys", hint: "Quickly tap the 3D Black key.", secret: false },
  { id: "black_hold", keys: "BLACK (Keep Holding)", title: "Full Steam Meltdown", category: "Main Keys", hint: "Keep holding the Black button until the red circle fills up.", secret: false },
  { id: "shift_white", keys: "SHIFT + WHITE", title: "Did I Push a Wrong Button?!", category: "Inside Joke", hint: "Tap Orange SHIFT then WHITE!", secret: false },
  { id: "shift_blue", keys: "SHIFT + BLUE", title: "Maximum Hype Mode", category: "Combo", hint: "Tap Orange SHIFT then BLUE.", secret: false },
  { id: "shift_black", keys: "SHIFT + BLACK", title: "Corporate Ice Age", category: "Combo", hint: "Tap Orange SHIFT then BLACK.", secret: false },
  { id: "alt_blue", keys: "ALT + BLUE", title: "Friendly Roast Battle", category: "Combo", hint: "Tap ALT then BLUE.", secret: false },
  { id: "alt_white", keys: "ALT + WHITE", title: "2AM Deep Thinker", category: "Combo", hint: "Tap ALT then WHITE.", secret: false },
  { id: "alt_black", keys: "ALT + BLACK", title: "Left on Read", category: "Combo", hint: "Tap ALT then BLACK.", secret: false },
  { id: "shift_food", keys: "SHIFT + FLOWERS", title: "Accept Giant Bouquet", category: "Flower Combo", hint: "Tap Orange SHIFT then FLOWERS.", secret: false },
  { id: "shift_drink", keys: "SHIFT + SONG", title: "Fairuz Morning Classic", category: "Music Combo", hint: "Tap Orange SHIFT then SONG for Fairuz!", secret: false },
  { id: "alt_drink", keys: "ALT + SONG", title: "2AM Car Karaoke Chaos", category: "Music Combo", hint: "Tap ALT then SONG.", secret: false },
  { id: "alt_love", keys: "ALT + JOKE", title: "Terrible Dad Joke Groan", category: "Joke Combo", hint: "Tap ALT then JOKE.", secret: false },
  { id: "shift_gift", keys: "SHIFT + GIFT", title: "Accept VIP Luxury Gift", category: "Gift Combo", hint: "Tap Orange SHIFT then GIFT.", secret: false },
  { id: "bribe", keys: "BRIBE (Spacebar)", title: "Shameless Bribery", category: "Bribe Key", hint: "Tap the golden Spacebar BRIBE key!", secret: false },
  { id: "shift_bribe", keys: "SHIFT + BRIBE", title: "VIP Luxury Bribe", category: "Bribe Combo", hint: "Tap Orange SHIFT then the Spacebar BRIBE!", secret: false },
  { id: "shift_alt", keys: "SHIFT + ALT", title: "Secret Cheat Code!", category: "Secret", hint: "Tap Orange SHIFT and then tap ALT!", secret: true },
  { id: "blue_5x", keys: "BLUE × 5 Fast", title: "Super Giggle Overdrive", category: "Secret", hint: "Tap BLUE five times super fast!", secret: true },
  { id: "alt_food", keys: "ALT + FLOWERS", title: "Accept Midnight Jasmine", category: "Secret", hint: "Tap ALT then FLOWERS.", secret: true },
];

export const KEY_COMBO_PREVIEW = {
  shift: {
    blue: { id: "shift_blue", label: "Max Hype!" },
    white: { id: "shift_white", label: "Overthink!" },
    black: { id: "shift_black", label: "Ice Age!" },
    food: { id: "shift_food", label: "Bouquet!" },
    drink: { id: "shift_drink", label: "Fairuz 🎶" },
    love: { id: "shift_love", label: "Uni Joke!" },
    gift: { id: "shift_gift", label: "VIP Gift" },
    bribe: { id: "shift_bribe", label: "Mega Bribe!" },
    alt: { id: "shift_alt", label: "Cheat Code" },
  },
  alt: {
    blue: { id: "alt_blue", label: "Roast You!" },
    white: { id: "alt_white", label: "2AM Brain" },
    black: { id: "alt_black", label: "Read 7:04" },
    food: { id: "alt_food", label: "Jasmine!" },
    drink: { id: "alt_drink", label: "Karaoke!" },
    love: { id: "alt_love", label: "Dad Joke!" },
    gift: { id: "gift", label: "Accept!" },
    bribe: { id: "bribe", label: "Bribe!" },
    shift: { id: "shift_alt", label: "Cheat Code" },
  },
};

export function resolveAction(actionId, ctx) {
  const { operator, pressCount = 0, mood = 68 } = ctx;
  const name = operator.name || "Friend";
  const isHaloush = Boolean(operator.isHaloush);
  const rel = operator.relationship || "close_friend";

  const roastPool = {
    inner_circle: [
      `Okay ${name}, bold outfit today—looks like you dressed with your eyes closed. Still iconic though!`,
      `${name}, how have we known each other since university and you STILL ask "Did I push a wrong button?" right after pushing Black?!`,
      `Honestly ${name}, 87 percent of my gray hairs are from your "quick 5-minute" errands that take two hours.`,
      `${name}, you have main-character energy and zero sense of direction. Classic bestie move!`,
    ],
    close_friend: [
      `${name}, you show up 22 minutes late holding food like nothing happened. Legend.`,
      `${name}, you type "on my way" while literally still looking for your keys.`,
      `I trust you with my life ${name}, just never near that Black button.`,
    ],
    colleague: [
      `${name}, that "quick two-minute call" could have been a single emoji.`,
      `Strong presentation ${name}—zero charts, 100 percent confidence.`,
      `Look at ${name}, dodging work by poking a 3D toy keyboard.`,
    ],
    stranger: [
      `Bold move hitting my Roast button when we just met, ${name}!`,
      `${name}, you press buttons first and read instructions never. Respect.`,
    ],
  };

  switch (actionId) {
    case "blue": {
      return {
        comboId: "blue",
        moodDelta: 15,
        patienceDelta: 10,
        hungerDelta: -2,
        beverageDelta: -2,
        moeExpr: "laugh",
        halaExpr: "laugh",
        operatorSpeech: isHaloush
          ? pick(["Blue button! Make Moe laugh!", "Alright, hitting the good button!"], pressCount)
          : `Hitting the Blue button!`,
        burst: pick(["HAHAHA!", "SO GOOD!", "YES!"], pressCount),
        speech: isHaloush
          ? `Ha ha! Now we're talking, Haloush! Zero wrong buttons pushed today.`
          : `Ha ha! Nice press, ${name}! That's the good button right there.`,
        sfx: "laugh",
        overlay: "sparkles",
        statKey: "laughs",
      };
    }

    case "white": {
      return {
        comboId: "white",
        moodDelta: 4,
        patienceDelta: 5,
        hungerDelta: -1,
        beverageDelta: -1,
        moeExpr: "overthink",
        halaExpr: "smile",
        operatorSpeech: `Just pressing White—keeping things nice and chill.`,
        burst: "CHILL",
        speech: isHaloush
          ? `Nice and calm, Haloush! Just keep your finger far away from Orange Shift while touching White!`
          : `All cool here, ${name}. Just blinking politely and squinting a little.`,
        sfx: "white",
        overlay: "thought",
      };
    }

    case "black_tap": {
      return {
        comboId: "black_tap",
        moodDelta: -24,
        patienceDelta: -22,
        hungerDelta: -2,
        beverageDelta: -2,
        moeExpr: "annoyed",
        halaExpr: "oops",
        operatorSpeech: isHaloush ? `Oops! My finger slipped onto Black!` : `Uh oh, I tapped Black!`,
        burst: pick(["FINE.", "OUCH!", "NOTED."], pressCount),
        speech: isHaloush
          ? `"Fine." Haloush, please do not ask me if you pushed a wrong button right now!`
          : `"Noted." Bold move tapping the Black button, ${name}.`,
        sfx: "annoyed",
        overlay: "danger",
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
        operatorSpeech: `Whoa okay—bad button, bad button! Let me fix it!`,
        burst: "STEAM!!",
        speech: isHaloush
          ? `Hey! You HELD the Black button! Do NOT ask me "Are you mad?"—play Fairuz or cash in a uni favor right now!`
          : `Whoa too far, ${name}! Do NOT ask me if I'm mad—hit FIX or share a good song!`,
        sfx: "rage",
        overlay: "rage",
        screenShake: true,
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
        operatorSpeech: `Wait... did I push a wrong button?!`,
        burst: "UH OH...",
        speech: isHaloush
          ? `No, no, I'm totally fine, Haloush! Just writing a four-page essay in my head because you pressed Orange Shift plus White!`
          : `I'm totally fine, ${name}! Definitely not overthinking every single word you said since Tuesday!`,
        sfx: "overthink",
        overlay: "thought",
        statKey: "wrongButtonCount",
      };
    }

    case "shift_blue": {
      return {
        comboId: "shift_blue",
        moodDelta: 26,
        patienceDelta: 16,
        hungerDelta: -2,
        beverageDelta: -3,
        moeExpr: "laugh",
        halaExpr: "laugh",
        operatorSpeech: `Orange Shift plus Blue! Maximum hype!`,
        burst: "LET'S GO!!",
        speech: `YES!! Maximum enthusiasm unlocked, ${name}! Get ready for legendary weekend plans and three excited voice notes!`,
        sfx: "super",
        overlay: "confetti",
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
        operatorSpeech: `Uh oh... why did he just put on sunglasses?!`,
        burst: "ICE AGE!",
        speech: `Thank you for your feedback, ${name}. Let's circle back next quarter. Warm regards.`,
        sfx: "frost",
        overlay: "frost",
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
        operatorSpeech: `Okay, hit me with your best roast!`,
        burst: "ROASTED!",
        speech: pick(pool, pressCount),
        sfx: "laugh",
        overlay: "sparkles",
        statKey: "laughs",
      };
    }

    case "alt_white": {
      return {
        comboId: "alt_white",
        moodDelta: 6,
        patienceDelta: 4,
        hungerDelta: -2,
        beverageDelta: -3,
        moeExpr: "overthink",
        halaExpr: "smirk",
        operatorSpeech: `Wait, what's the 2 AM philosopher mode?`,
        burst: "2AM BRAIN",
        speech: `Wait, look at it from the other angle, ${name}... have you ever noticed doors are just horizontal walls?`,
        sfx: "overthink",
        overlay: "thought",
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
        operatorSpeech: `Hey! Don't leave me on read!`,
        burst: "SEEN.",
        speech: `Seen at ${stamp}. Typing... and stopped typing. Think about what you did, ${name}!`,
        sfx: "annoyed",
        overlay: "danger",
        statKey: "blackPresses",
      };
    }

    case "food": {
      return {
        comboId: "food",
        moodDelta: 16,
        patienceDelta: 12,
        hungerDelta: 48,
        beverageDelta: -3,
        moeExpr: "happy",
        halaExpr: "sweet",
        operatorSpeech: `Ooh, accepting fresh flowers from you, Moe! You actually have great taste!`,
        burst: "FLOWERS FOR YOU! 🌸",
        speech: `Bringing you fresh flowers, ${name}! Seeing you smile instantly puts me in the best mood!`,
        sfx: "food",
        overlay: "flowers",
        statKey: "food",
      };
    }

    case "shift_food": {
      return {
        comboId: "shift_food",
        moodDelta: 30,
        patienceDelta: 22,
        hungerDelta: 75,
        beverageDelta: 10,
        moeExpr: "laugh",
        halaExpr: "sweet",
        operatorSpeech: `Wait—a giant bouquet just for me?! Accepting immediately!`,
        burst: "BOUQUET ACCEPTED! 💐",
        speech: `A whole garden bouquet delivered straight to you, ${name}! Zero wrong buttons today!`,
        sfx: "gift",
        overlay: "flowers",
        statKey: "food",
      };
    }

    case "alt_food": {
      return {
        comboId: "alt_food",
        moodDelta: 24,
        patienceDelta: 18,
        hungerDelta: 65,
        beverageDelta: -4,
        moeExpr: "laugh",
        halaExpr: "laugh",
        operatorSpeech: `Midnight jasmine and wildflowers from Moe?! Best surprise ever!`,
        burst: "JASMINE FOR YOU! 🌼",
        speech: `Picked out midnight jasmine just for you, ${name}! All button crimes officially forgiven!`,
        sfx: "food",
        overlay: "flowers",
        statKey: "food",
      };
    }

    case "drink": {
      return {
        comboId: "drink",
        moodDelta: 16,
        patienceDelta: 14,
        hungerDelta: 0,
        beverageDelta: 48,
        moeExpr: "happy",
        halaExpr: "sweet",
        operatorSpeech: `Sharing a fire playlist track with you!`,
        burst: "VIBE CHECK!",
        speech: `Ooh, great song pick ${name}! You always know the exact track to boost the room!`,
        sfx: "drink",
        overlay: "music",
        statKey: "beverages",
      };
    }

    case "shift_drink": {
      return {
        comboId: "shift_drink",
        moodDelta: 28,
        patienceDelta: 26,
        hungerDelta: 0,
        beverageDelta: 65,
        clearIceAge: true,
        moeExpr: "laugh",
        halaExpr: "sweet",
        operatorSpeech: `Hold everything—putting on a Fairuz morning classic!`,
        burst: "FAIRUZ 🎶",
        speech: isHaloush
          ? `Okay Haloush, Fairuz instantly melts any bad mood. Pure morning peace!`
          : `Fairuz classic?! ${name}, you just unlocked ultimate chill!`,
        sfx: "fairuz",
        overlay: "music",
        statKey: "beverages",
      };
    }

    case "alt_drink": {
      return {
        comboId: "alt_drink",
        moodDelta: 18,
        patienceDelta: 8,
        hungerDelta: -4,
        beverageDelta: 55,
        moeExpr: "laugh",
        halaExpr: "laugh",
        operatorSpeech: `Turning the speakers to 100—car karaoke time!`,
        burst: "KARAOKE!!",
        speech: `WAIT A SECOND, ${name.toUpperCase()}—nobody can hit those high notes at 2 AM, why are we screaming?!`,
        sfx: "caffeine",
        overlay: "caffeine",
        statKey: "beverages",
      };
    }

    case "love": {
      const jokes = [
        {
          op: isHaloush ? `Wait Moe, quick joke before you push Black!` : `Wait, listen to this joke!`,
          moe: isHaloush
            ? `Ha ha ha! Haloush, why do your jokes get me every single time?! You could press Black twice and I'd still crack up!`
            : `Ha ha! Okay ${name}, that joke actually got me!`,
        },
        {
          op: `Why did my calendar get promoted? Because it had too many dates — unlike our uni finals schedule!`,
          moe: `Pfft—okay ${name}, that was terrible and somehow I still laughed out loud!`,
        },
        {
          op: `Wait: I promised myself zero wrong buttons today... so I brought a terrible joke instead!`,
          moe: `Instant truce, ${name}! Good jokes unlock automatic VIP immunity!`,
        },
        {
          op: `Guess what? Even my mood meter just smiled at that pun!`,
          moe: `Stop! Mood just jumped straight past 90 percent!`,
        },
        {
          op: `Breaking news: Fairuz AND a bad pun walk into university together...`,
          moe: `Zero notes, ${name}! Comedy plus Fairuz is an unbeatable combo!`,
        },
      ];
      const chosen = pick(jokes, pressCount);
      return {
        comboId: "love",
        moodDelta: 20,
        patienceDelta: 18,
        hungerDelta: 0,
        beverageDelta: 0,
        moeExpr: "laugh",
        halaExpr: "laugh",
        operatorSpeech: chosen.op,
        burst: "HAHAHA!",
        speech: chosen.moe,
        sfx: "laugh",
        overlay: "sparkles",
        statKey: "love",
      };
    }

    case "alt_love": {
      return {
        comboId: "alt_love",
        moodDelta: 24,
        patienceDelta: 20,
        hungerDelta: 0,
        beverageDelta: 0,
        moeExpr: "laugh",
        halaExpr: "laugh",
        operatorSpeech: `Okay, brace yourself—worst dad joke of the year!`,
        burst: "DAD JOKE!",
        speech: `Ugh ${name}, why did I actually laugh at a dad joke?! That was so terrible it looped back to genius!`,
        sfx: "laugh",
        overlay: "confetti",
        statKey: "love",
      };
    }

    case "shift_love": {
      return {
        comboId: "shift_love",
        moodDelta: 30,
        patienceDelta: 45,
        hungerDelta: 5,
        beverageDelta: 5,
        moeExpr: "laugh",
        halaExpr: "wink",
        operatorSpeech: `Bringing up that legendary university inside joke!`,
        burst: "INSIDE JOKE!",
        speech: `No way ${name}—we agreed never to mention that uni story in public! Haha, mood completely restored!`,
        sfx: "super",
        overlay: "confetti",
        statKey: "love",
      };
    }

    case "gift": {
      return {
        comboId: "gift",
        moodDelta: 24,
        patienceDelta: 18,
        hungerDelta: 10,
        beverageDelta: 5,
        moeExpr: "laugh",
        halaExpr: "wink",
        operatorSpeech: `Ooh, a surprise gift from Moe?! Don't mind if I accept!`,
        burst: "GIFT ACCEPTED! 🎁",
        speech: `Surprise gift delivered straight to you, ${name}! Always happy to spoil my favorite friend!`,
        sfx: "gift",
        overlay: "gift",
        statKey: "gifts",
      };
    }

    case "shift_gift": {
      const wasBad = mood < 30;
      return {
        comboId: "shift_gift",
        moodDelta: wasBad ? Math.max(45, 82 - mood) : 30,
        patienceDelta: 45,
        hungerDelta: 15,
        beverageDelta: 15,
        forceMinMood: 82,
        clearIceAge: true,
        moeExpr: "laugh",
        halaExpr: "wink",
        operatorSpeech: `Accepting the VIP Luxury Gift from Moe—okay, you win!`,
        burst: "VIP GIFT! 🎁",
        speech: wasBad
          ? `Boom! VIP Luxury Gift delivered to ${name}—meltdown completely gone!`
          : `VIP Luxury Gift accepted by ${name}! Gold confetti and pure good vibes!`,
        sfx: "super",
        overlay: "gift",
        statKey: "gifts",
      };
    }

    case "bribe": {
      return {
        comboId: "bribe",
        moodDelta: 24,
        patienceDelta: 20,
        hungerDelta: 10,
        beverageDelta: 8,
        moeExpr: "laugh",
        halaExpr: "wink",
        operatorSpeech: `Here's a little surprise treat for you, Moe!`,
        burst: "BRIBE!! 💰",
        speech: `A surprise treat from ${name}?! Shameless bribery works every single time!`,
        sfx: "laugh",
        overlay: "gift",
        statKey: "gifts",
      };
    }

    case "shift_bribe": {
      const wasBad = mood < 30;
      return {
        comboId: "shift_bribe",
        moodDelta: wasBad ? Math.max(48, 84 - mood) : 34,
        patienceDelta: 48,
        hungerDelta: 15,
        beverageDelta: 15,
        forceMinMood: 84,
        clearIceAge: true,
        moeExpr: "laugh",
        halaExpr: "wink",
        operatorSpeech: `Deploying the VIP Luxury Bribe!`,
        burst: "MEGA BRIBE! 👑",
        speech: wasBad
          ? `Boom! ${name}'s VIP Luxury Bribe wiped out the entire meltdown! Everything is golden!`
          : `VIP Luxury Bribe accepted, ${name}! Gold confetti and pure good vibes!`,
        sfx: "super",
        overlay: "gift",
        statKey: "gifts",
      };
    }

    case "shift_alt": {
      return {
        comboId: "shift_alt",
        moodDelta: 22,
        patienceDelta: 22,
        hungerDelta: 10,
        beverageDelta: 10,
        moeExpr: "overthink",
        halaExpr: "wink",
        operatorSpeech: `Wait—what happens if I press Shift AND Alt together?!`,
        burst: "CHEAT CODE!",
        speech: `Wait a second ${name}—how did you find the secret cheat code?! Who showed you Page 404?!`,
        sfx: "super",
        overlay: "super",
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
        operatorSpeech: `Blue Blue Blue Blue Blue!!`,
        burst: "100% SUPER!",
        speech: `Five Blue presses in a row?! One hundred percent! ${name} just maxed out the happiness gauge!`,
        sfx: "super",
        overlay: "super",
        statKey: "laughs",
      };
    }

    case "reset": {
      return {
        comboId: null,
        moodDelta: Math.max(0, 65 - mood),
        patienceDelta: 35,
        hungerDelta: 15,
        beverageDelta: 15,
        forceExactMood: mood < 65 ? 65 : undefined,
        clearIceAge: true,
        moeExpr: "happy",
        halaExpr: "sweet",
        operatorSpeech: `Hitting the emergency fix button! Cute baby photo deployed!`,
        burst: "FIXED!!",
        speech: `Okay, cute baby photo and a good joke worked, ${name}. Crisis officially over!`,
        sfx: "reset",
        overlay: "sparkles",
      };
    }

    default:
      return null;
  }
}
