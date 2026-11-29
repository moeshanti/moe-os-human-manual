export const MANUAL_ROWS = [
  {
    id: "blue",
    buttons: [{ id: "blue", emoji: "😄", label: "BLUE" }],
    nickname: "Good Vibes Button",
    whatHappens: "Instant big grin, warm energy, and effortless laughs.",
    tip: "Haloush gets extra charm points here. Zero wrong moves!",
  },
  {
    id: "white",
    buttons: [{ id: "white", emoji: "😎", label: "WHITE" }],
    nickname: "Chill Mode Button",
    whatHappens: "Calm nods and relaxed answers. Unless...",
    tip: "Do NOT touch Orange SHIFT before tapping WHITE — unless you want a 4-page overthinking essay!",
  },
  {
    id: "black",
    buttons: [{ id: "black", emoji: "🔥", label: "BLACK" }],
    nickname: "No-Filter Button",
    whatHappens:
      'Quick tap gives "Fine." Keep holding BLACK until the red circle fills up for full steam!',
    tip: 'Never ask "Did I push a wrong button?" right after pressing Black. Just hit FIX or play Fairuz!',
  },
  {
    id: "shift",
    buttons: [{ id: "shift", emoji: "⚡", label: "SHIFT" }],
    nickname: "Chaos Booster",
    whatHappens: "Glows orange, then upgrades your very next button press into a combo!",
    tip: "Try SHIFT + SONG to open the Fairuz 5-song Jukebox, or SHIFT + WHITE for the inside joke!",
  },
  {
    id: "alt",
    buttons: [{ id: "alt", emoji: "🔑", label: "ALT" }],
    nickname: "Late-Night Mode",
    whatHappens: "Unlocks cheeky roasts, 2 AM shower thoughts, and midnight jasmine bouquets.",
    tip: "Rumors say tapping SHIFT + ALT unlocks a hidden secret.",
  },
  {
    id: "care",
    buttons: [
      { id: "flowers", emoji: "🌸", label: "FLOWERS" },
      { id: "song", emoji: "🎵", label: "SONG" },
      { id: "joke", emoji: "😂", label: "JOKE" },
      { id: "gift", emoji: "🎁", label: "GIFT" },
      { id: "bribe", emoji: "💰", label: "BRIBE" },
    ],
    nickname: "Friendship Rescue & Spacebar",
    whatHappens: "FLOWERS & GIFT are Haloush accepting from Moe; SONG plays Fairuz; JOKE cracks him up; and the Spacebar BRIBE lets Haloush bribe Moe out of trouble!",
    tip: "Push Black by mistake? Smash the golden 💰 BRIBE Spacebar (or ⚡ SHIFT + 💰 BRIBE) for instant comedic forgiveness!",
  },
];

export const TROUBLESHOOTING = [
  {
    symptom: 'Moe suddenly says "I am fine." and raises an eyebrow',
    buttons: [
      { id: "shift", emoji: "⚡", label: "SHIFT" },
      { id: "white", emoji: "😎", label: "WHITE" },
    ],
    cause: "Somebody definitely pressed Orange SHIFT + WHITE by mistake!",
    fixButtons: [
      { id: "joke", emoji: "😂", label: "JOKE" },
      { id: "fix", emoji: "🚨", label: "FIX" },
    ],
    fixText: "Drop a cheesy joke, hit 🚨 FIX, or open the Fairuz Jukebox in Favors.",
  },
  {
    symptom: "Steam coming out of Moe's ears!",
    buttons: [{ id: "black", emoji: "🔥", label: "BLACK" }],
    cause: "Someone kept holding BLACK until the red ring filled up — or forgot flowers!",
    fixButtons: [
      { id: "flowers", emoji: "🌸", label: "FLOWERS" },
      { id: "song", emoji: "🎵", label: "SONG" },
    ],
    fixText: "Accept FLOWERS from Moe and play a Fairuz song to melt the steam away.",
  },
  {
    symptom: "Grumpy vibe at full volume",
    buttons: [{ id: "flowers", emoji: "🌸", label: "FLOWERS" }],
    cause: "Fresh flowers from Moe and Fairuz clear out 80% of bad moods in seconds.",
    fixButtons: [
      { id: "shift", emoji: "⚡", label: "SHIFT" },
      { id: "flowers", emoji: "🌸", label: "FLOWERS" },
    ],
    fixText: "Accept a Giant Bouquet or ALT + FLOWERS (Midnight Jasmine from Moe).",
  },
];

export const REDACTED_PAGES = [
  { page: "Page 42", title: "How Long Moe Actually Thinks About a Single Text", locked: true },
  { page: "Page 108", title: "Why Saying 'Fine' Never Actually Means Fine", locked: true },
  { page: "Page 219", title: "Emergency Midnight Jasmine & Flowers Protocol", locked: true },
  {
    page: "Page 404",
    title: "Secret Cheat Code — How to Unlock Cosmic Peace",
    locked: false,
    clueButtons: [
      { id: "shift", emoji: "⚡", label: "SHIFT" },
      { id: "alt", emoji: "🔑", label: "ALT" },
    ],
    clue: "Tap Orange SHIFT and 🔑 ALT together on the 3D keyboard!",
  },
];
