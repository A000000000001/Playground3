const SOVEREIGN_COMBO_COOLDOWN = 15;
const MAX_REALM14_INCREMENTS = 1_000_000_000;
const MAX_QI_REQUIREMENT = Number.MAX_SAFE_INTEGER;
const OFFLINE_CAP_SECONDS = 24 * 60 * 60;
const OFFLINE_READY_SECONDS = 60;
const OFFLINE_AUTO_SHOW_SECONDS = 10 * 60;
const OFFLINE_TICK_MS = 20000;
const fmt = (n) => {
  if (!Number.isFinite(n)) return "0";
  if (n < 1000) return Math.floor(n).toLocaleString("en-US");
  const u = ["K", "M", "B", "T", "Qa"];
  let i = -1;
  do {
    n /= 1000;
    i++;
  } while (n >= 1000 && i < u.length - 1);
  return n.toFixed(n < 10 ? 1 : 0) + u[i];
};
const realms = [
  "Initiate",
  "Adept",
  "Master",
  "Grandmaster",
  "Ascendant",
  "Harmonized",
  "Verdant",
  "Mythic",
  "Sovereign",
  "Celestial",
  "Empyrean",
  "Immortal",
  "Transcendent",
];
const realmDesc = [
  "The first spark awakens.",
  "Breath and body move as one.",
  "The inner current flows freely.",
  "A master of mortal forms.",
  "The spirit rises beyond limits.",
  "Qi and intent become a single blade.",
  "Life blooms in the meridians.",
  "A legend walks among mortals.",
  "The heavens answer your call.",
  "A star-born will takes shape.",
  "Your spirit eclipses the world.",
  "Death itself yields before you.",
  "The final path begins anew.",
];
const artsData = [
  [
    "Crescent Gale Slash",
    "Light",
    180,
    2,
    4.2,
    "A swift moon-cut that leaves a trail of wind.",
    "Twin Lotus Strike",
  ],
  [
    "Twin Lotus Strike",
    "Light",
    130,
    3,
    5.5,
    "Two hands bloom in a seamless rhythm.",
    "Crescent Gale Slash",
  ],
  [
    "Iron Tiger Palm",
    "Light",
    320,
    1,
    7,
    "A crushing palm backed by iron intent.",
    "Solar Fist",
  ],
  [
    "Viper Fang Thrust",
    "Shadow",
    270,
    2,
    6,
    "A precise thrust finds the smallest opening.",
    "Crimson Eclipse Cleave",
  ],
  [
    "Frostveil Edge",
    "Frost",
    210,
    2,
    5.4,
    "A cold arc stills the air around its target.",
    "Eightfold Palm",
  ],
  [
    "Crimson Eclipse Cleave",
    "Shadow",
    480,
    1,
    9,
    "A heavy shadow cleaves through the veil.",
    "Viper Fang Thrust",
  ],
  [
    "Solar Fist",
    "Light",
    350,
    2,
    7.2,
    "A sun-bright strike breaks the dark.",
    "Iron Tiger Palm",
  ],
  [
    "Eightfold Palm",
    "Frost",
    120,
    8,
    11,
    "Eight flowing impacts gather into one.",
    "Starlight Piercer",
  ],
  [
    "Starlight Piercer",
    "Frost",
    600,
    1,
    8.5,
    "A needle of starlight pierces the unseen.",
    "Eightfold Palm",
  ],
  [
    "Abyssal Sovereign Slash",
    "Shadow",
    1200,
    1,
    14,
    "The abyss opens beneath a sovereign cut.",
    "Crimson Eclipse Cleave",
  ],
];
const methodsData = [
  [
    "Still Water Breath",
    "Balanced",
    "+5% Spirit Qi, +2% HP",
    0,
    "Quiet breath gathers qi from stillness.",
  ],
  [
    "Gale Meridian Stance",
    "Light",
    "+8% ATK, +4% Attack Speed",
    1,
    "Open the meridians and ride the gale.",
  ],
  [
    "Iron Mountain Form",
    "Earth",
    "+12% HP, +5% ATK",
    2,
    "Root your stance like a mountain.",
  ],
  [
    "Crimson Vein Surge",
    "Shadow",
    "+15% ATK, +8% Crit",
    3,
    "A fierce current burns through every strike.",
  ],
  [
    "Sunfire Pulse",
    "Frost",
    "+20% Spirit Qi, +10% ATK",
    4,
    "A radiant pulse awakens the inner sun.",
  ],
];
const dailyDate = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const state = {
  tab: "Training",
  subtab: "ARTS",
  gearSub: "EQUIPMENT",
  selectedRarity: "All",
  trainingSub: "SILVER",
  questTab: "DAILY",
  qi: 0,
  silver: 140,
  gold: 0,
  zone: 1,
  highestClearedZone: 0,
  highestClearedStage: 0,
  stage: 1,
  realm: 0,
  tier: 0,
  realm14Increments: 0,
  training: [0, 0, 0, 0, 0],
  goldTraining: [0, 0, 0, 0, 0],
  kills: 0,
  enemyHp: 100,
  enemyMax: 100,
  enemyName: "Ashen Wolf",
  enemySerial: 0,
  heroHp: 100,
  charge: 0,
  petSkillCooldown: 0,
  auto: true,
  battleActive: true,
  cycle: 0,
  resonanceZones: 0,
  karma: 0,
  offlineLevels: 0,
  offlineLastClaim: Date.now(),
  offlineSilver: 0,
  offlineQi: 0,
  offlineLastSeen: 0,
  offlinePendingSeconds: 0,
  offlineTotalSeconds: 0,
  offlineClaims: 0,
  comboMode: "auto",
  tempering: {},
  perks: [0, 0, 0, 0, 0, 0],
  artShards: 8,
  refineShards: 5,
  unlockedArts: [0, 1],
  equippedArts: [0, 1],
  mastery: Array(10).fill(0),
  artPerks: Array(10).fill(-1),
  artCooldowns: Array(10).fill(0),
  lastArt: -1,
  lastArtAt: 0,
  comboHits: 0,
  sovereignComboCooldown: 0,
  unlockedMethods: [0],
  method: 0,
  methodMastery: Array(5).fill(0),
  gear: { Weapon: null, Head: null, Body: null, Cape: null, Aura: null, Ring: null },
  gearOwned: {
    Common: 0,
    Fine: 0,
    Rare: 0,
    Exalted: 0,
    Epic: 0,
    Mythic: 0,
    Divine: 0,
    Celestial: 0,
  },
  ownedGear: [],
  dungeonTier: [1, 1, 1, 1],
  trial: null,
  trialFloor: 1,
  achievements: { summons: 0, zones: 0, foes: 0, tower: 0, claimed: [] },
  daily: {
    date: dailyDate(),
    progress: [0, 0, 0],
    claimed: [false, false, false],
    dungeonRuns: [0, 0, 0, 0],
    guidedStep: 0,
    guidedProgress: 0,
    guidedClaimed: [],
  },
  equipmentTickets: 3,
  petTickets: 3,
  summonLevel: 1,
  summonExp: 0,
  summonTickets: 3,
  activePet: null,
  ownedPets: [],
  meridians: Array(8).fill(0),
  meridianSparks: Array(8).fill(0),
  battleSpeed: 1,
  qiShield: 0,
  qiShieldMax: 0,
  qiShieldBroken: false,
  qiShieldStun: 0,
  qiShieldRegenTime: 0,
};
const guidedQuests = [
  { type: "foes", name: "Foe Hunter", goal: 10, scale: 5, description: (goal) => `Defeat ${goal} enemies` },
  { type: "bosses", name: "Boss Breaker", goal: 1, scale: 1, description: (goal) => `Defeat ${goal} boss` },
  { type: "zones", name: "Zone Clearer", goal: 2, scale: 1, description: (goal) => `Clear ${goal} zones` },
  { type: "pets", name: "Spirit Collector", goal: 10, scale: 5, description: (goal) => `Summon ${goal} pets` },
  { type: "equipment", name: "Relic Seeker", goal: 10, scale: 5, description: (goal) => `Summon ${goal} pieces of equipment` },
  { type: "might", name: "Might Ascendant", goal: 100, description: (goal) => `Reach Might level ${goal}` },
  { type: "training", name: "Dedicated Training", goal: 20, scale: 5, description: (goal) => `Buy ${goal} training upgrades` },
  { type: "arts", name: "Martial Practice", goal: 10, scale: 5, description: (goal) => `Cast ${goal} martial arts` },
  { type: "refine", name: "Relic Smith", goal: 3, scale: 1, description: (goal) => `Refine equipment ${goal} times` },
];
function guidedQuestForStep(step) {
  const index = step % guidedQuests.length;
  const cycle = Math.floor(step / guidedQuests.length);
  const template = guidedQuests[index];
  const goal =
    template.type === "might"
      ? template.goal * (cycle + 1)
      : template.goal + (template.scale || 0) * cycle;
  return {
    type: template.type,
    name: `${template.name} · ${cycle + 1}`,
    description: template.description(goal),
    goal,
    index: step,
    cycle,
  };
}
function guidedQuestReward(step) {
  const index = step % guidedQuests.length;
  const cycle = Math.floor(step / guidedQuests.length);
  return {
    silver: 80 + index * 45,
    gold: Math.floor((500 + index * 100 + cycle * 250) / 10),
    qi: 50 + index * 35,
    artShards: 1,
  };
}
const dailyTasks = [
  ["Slay the Horde", 20, "foes defeated"],
  ["Practice the Forms", 10, "Arts cast"],
  ["Celestial Challenge", 1, "Spire floors cleared"],
];
const achievements = [
  ["Master Summoner", "summons", 1000, 2500, "Complete 1,000 summons"],
  ["Zone Conqueror", "zones", 10, 500, "Clear Zone 10"],
  ["Thousand Foes", "foes", 1000, 1000, "Defeat 1,000 enemies"],
  ["Spire Legend", "tower", 50, 2500, "Clear Spire Floor 50"],
];
try {
  const savedAchievements = JSON.parse(
    localStorage.getItem("blade-samsara-achievements") || "null",
  );
  if (savedAchievements) {
    state.achievements = {
      ...state.achievements,
      ...savedAchievements,
      claimed: Array.isArray(savedAchievements.claimed)
        ? savedAchievements.claimed.filter((id) => typeof id === "string")
        : [],
    };
  }
} catch (e) {}
try {
  const savedDaily = JSON.parse(
    localStorage.getItem("blade-samsara-daily") || "null",
  );
  if (savedDaily) {
    const step = Math.max(
      0,
      Math.floor(Number(savedDaily.guidedStep) || 0),
    );
    const currentQuest = guidedQuestForStep(step);
    state.daily.guidedStep = step;
    state.daily.guidedProgress = Math.max(
      0,
      Math.min(currentQuest.goal, Number(savedDaily.guidedProgress) || 0),
    );
    state.daily.guidedClaimed = Array.isArray(savedDaily.guidedClaimed)
      ? savedDaily.guidedClaimed
      : [];
  }
  if (
    savedDaily &&
    savedDaily.date === dailyDate() &&
    Array.isArray(savedDaily.progress) &&
    Array.isArray(savedDaily.claimed)
  ) {
    state.daily = {
      ...state.daily,
      date: savedDaily.date,
      progress: dailyTasks.map((task, i) =>
        Math.max(0, Math.min(task[1], Number(savedDaily.progress[i]) || 0)),
      ),
      claimed: dailyTasks.map((_, i) => Boolean(savedDaily.claimed[i])),
      dungeonRuns: Array.from({ length: 4 }, (_, i) => Math.max(0, Math.min(3, Math.floor(Number(savedDaily.dungeonRuns?.[i]) || 0)))),
    };
  }
} catch (e) {}
try {
  const savedPets = JSON.parse(localStorage.getItem("blade-samsara-pets") || "null");
  if (savedPets) {
    state.ownedPets = Array.isArray(savedPets.ownedPets) ? savedPets.ownedPets : [];
    state.activePet = savedPets.activePet === null ? null : Number(savedPets.activePet);
  }
  normalizeOwnedPets();
} catch (e) {}
try {
  const savedOffline = JSON.parse(localStorage.getItem("blade-samsara-offline") || "null");
  if (savedOffline) {
    const lastSeen = Number(savedOffline.offlineLastSeen);
    if (Number.isFinite(lastSeen) && lastSeen > 0) state.offlineLastSeen = lastSeen;
    const pendingSeconds = Number(savedOffline.offlinePendingSeconds);
    if (Number.isFinite(pendingSeconds))
      state.offlinePendingSeconds = Math.max(0, Math.min(OFFLINE_CAP_SECONDS, Math.floor(pendingSeconds)));
    const totalSeconds = Number(savedOffline.offlineTotalSeconds);
    if (Number.isFinite(totalSeconds)) state.offlineTotalSeconds = Math.max(0, Math.floor(totalSeconds));
    const claims = Number(savedOffline.offlineClaims);
    if (Number.isFinite(claims)) state.offlineClaims = Math.max(0, Math.floor(claims));
    state.offlineLevels = Math.max(0, Math.min(12, Number(savedOffline.offlineLevels) || 0));
    state.offlineLastClaim = Math.max(0, Number(savedOffline.offlineLastClaim) || Date.now());
  }
} catch (e) {}
try {
  const savedFull = JSON.parse(localStorage.getItem("blade-samsara-save") || "null");
  if (savedFull && typeof savedFull === "object") {
    const ignoredOfflineKeys = new Set([
      "offlineLevels",
      "offlineLastClaim",
      "offlineLastSeen",
      "offlinePendingSeconds",
      "offlineTotalSeconds",
      "offlineClaims",
    ]);
    Object.keys(savedFull).forEach((key) => {
      if (ignoredOfflineKeys.has(key)) return;
      if (key in state) state[key] = savedFull[key];
    });
    const savedResonanceZones = Number(savedFull.resonanceZones);
    state.resonanceZones = Number.isFinite(savedResonanceZones)
      ? Math.max(0, Math.floor(savedResonanceZones))
      : Math.max(0, Math.floor(Number(savedFull.cycle) || 0));
    const legacyRealmPostPeak = Math.max(0, Math.floor(Number(savedFull.realmPostPeak) || 0));
    if (legacyRealmPostPeak > 0) {
      state.realm = realms.length;
      state.tier = 0;
      state.realm14Increments = Math.min(MAX_REALM14_INCREMENTS, Math.max(0, Math.round((Math.pow(2, legacyRealmPostPeak - 1) - 1) / 0.26)));
    } else {
      state.realm14Increments = Math.min(MAX_REALM14_INCREMENTS, Math.max(0, Math.floor(Number(state.realm14Increments) || 0)));
    }
    // Combo automation now follows the Auto control; normalize legacy save data.
    state.comboMode = state.auto ? "auto" : "off";
    state.meridians = Array.isArray(savedFull.meridians) ? Array.from({ length: 8 }, (_, i) => Math.max(0, Math.min(1, Math.floor(Number(savedFull.meridians[i]) || 0)))) : Array(8).fill(0);
    state.meridianSparks = Array.isArray(savedFull.meridianSparks) ? Array.from({ length: 8 }, (_, i) => Math.max(0, Math.floor(Number(savedFull.meridianSparks[i]) || 0))) : Array(8).fill(0);
    state.battleSpeed = savedFull.battleSpeed === 2 ? 2 : 1;
    state.sovereignComboCooldown = Math.max(0, Math.min(SOVEREIGN_COMBO_COOLDOWN, Number(savedFull.sovereignComboCooldown) || 0));
    for (let i = 1; i < state.meridians.length; i++) {
      if (!state.meridians[i - 1]) state.meridians[i] = 0;
    }
    state.meridianSparks = state.meridianSparks.map((sparks, i) => state.meridians[i] ? Math.min(1, sparks) : 0);
  }
} catch (e) {}
state.dungeonTier = Array.from({ length: 4 }, (_, i) =>
  Math.max(1, Math.floor(Number(state.dungeonTier?.[i]) || 1)),
);
function persistFullSave() {
  try { localStorage.setItem("blade-samsara-save", JSON.stringify(state)); } catch (e) {}
  persistDaily(); persistAchievements(); persistPets(); persistOffline();
}
const upgrades = [
  ["Might", "Attack power", "ATK"],
  ["Vitality", "Maximum health", "HP"],
  ["Swiftness", "Attack speed", "SPD"],
  ["Precision", "Critical chance & damage", "CRIT"],
  ["Qi Flow", "Spirit Qi per second", "QI"],
];
const tiers = [
  "Novice",
  "Initiate",
  "Minor",
  "Moderate",
  "Major",
  "Mature",
  "Perfected",
  "Beyond",
  "Godlike",
];
function costs(i) {
  return Math.floor(
    [22, 25, 35, 42, 30][i] * Math.pow(1.16, state.training[i]),
  );
}
function effectiveTrainingLevel(i) {
  // Kept as the Silver level API. Gold is applied separately as a true multiplier.
  return state.training[i];
}
function silverTrainingEffect(i, level = state.training[i]) {
  const perLevel = [5, 5, 0.01, 0.5, 1.8][i];
  return level * perLevel * Math.pow(1.5, Math.floor(level / 25));
}

function goldTrainingEffect(i, level = state.goldTraining[i] || 0) {
  const perLevel = { 0: 0.125, 1: 0.125, 2: 0.05, 3: 0.025, 4: 0.09 }[i] || 0;
  return level * perLevel * Math.pow(1.5, Math.floor(level / 25));
}
function goldTrainingMultiplier(i) {
  return 1 + goldTrainingEffect(i);
}
function isRealm14() {
  return state.realm >= realms.length;
}
function playerRealmName() {
  return isRealm14()
    ? `Demigod${state.realm14Increments > 0 ? ` +${state.realm14Increments}` : ""}`
    : realms[Math.min(state.realm, realms.length - 1)] || realms[realms.length - 1];
}
function realmStageName() {
  return isRealm14() ? "" : ["Early", "Mid", "Peak"][state.tier] || "Early";
}
function realmMultiplier() {
  if (isRealm14()) {
    return Math.pow(2, state.realm) * (1 + state.realm14Increments * 0.26);
  }
  return Math.pow(2, state.realm) * (1 + state.tier * 0.25);
}
function meridianBonus(index, amount) {
  if (!state.meridians[index]) return 1;
  return 1 + amount * (state.meridianSparks[index] ? 2 : 1);
}
function realmBreakthroughRequirement(realm = state.realm) {
  return Math.floor(350 * Math.pow(3.5, realm));
}
function realmStageRequirementLog10(realm = state.realm, tier = state.tier) {
  const progressionStep = realm >= realms.length ? state.realm14Increments : tier;
  return Math.log10(realmBreakthroughRequirement(realm)) + progressionStep * Math.log10(2.25);
}
function realmStageRequirement(realm = state.realm, tier = state.tier) {
  const progressionStep = realm >= realms.length ? state.realm14Increments : tier;
  const baseRequirement = realmBreakthroughRequirement(realm);
  const multiplier = Math.pow(2.25, progressionStep);
  const requirement = baseRequirement * multiplier;
  return Number.isFinite(requirement) ? Math.floor(requirement) : Infinity;
}
function formatRealmRequirement(requirement) {
  if (requirement < MAX_QI_REQUIREMENT) return fmt(requirement);
  const log10Requirement = realmStageRequirementLog10();
  const exponent = Math.floor(log10Requirement);
  const leadingDigits = Math.pow(10, log10Requirement - exponent).toFixed(2);
  return `≈${leadingDigits}e${exponent}`;
}
function requiredClearedZone(realm = state.realm) {
  return realm + 1;
}
function zoneRequirementMet(realm = state.realm) {
  return state.zone > requiredClearedZone(realm);
}
function totalAtk() {
  const methodBonus = { 1: 8, 2: 5, 3: 15, 4: 10 }[state.method] || 0;
  return (
    ((25 + state.realm * 32) + silverTrainingEffect(0)) *
    realmMultiplier() *
    goldTrainingMultiplier(0) *
    (1 + (gearBonus("atk") + petBonus("atk") + methodBonus) / 100) *
    (1 + state.perks[3] * 0.05) *
    meridianBonus(7, 0.12)
  );
}
function maxHp() {
  return (
    ((120 + state.realm * 140) + silverTrainingEffect(1)) *
    realmMultiplier() *
    goldTrainingMultiplier(1) *
    (1 +
      (gearBonus("hp") + petBonus("hp") +
        (state.method === 0 ? 2 : 0) +
        (state.method === 2 ? 12 : 0)) /
        100) *
    (1 + state.perks[4] * 0.05) *
    meridianBonus(6, 0.12)
  );
}
function gearOwnedBonus(key) {
  return state.ownedGear.reduce((sum, g) => {
    if (g.bonusType !== key) return sum;
    const stars = g.stars || 1;
    return sum + (g.ownedBonus || g.bonus || 0) * stars;
  }, 0);
}
function gearEquippedBonus(key) {
  return state.ownedGear.reduce((sum, g) => {
    if (!g.equipped || g.bonusType !== key) return sum;
    return sum + (g.equippedBonus || g.bonus || 0);
  }, 0);
}
function gearBonus(key) {
  return gearOwnedBonus(key) + gearEquippedBonus(key);
}
function critStats() {
  const artCrit = state.artPerks.reduce(
      (sum, p, i) => sum + (state.equippedArts.includes(i) && p === 2 ? 5 : 0),
      0,
    ),
    baseChance = silverTrainingEffect(3) + (state.method === 3 ? 8 : 0) + artCrit;
  const goldCritChance = goldTrainingEffect(3) * 100;
  const finalChance = baseChance + goldCritChance;
  const overflow = Math.max(0, finalChance - 100);
  return {
    chance: Math.min(100, finalChance),
    damage: (200 + overflow * 0.5) * meridianBonus(2, 0.12),
    overflow,
  };
}
function attackInterval() {
  const attacksPerSecond =
    1 + silverTrainingEffect(2) +
    (state.method === 1 ? 0.04 : 0);
  const meridianSpeed = meridianBonus(1, 0.1);
  return Math.max(50, 1000 / (attacksPerSecond * goldTrainingMultiplier(2) * meridianSpeed));
}
function resonanceMultiplier() {
  return 1 + state.resonanceZones * 0.1;
}
function enemyRebirthMultiplier() {
  return 1 + Math.max(0, Number(state.cycle) || 0);
}
function qiGainPerSecond() {
  return (
    (1 + silverTrainingEffect(4)) *
    goldTrainingMultiplier(4) *
    realmMultiplier() *
    resonanceMultiplier() *
    (1 + state.perks[0] * 0.05) *
    (1 + ({ 0: 0.05, 4: 0.2 }[state.method] || 0)) *
    meridianBonus(3, 0.15)
  );
}
function cp() {
  return Math.floor(
    totalAtk() * 4 +
      maxHp() * 0.45 +
      silverTrainingEffect(2) * 1800 +
      critStats().damage * 0.5 +
      state.equippedArts.reduce((s, i) => s + artsData[i][2] * 0.2, 0),
  );
}
const $ = (id) => document.getElementById(id);
let hpTrailTimers = {};
let sfxMuted = localStorage.getItem("samsara_sfx_muted") === "true";
let audioContext;
function playSfx(kind = "hit") {
  if (sfxMuted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audioContext ||= new AudioCtx();
    if (audioContext.state === "suspended") audioContext.resume();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    const tones = { hit: [180, 95], art: [520, 180], summon: [660, 920], breakthrough: [320, 880] };
    const [start, end] = tones[kind] || tones.hit;
    oscillator.type = kind === "hit" ? "triangle" : "sine";
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(end, now + (kind === "hit" ? 0.075 : 0.22));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(kind === "hit" ? 0.055 : 0.07, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + (kind === "hit" ? 0.09 : 0.27));
    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + (kind === "hit" ? 0.1 : 0.28));
  } catch (_) { /* Audio is an optional presentation enhancement. */ }
}
function toggleMute() {
  sfxMuted = !sfxMuted;
  localStorage.setItem("samsara_sfx_muted", String(sfxMuted));
  updateHud();
  if (!sfxMuted) playSfx("art");
}
function toast(msg) {
  const t = $("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 1900);
}
let combatMessageTimer;
function showCombatMessage(msg) {
  const message = $("combatMessage");
  message.textContent = msg;
  message.classList.remove("show");
  void message.offsetWidth;
  message.classList.add("show");
  clearTimeout(combatMessageTimer);
  combatMessageTimer = setTimeout(
    () => message.classList.remove("show"),
    1500,
  );
}
function persistDaily() {
  try {
    localStorage.setItem("blade-samsara-daily", JSON.stringify(state.daily));
  } catch (e) {}
}
function persistAchievements() {
  try {
    localStorage.setItem(
      "blade-samsara-achievements",
      JSON.stringify(state.achievements),
    );
  } catch (e) {}
}
function persistPets() {
  try {
    localStorage.setItem("blade-samsara-pets", JSON.stringify({ ownedPets: state.ownedPets, activePet: state.activePet }));
  } catch (e) {}
}
function persistOffline() {
  try {
    localStorage.setItem("blade-samsara-offline", JSON.stringify({
      offlineLastSeen: state.offlineLastSeen,
      offlinePendingSeconds: state.offlinePendingSeconds,
      offlineTotalSeconds: state.offlineTotalSeconds || 0,
      offlineClaims: state.offlineClaims || 0,
      offlineLevels: 0,
      offlineLastClaim: state.offlineLastSeen || Date.now(),
    }));
  } catch (e) {}
}
function formatOfflineDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  if (minutes > 0) return `${minutes}m`;
  return `${total}s`;
}
function offlineRewardFor(seconds) {
  const capped = Math.max(0, Math.min(OFFLINE_CAP_SECONDS, Math.floor(Number(seconds) || 0)));
  const hours = capped / 3600;
  const bonus = 1 + Math.min(0.5, Math.floor(hours / 4) * 0.1);
  const realmBoost = 1 + Math.min(2, (Number(state.realm) || 0) * 0.12 + (Number(state.cycle) || 0) * 0.2);
  const silverBoost = 1 + gearBonus("silver") / 100 + (Number(state.perks[5]) || 0) * 0.05;
  const silver = Math.floor((6 + Math.max(1, state.zone) * 2.4) * (capped / 60) * realmBoost * silverBoost * bonus);
  const qi = Math.floor(qiGainPerSecond() * capped * 0.55 * bonus);
  const karma = Math.floor((capped / 900) * bonus);
  const refineShards = Math.floor(capped / 21600);
  return {
    seconds: capped,
    capped: capped >= OFFLINE_CAP_SECONDS,
    bonus,
    silver,
    qi,
    karma,
    refineShards,
    ready: capped >= OFFLINE_READY_SECONDS,
  };
}
function collectOfflineTime() {
  const now = Date.now();
  const lastSeen = Number(state.offlineLastSeen) || now;
  const elapsed = Math.max(0, Math.floor((now - lastSeen) / 1000));
  state.offlineLastSeen = now;
  if (elapsed > 0) {
    state.offlinePendingSeconds = Math.min(
      OFFLINE_CAP_SECONDS,
      (state.offlinePendingSeconds || 0) + elapsed,
    );
    persistOffline();
    updateOfflineBadge();
  }
  return elapsed;
}
function initializeOfflineRewards() {
  const now = Date.now();
  if (!state.offlineLastSeen) {
    const legacyLevels = Math.max(0, Math.min(12, Number(state.offlineLevels) || 0));
    const legacyStart = Number(state.offlineLastClaim);
    if (legacyLevels > 0) {
      state.offlinePendingSeconds = Math.min(OFFLINE_CAP_SECONDS, legacyLevels * 7200);
      state.offlineLastSeen = Number.isFinite(legacyStart) && legacyStart > 0
        ? Math.min(now, legacyStart + legacyLevels * 7200000)
        : now;
    } else {
      state.offlineLastSeen = Number.isFinite(legacyStart) && legacyStart > 0
        ? Math.min(now, legacyStart)
        : now;
    }
  }
  state.offlineLevels = 0;
  state.offlineSilver = 0;
  state.offlineQi = 0;
  state.offlineLastClaim = state.offlineLastSeen;
  collectOfflineTime();
  persistOffline();
  updateOfflineBadge();
  return offlineRewardFor(state.offlinePendingSeconds);
}
function updateOfflineBadge() {
  const btn = document.querySelector('.nav button[data-tab="Cycle"]');
  if (!btn) return;
  btn.classList.toggle(
    "has-reward",
    (state.offlinePendingSeconds || 0) >= OFFLINE_READY_SECONDS,
  );
}
function claimOfflineRewards(closeAfter = false) {
  const reward = offlineRewardFor(state.offlinePendingSeconds);
  if (!reward.ready) return toast("No offline rewards ready yet");
  state.silver += reward.silver;
  state.qi += reward.qi;
  state.karma += reward.karma;
  state.refineShards += reward.refineShards;
  state.offlineTotalSeconds = (state.offlineTotalSeconds || 0) + reward.seconds;
  state.offlineClaims = (state.offlineClaims || 0) + 1;
  state.offlinePendingSeconds = 0;
  persistOffline();
  persistFullSave();
  if (closeAfter) closeOfflineModal();
  render();
  updateHud();
  toast(
    `Offline rewards claimed · +${fmt(reward.silver)} Silver · +${fmt(reward.qi)} Qi · +${reward.karma} Karma${reward.refineShards ? ` · +${reward.refineShards} Refine` : ""}`,
  );
}
function offlineRewardTilesHTML(reward) {
  const rows = [
    ["◈", "Silver", fmt(reward.silver)],
    ["☯", "Spirit Qi", fmt(reward.qi)],
    ["✦", "Karma", fmt(reward.karma)],
    ["❖", "Refine", fmt(reward.refineShards)],
  ];
  return `<div class="offline-rewards">${rows.map(([icon, label, value]) =>
    `<div class="offline-reward"><span>${icon}</span><b>${value}</b><small>${label}</small></div>`
  ).join("")}</div>`;
}
function offlineMeterHTML(reward) {
  const progress = Math.min(100, (reward.seconds / OFFLINE_CAP_SECONDS) * 100);
  const left = reward.capped
    ? "24h cap"
    : `${Math.max(0, Math.round(progress))}% of 24h`;
  return `<div class="offline-meter-head"><span>${reward.ready ? `${formatOfflineDuration(reward.seconds)} cultivated` : "Begin resting to gather rewards"}</span><span>${left}</span></div><div class="offline-meter"><i style="width:${progress}%"></i></div>`;
}
function offlineCardHTML() {
  const reward = offlineRewardFor(state.offlinePendingSeconds);
  const bonus = Math.round((reward.bonus - 1) * 100);
  return `<section class="offline-card${reward.ready ? " ready" : ""}">
    <div class="offline-head">
      <div class="offline-emblem"><span>☾</span></div>
      <div class="offline-title"><span>OFFLINE CULTIVATION</span><b>${reward.ready ? "Rewards await your return" : "The spirit rests"}</b></div>
      <span class="offline-status${reward.ready ? " ready" : ""}">${reward.ready ? "READY" : "IDLE"}</span>
    </div>
    <p class="offline-desc">Silver, Spirit Qi, Karma, and Refine Shards gather while the game is closed or hidden.</p>
    ${offlineMeterHTML(reward)}
    ${offlineRewardTilesHTML(reward)}
    <div class="offline-footer">
      <span class="offline-bonus${bonus > 0 ? "" : " idle"}">${bonus > 0 ? `MEDITATION +${bonus}%` : "MEDITATION · +10% EVERY 4H"}</span>
      <span class="offline-stat">${state.offlineClaims || 0} claims · ${formatOfflineDuration(state.offlineTotalSeconds || 0)} total</span>
    </div>
    <button class="offline-claim" onclick="claimOfflineRewards()" ${reward.ready ? "" : "disabled"}>${reward.ready ? `CLAIM ${fmt(reward.karma)} KARMA + REWARDS` : "GATHER REWARDS WHILE AWAY"}</button>
    ${reward.ready ? `<button class="btn secondary offline-open" onclick="openOfflineModal()">VIEW REWARD BREAKDOWN</button>` : ""}
  </section>`;
}
function openOfflineModal() {
  const reward = offlineRewardFor(state.offlinePendingSeconds);
  const bonus = Math.round((reward.bonus - 1) * 100);
  $("modal").innerHTML = `<button class="modal-close" onclick="closeOfflineModal()">×</button>
    <div class="offline-modal-head">
      <div class="offline-emblem large"><span>☾</span></div>
      <div><span class="offline-kicker">WELCOME BACK</span><h2>Offline Cultivation</h2><p>Your spirit kept refining while you were away.</p></div>
    </div>
    <div class="offline-summary">
      <div><span>Time cultivated</span><b>${formatOfflineDuration(reward.seconds)}</b></div>
      <div><span>Meditation</span><b class="${bonus > 0 ? "offline-positive" : "offline-muted"}">${bonus > 0 ? `+${bonus}%` : "—"}</b></div>
      <div><span>Lifetime</span><b>${formatOfflineDuration(state.offlineTotalSeconds || 0)}</b></div>
    </div>
    ${offlineMeterHTML(reward)}
    ${offlineRewardTilesHTML(reward)}
    <button class="offline-claim" onclick="claimOfflineRewards(true)" ${reward.ready ? "" : "disabled"}>${reward.ready ? "CLAIM ALL REWARDS" : "GATHER MORE OFFLINE TIME"}</button>
    <button class="btn secondary offline-later" onclick="closeOfflineModal()">CONTINUE CULTIVATING</button>
    <p class="offline-note">Rewards accrue while the game is closed or the tab is hidden. Base rewards cap at 24 hours. Every 4 hours of rest adds +10% meditation bonus, up to +50%.</p>`;
  offlineModalOpen = true;
  $("modalBack").classList.add("open");
}
function closeOfflineModal() {
  offlineModalOpen = false;
  $("modalBack").classList.remove("open");
}
function maybeShowOfflineRewards() {
  if (state.trial) return;
  if ((state.offlinePendingSeconds || 0) < OFFLINE_AUTO_SHOW_SECONDS) return;
  if (offlineModalOpen || $("modalBack").classList.contains("open")) return;
  setTimeout(() => {
    if (offlineModalOpen || $("modalBack").classList.contains("open") || state.trial) return;
    openOfflineModal();
  }, 850);
}
let offlineModalOpen = false;
window.addEventListener("beforeunload", () => {
  if (document.visibilityState !== "hidden") state.offlineLastSeen = Date.now();
  persistOffline();
  persistPets();
  persistFullSave();
});
function safeResetGame() {
  if (!confirm("Reset all Blade of Samsara progress? This cannot be undone.")) return;
  localStorage.removeItem("blade-samsara-save");
  localStorage.removeItem("blade-samsara-daily");
  localStorage.removeItem("blade-samsara-achievements");
  localStorage.removeItem("blade-samsara-pets");
  localStorage.removeItem("blade-samsara-offline");
  location.reload();
}
function addAchievementProgress(type, amount = 1) {
  state.achievements[type] = type === "tower"
    ? Math.max(state.achievements[type] || 0, amount)
    : (state.achievements[type] || 0) + amount;
  persistAchievements();
}
function claimAchievement(i) {
  const a = achievements[i];
  if (
    !a ||
    state.achievements.claimed.includes(a[0]) ||
    (state.achievements[a[1]] || 0) < a[2]
  )
    return;
  state.achievements.claimed.push(a[0]);
  state.gold += a[3];
  persistAchievements();
  render();
  openDaily();
  toast(`${a[0]} achievement claimed`);
}
function ensureDaily() {
  if (state.daily.date !== dailyDate()) {
    state.daily = {
      date: dailyDate(),
      progress: [0, 0, 0],
      claimed: [false, false, false],
      dungeonRuns: [0, 0, 0, 0],
      guidedStep: state.daily.guidedStep,
      guidedProgress: state.daily.guidedProgress,
      guidedClaimed: state.daily.guidedClaimed,
    };
    persistDaily();
  }
}
function addDailyProgress(index, amount = 1) {
  ensureDaily();
  state.daily.progress[index] = Math.min(
    dailyTasks[index][1],
    state.daily.progress[index] + amount,
  );
  persistDaily();
}
function setHealthBar(id, trailId, value) {
  const width = `${Math.max(0, Math.min(100, value))}%`;
  $(id).style.width = width;
  const trail = $(trailId);
  if (!trail) return;
  clearTimeout(hpTrailTimers[trailId]);
  if (!trail.style.width) trail.style.width = width;
  hpTrailTimers[trailId] = setTimeout(() => { trail.style.width = width; }, 180);
}
const zonePalettes = [
  ["#18272d", "#314642", "#bfbd87", "Mistwood Frontier"],
  ["#2d1f24", "#593b36", "#e2a56d", "Emberfall Pass"],
  ["#172a27", "#315448", "#91d5ad", "Jadeveil Forest"],
  ["#1b2435", "#34425a", "#a4c8ed", "Frostmoon Ridge"],
  ["#2b1d31", "#4f3455", "#d2a3e8", "Violet Cloudsea"],
  ["#30251b", "#59442d", "#e4c078", "Sunfire Wastes"],
  ["#172b31", "#2c5059", "#88dce2", "Azure Dragon Coast"],
  ["#292022", "#52333d", "#e08d99", "Crimson Lotus Vale"],
  ["#202526", "#40494a", "#c1d0c3", "Silent Heaven Peaks"],
  ["#272433", "#484161", "#d0c2ff", "Celestial Rift"],
];
function updateZonePalette() {
  const arena = $("arena");
  if (!arena) return;
  const band = Math.floor(Math.max(0, state.zone - 1) / 10);
  const palette = zonePalettes[band % zonePalettes.length];
  arena.style.setProperty("--zone-sky", palette[0]);
  arena.style.setProperty("--zone-land", palette[1]);
  arena.style.setProperty("--zone-glow", palette[2]);
  arena.dataset.zoneBand = String(band % zonePalettes.length);
  $("zoneTitle").textContent = `${palette[3]}${band >= 10 ? ` · ${Math.floor(band / 10) + 1}` : ""}`;
}
function updateArtCooldownBar() {
  const bar = $("artCooldownBar");
  if (!bar) return;
  const equipped = state.equippedArts.slice(0, 4);
  const signature = equipped.join(",");
  if (bar.dataset.signature !== signature) {
    bar.dataset.signature = signature;
    bar.innerHTML = equipped.length
      ? equipped.map((i, slot) => `<button class="art-cooldown" id="combat-art-${i}" onclick="castArt(${i})" aria-label="Cast ${artsData[i][0]}"><span class="art-slot-number">${slot + 1}</span><b>${artsData[i][0]}</b><i class="art-cooldown-fill"></i><small></small></button>`).join("")
      : '<span class="art-empty">Equip up to four Martial Arts</span>';
  }
  equipped.forEach((i) => {
    const button = $(`combat-art-${i}`);
    if (!button) return;
    const cooldown = Math.max(0, state.artCooldowns[i] || 0);
    const duration = Math.max(0.1, artsData[i][4]);
    button.classList.toggle("is-cooling", cooldown > 0);
    button.disabled = !state.battleActive || cooldown > 0;
    button.querySelector("small").textContent = cooldown > 0 ? `${cooldown.toFixed(1)}s` : "READY";
    button.querySelector(".art-cooldown-fill").style.height = `${Math.min(100, cooldown / duration * 100)}%`;
    button.title = `${artsData[i][0]} · ${cooldown > 0 ? `Ready in ${cooldown.toFixed(1)}s` : "Ready to cast"}`;
  });
  const comboEquipped = state.equippedArts.length === 4 && new Set(state.equippedArts).size === 4;
  const comboReady = comboEquipped && state.sovereignComboCooldown <= 0;
  const comboStatus = $("artComboStatus");
  if (comboStatus) {
    comboStatus.textContent = comboEquipped
      ? `SOVEREIGN COMBO · ${comboReady ? "READY" : `READY IN ${state.sovereignComboCooldown.toFixed(1)}s`}`
      : "COMBO NOT FORMED · Equip four Martial Arts";
    comboStatus.classList.toggle("is-ready", comboReady);
  }
  const comboButton = $("comboCastBtn");
  if (comboButton) {
    comboButton.disabled = !state.battleActive || !comboReady;
    comboButton.textContent = comboReady ? "CAST SOVEREIGN COMBO" : `COMBO · ${state.battleActive ? `${state.sovereignComboCooldown.toFixed(1)}s` : "BATTLE PAUSED"}`;
  }
}
function updateHud() {
  ensureDaily();
  updateZonePalette();
  updateArtCooldownBar();
  if ($("muteBtn")) {
    $("muteBtn").textContent = sfxMuted ? "SFX: OFF" : "SFX: ON";
    $("muteBtn").setAttribute("aria-pressed", String(sfxMuted));
  }
  $("qi").textContent = fmt(state.qi);
  $("silver").textContent = fmt(state.silver);
  $("gold").textContent = fmt(state.gold);
  $("cp").textContent = fmt(cp());
  $("stage").textContent = `ZONE ${state.zone} · STAGE ${state.stage}`;
  $("realmBadge").textContent =
    [playerRealmName(), realmStageName()].filter(Boolean).join(" · ").toUpperCase();
  $("cycleCount").textContent = state.cycle;
  $("resonance").textContent = "×" + resonanceMultiplier().toFixed(2);
  $("karma").textContent = fmt(state.karma);
  if ($("speedBtn")) $("speedBtn").textContent = `SPEED: ${state.battleSpeed || 1}X`;
  $("heroHp").style.width = Math.max(0, (state.heroHp / maxHp()) * 100) + "%";
  $("enemyHp").style.width =
    Math.max(0, (state.enemyHp / state.enemyMax) * 100) + "%";
  const comboEquipped = state.equippedArts.length === 4 && new Set(state.equippedArts).size === 4;
  const comboReady = comboEquipped && state.sovereignComboCooldown <= 0;
  const artAutoBtn = $("artAutoBtn");
  if (artAutoBtn) artAutoBtn.textContent = state.auto ? "AUTO · ON" : "AUTO · OFF";
  $("ultimate").hidden = comboEquipped;
  const ultimateReady = !comboEquipped && state.charge >= 100;
  const comboProgress = 100 * (1 - state.sovereignComboCooldown / SOVEREIGN_COMBO_COOLDOWN);
  $("ultimate").style.setProperty("--charge", `${comboEquipped ? comboProgress : state.charge}%`);
  $("ultimate").classList.toggle("ult-ready", comboReady || ultimateReady);
  $("ultimate").title = comboEquipped
    ? comboReady
      ? `Sovereign Combo ready · ${SOVEREIGN_COMBO_COOLDOWN}s cooldown`
      : `Sovereign Combo · Ready in ${state.sovereignComboCooldown.toFixed(1)}s`
    : ultimateReady
      ? "Trigger Abyssal Ultimate"
      : "Abyssal Ultimate charging";
  $("ultimate").setAttribute("aria-label", $("ultimate").title);
  $("ultimate").querySelector("span").textContent =
    comboEquipped && !comboReady ? Math.ceil(state.sovereignComboCooldown) : "✦";
  const legacyAutoBtn = $("autoBtn");
  if (legacyAutoBtn) legacyAutoBtn.textContent = `AUTO: ${state.auto ? "ON" : "OFF"}`;
  $("battleBtn").textContent = `BATTLE: ${state.battleActive ? "ON" : "OFF"}`;
  $("battleBtn").classList.toggle("battle-paused", !state.battleActive);
  $("fightBoss").style.display = state.stage === 49 ? "inline-block" : "none";
  if (state.activePet !== null && typeof petData !== "undefined" && petData[state.activePet]) {
    $("petIcon").textContent = petData[state.activePet][1];
    $("petName").textContent = petData[state.activePet][0];
    $("petSkillName").textContent = `${petData[state.activePet][2]} Skill`;
    $("petSkillStatus").textContent = state.petSkillCooldown > 0
      ? `Ready in ${state.petSkillCooldown.toFixed(1)}s`
      : "Skill · READY";
    $("petCompanion").classList.add("visible");
  } else $("petCompanion").classList.remove("visible");
  document.querySelectorAll('[id^="art-state-"]').forEach((el) => {
    const i = Number(el.id.slice(10));
    if (state.equippedArts.includes(i))
      el.textContent =
        state.artCooldowns[i] > 0
          ? `Ready in ${state.artCooldowns[i].toFixed(1)}s`
          : "Equipped · Ready";
    else if (state.unlockedArts.includes(i)) el.textContent = "Unequipped";
  });
}
function addGuidedProgress(type, amount = 1) {
  ensureDaily();
  const quest = guidedQuestForStep(state.daily.guidedStep);
  if (quest.type !== type) return;
  if (type === "might") {
    state.daily.guidedProgress = Math.min(quest.goal, state.training[0]);
    persistDaily();
    return;
  }
  state.daily.guidedProgress = Math.min(
    quest.goal,
    state.daily.guidedProgress + amount,
  );
  persistDaily();
}
function claimGuidedQuest(step) {
  ensureDaily();
  const quest = guidedQuestForStep(step);
  const progress =
    quest.type === "might"
      ? Math.min(quest.goal, state.training[0])
      : state.daily.guidedProgress;
  if (
    step !== state.daily.guidedStep ||
    progress < quest.goal
  )
    return;
  const reward = guidedQuestReward(step);
  state.daily.guidedStep++;
  state.daily.guidedProgress = 0;
  state.silver += reward.silver;
  state.gold += reward.gold;
  state.qi += reward.qi;
  state.artShards += reward.artShards;
  persistDaily();
  render();
  openDaily();
  toast(`Guided quest claimed · +${reward.gold} Gold`);
}
function openDaily() {
  ensureDaily();
  offlineModalOpen = false;
  const modal = $("modal");
  const tabs = ["DAILY", "GUIDED", "ACHIEVEMENTS"]
    .map((tab) => `<button class="claim ${state.questTab === tab ? "" : "secondary"}" onclick="setQuestTab('${tab}')">${tab}</button>`)
    .join("");
  const dailyHTML = dailyTasks
    .map((task, i) => {
      const progress = state.daily.progress[i],
        done = progress >= task[1],
        claimed = state.daily.claimed[i];
      const rewards = ["100 Gold · 1 Art Shard", "150 Gold · 80 Spirit Qi", "100 Gold · 3 Refine Shards · 2 Art Shards"];
      return `<div class="card quest-card"><div class="card-title">Daily · ${task[0]} <span class="tag">${claimed ? "CLAIMED" : done ? "READY" : `${progress}/${task[1]}`}</span></div><div class="item-desc"><b>Goal:</b> ${task[1]} ${task[2]}</div><div class="item-desc"><b>Reward:</b> ${rewards[i]}</div><div class="progress"><i style="width:${Math.min(100, (progress / task[1]) * 100)}%"></i></div><div class="item-actions"><button class="claim" onclick="claimDaily(${i})" ${!done || claimed ? "disabled" : ""}>${claimed ? "CLAIMED" : done ? "CLAIM REWARD" : "IN PROGRESS"}</button></div></div>`;
    })
    .join("");
  const activeQuest = guidedQuestData();
  const activeReward = guidedQuestReward(activeQuest.index);
  const activeProgress =
    activeQuest.type === "might"
      ? Math.min(activeQuest.goal, state.training[0])
      : state.daily.guidedProgress;
  const guidedReady = activeProgress >= activeQuest.goal;
  const activeGuidedHTML = `<div class="card quest-card"><div class="card-title">Quest ${activeQuest.index + 1} · ${activeQuest.name} <span class="tag">${guidedReady ? "READY" : `${activeProgress}/${activeQuest.goal}`}</span></div><div class="item-desc"><b>Goal:</b> ${activeQuest.description}</div><div class="item-desc"><b>Reward:</b> ${activeReward.silver} Silver · ${activeReward.gold} Gold · ${activeReward.qi} Spirit Qi · ${activeReward.artShards} Art Shard</div><div class="progress"><i style="width:${Math.min(100, (activeProgress / activeQuest.goal) * 100)}%"></i></div><div class="item-actions"><button class="claim" onclick="claimGuidedQuest(${activeQuest.index})" ${!guidedReady ? "disabled" : ""}>${guidedReady ? "CLAIM REWARD" : "IN PROGRESS"}</button></div></div>`;
  const upcomingGuidedHTML = Array.from({ length: 3 }, (_, offset) => {
    const quest = guidedQuestForStep(activeQuest.index + offset + 1);
    return `<div class="card"><div class="card-title">Up next · ${quest.name}</div><div class="item-desc">${quest.description}</div></div>`;
  }).join("");
  const guidedContent = activeGuidedHTML + upcomingGuidedHTML;
  const achievementHTML = achievements
    .map((a, i) => {
      const progress = Math.min(a[2], state.achievements[a[1]] || 0),
        claimed = state.achievements.claimed.includes(a[0]),
        ready = progress >= a[2];
      return `<div class="card quest-card"><div class="card-title">Achievement · ${a[0]} <span class="tag">${claimed ? "CLAIMED" : ready ? "READY" : `${progress}/${a[2]}`}</span></div><div class="item-desc"><b>Goal:</b> ${a[4]}</div><div class="item-desc"><b>Reward:</b> ${a[3]} Gold</div><div class="progress"><i style="width:${Math.min(100, (progress / a[2]) * 100)}%"></i></div><div class="item-actions"><button class="claim" onclick="claimAchievement(${i})" ${!ready || claimed ? "disabled" : ""}>${claimed ? "CLAIMED" : ready ? "CLAIM REWARD" : "IN PROGRESS"}</button></div></div>`;
    })
    .join("");
  modal.innerHTML = `<button class="modal-close" onclick="closeModal()">×</button><h2>Quests</h2><div class="subtabs quest-tabs">${tabs}</div>${state.questTab === "DAILY" ? `<p class="muted">Daily progress resets with your local date.</p>${dailyHTML}` : state.questTab === "GUIDED" ? `<p class="muted">Endless guided objectives. Complete them in order; goals and Gold rewards grow as you progress.</p>${guidedContent}` : `<p class="muted">Permanent milestones unlock larger Gold rewards.</p>${achievementHTML}`}`;
  $("modalBack").classList.add("open");
}
function setQuestTab(tab) {
  if (!["DAILY", "GUIDED", "ACHIEVEMENTS"].includes(tab)) return;
  state.questTab = tab;
  openDaily();
}
function claimDaily(index) {
  ensureDaily();
  const task = dailyTasks[index];
  if (
    !task ||
    state.daily.progress[index] < task[1] ||
    state.daily.claimed[index]
  )
    return;
  state.daily.claimed[index] = true;
  if (index === 0) {
    state.gold += 100;
    state.artShards += 1;
  } else if (index === 1) {
    state.gold += 150;
    state.qi += 80;
  } else {
    state.gold += 100;
    state.refineShards += 3;
    state.artShards += 2;
  }
  persistDaily();
  render();
  openDaily();
  toast("Daily quest reward claimed");
}
function render() {
  updateHud();
  updateOfflineBadge();
  document
    .querySelectorAll(".nav button")
    .forEach((b) => b.classList.toggle("active", b.dataset.tab === state.tab));
  const heads = {
    Training: [
      "Training Hall",
      "Refine your body. Temper your will.",
      "PATH OF THE SWORD",
    ],
    Arts: [
      "Martial Arts",
      "Collect techniques. Shape your style.",
      "ARTS & METHODS",
    ],
    Gear: ["Armory", "Equip the relics of past masters.", "RELICS"],
    Realm: [
      "Cultivation",
      "Break through. Become more than mortal.",
      "THE LONG ASCENT",
    ],
    Cycle: [
      "The Samsara Cycle",
      "Return stronger with the wisdom of past lives.",
      "REBIRTH",
    ],
  };
  [
    $("panelTitle").textContent,
    $("panelSub").textContent,
    $("panelRight").textContent,
  ] = heads[state.tab];
  const root = $("content");
  if (state.tab === "Training") root.innerHTML = trainingHTML();
  if (state.tab === "Arts") {
    root.innerHTML = artsHTML();
    updateArtCooldownBar();
  }
  if (state.tab === "Gear") root.innerHTML = gearHTML();
  if (state.tab === "Realm") root.innerHTML = realmHTML();
  if (state.tab === "Cycle") root.innerHTML = cycleHTML();
}
function trainingHTML() {
  const crit = critStats();
  const stats = [["ATK",fmt(totalAtk())],["HP",fmt(maxHp())],["DPS",fmt(totalAtk()*(1000/attackInterval())*.925*(1+(crit.chance/100)*(crit.damage/100-1)))],["CRIT RATE",`${crit.chance.toFixed(1)}%`],["CRIT DMG",`${crit.damage.toFixed(1)}%`],["SPD",`${(1000/attackInterval()).toFixed(2)}x`]];
  const subtabs = `<div class="subtabs"><button class="${state.trainingSub === "SILVER" ? "active" : ""}" onclick="setTrainingSub('SILVER')">SILVER TRAINING</button><button class="${state.trainingSub === "GOLD" ? "active" : ""}" onclick="setTrainingSub('GOLD')">GOLD MULTIPLIER</button></div>`;
  const effectValue = (i, level, gold = false) => {
    if (gold) {
      const effect = goldTrainingEffect(i, level);
      if (i === 3) return `+${(effect * 100).toFixed(1)}% Crit Rate`;
      const multiplier = (1 + effect).toFixed(2);
      return i === 4
        ? `×${multiplier} Qi/s multiplier`
        : `×${multiplier} ${["ATK", "HP", "Attack Speed"][i]} multiplier`;
    }
    const effect = silverTrainingEffect(i, level);
    if (i === 0) return `+${fmt(effect)} ATK`;
    if (i === 1) return `+${fmt(effect)} HP`;
    if (i === 2) return `+${effect.toFixed(2)}x Attack Speed`;
    if (i === 3) return `+${effect.toFixed(1)}% Crit Rate`;
    return `+${fmt(effect)} Qi/s`;
  };
  const silverRows = upgrades
    .map((u, i) => {
      const lv = state.training[i];
      return `<div class="card upgrade"><div><div class="name">${u[0]} <span class="muted">Lv. ${lv}</span></div><div class="effect">${effectValue(i, lv)} → <span class="gold">${effectValue(i, lv + 1)}</span></div><div class="milestone">Silver effect per level: ${effectValue(i, 1)}</div></div><button class="cost" onclick="buyUpgrade(${i})" ${state.silver < costs(i) ? "disabled" : ""}>${fmt(costs(i))} Silver</button></div>`;
    })
    .join("");
  const goldRows = upgrades
    .map((u, i) => {
      const lv = state.goldTraining[i];
      const cost = Math.floor(100 * Math.pow(1.22, lv));
      return `<div class="card upgrade"><div><div class="name">Gold ${u[0]} <span class="muted">Lv. ${lv}</span></div><div class="effect">${effectValue(i, lv, true)} → <span class="gold">${effectValue(i, lv + 1, true)}</span></div><div class="milestone">Gold multiplier bonus increases by ×1.5 every 25 levels; Silver training remains additive.</div></div><button class="cost" onclick="buyGoldUpgrade(${i})" ${state.gold < cost ? "disabled" : ""}>${fmt(cost)} Gold</button></div>`;
    })
    .join("");
  return `<div class="stats">${stats.map(s=>`<div class="stat"><b>${s[1]}</b><small>${s[0]}</small></div>`).join("")}</div>${subtabs}${state.trainingSub === "SILVER" ? silverRows : goldRows}`;
}
function setTrainingSub(s){state.trainingSub=s;render()}
function buyGoldUpgrade(i) {
  const level = state.goldTraining[i];
  const cost = Math.floor(100 * Math.pow(1.22, level));
  if (state.gold < cost) return toast("Not enough Gold");
  state.gold -= cost;
  state.goldTraining[i]++;
  const reachedMilestone = state.goldTraining[i] % 25 === 0;
  persistFullSave();
  render();
  toast(`Gold ${upgrades[i][0]} multiplier increased${reachedMilestone ? " · milestone reached! ×1.5 bonus" : ""}`);
}
function artsHTML() {
  const tabs = `<div class="subtabs"><button class="${state.subtab === "ARTS" ? "active" : ""}" onclick="setSub('ARTS')">MARTIAL ARTS</button><button class="${state.subtab === "METHODS" ? "active" : ""}" onclick="setSub('METHODS')">CULTIVATION METHODS</button></div>`;
  return artLoadoutHTML() + tabs + (state.subtab === "METHODS" ? methodListHTML() : artListHTML());
}
function artLoadoutHTML() {
  const comboEquipped = state.equippedArts.length === 4 && new Set(state.equippedArts).size === 4;
  return `<section class="art-loadout"><div class="art-loadout-head"><div><span class="loadout-kicker">LIVE COMBAT LOADOUT</span><strong>Equipped Martial Arts</strong></div><span class="art-combo-status" id="artComboStatus"></span></div><div class="art-cooldowns" id="artCooldownBar" aria-label="Equipped martial arts"></div><div class="art-loadout-actions"><button class="combo-activate" id="comboCastBtn" onclick="triggerUltimateOrCombo()" ${comboEquipped ? "" : "disabled"}>${comboEquipped ? "CAST SOVEREIGN COMBO" : "COMBO · NEED 4 ARTS"}</button><button class="combo-auto" id="artAutoBtn" onclick="toggleAuto()">${state.auto ? "AUTO · ON" : "AUTO · OFF"}</button></div></section>`;
}
function artListHTML() {
  return `<div class="progress-list art-list">` + artsData
    .map((a, i) => {
      const unlocked = state.unlockedArts.includes(i),
        equipped = state.equippedArts.includes(i),
        master = state.mastery[i],
        tier = Math.min(8, Math.floor(master / 100)),
        progress = master % 100,
        perk = state.artPerks[i] < 0 ? "Unforged" : ["Keen Edge · +10% power", "Flowing Qi · +20% charge", "Critical Intent · +5% crit"][state.artPerks[i]],
        rarity = ["Apprentice","Initiate","Master","Grandmaster","Legendary"][Math.min(4, tier)];
      return `<div class="progress-card art-card ${equipped ? "is-equipped" : ""} ${unlocked ? "" : "is-locked"}"><div class="progress-card-head"><div><span class="progress-rank">${rarity} Art</span><div class="item-name">${a[0]}</div></div><span class="tag">${a[1]} PATH</span></div><div class="item-desc">${a[5]}</div><div class="progress-metrics"><div><span>Power</span><b>${fmt(a[2])}</b></div><div><span>Hits</span><b>${a[3]}</b></div><div><span>Cooldown</span><b>${a[4]}s</b></div><div><span>Est. DPS</span><b>${fmt((a[2] * a[3]) / a[4])}</b></div></div><div class="progress-traits"><span>Combo · ${a[6]}</span><span>Perk · ${perk}</span></div><div class="mastery"><div class="mastery-head"><span>${tiers[tier]} Mastery</span><span>${Math.floor(progress)}/100 · +${(tier + 1) * 5}% power</span></div><div class="tierbar"><i style="width:${progress}%"></i></div></div><div class="item-actions"><button class="btn ${equipped ? "secondary" : ""}" onclick="${unlocked ? `equipArt(${i})` : `unlockArt(${i})`}">${unlocked ? (equipped ? "UNEQUIP" : "EQUIP") : "UNLOCK · " + fmt((1 + i) * 100) + " GOLD"}</button><button class="btn secondary" onclick="rerollArt(${i})" ${!unlocked ? "disabled" : ""}>REROLL PERK</button></div></div>`;
    })
    .join("") + `</div>`;
}
function methodListHTML() {
  const icons = ["☯", "〰", "▰", "✦", "☀"];
  return `<div class="progress-list method-list">` + methodsData
    .map((m, i) => {
      const unlocked = state.unlockedMethods.includes(i),
        active = state.method === i,
        mastery = state.methodMastery[i],
        tier = Math.min(8, Math.floor(mastery / 100)),
        progress = mastery % 100,
        rank = tiers[tier];
      return `<div class="progress-card method-card method-${i} ${active ? "is-equipped" : ""} ${unlocked ? "" : "is-locked"}"><div class="method-sigil"><span>${icons[i]}</span></div><div class="progress-card-body"><div class="progress-card-head"><div><span class="progress-rank">${m[1]} Method</span><div class="item-name">${m[0]}</div></div><span class="tag">${rank}</span></div><div class="item-desc">${m[4]}</div><div class="method-passive"><span>Distinct Passive</span><b>${m[2]}</b></div><div class="mastery"><div class="mastery-head"><span>Mastery · ${tier + 1} of 9</span><span>${Math.floor(progress)}/100</span></div><div class="tierbar"><i style="width:${progress}%"></i></div></div><div class="item-actions"><button class="btn ${active ? "secondary" : ""}" onclick="${unlocked ? `equipMethod(${i})` : `unlockMethod(${i})`}">${unlocked ? (active ? "ACTIVE" : "EQUIP") : `UNLOCK · ${fmt([0, 180, 650, 1600, 4200][i])} GOLD`}</button></div></div></div>`;
    })
    .join("") + `</div>`;
}
function setSub(s) {
  state.subtab = s;
  render();
}
function buyUpgrade(i) {
  const cost = costs(i);
  if (state.silver < cost) return toast("Not enough Silver");
  state.silver -= cost;
  state.training[i]++;
  addGuidedProgress(i === 0 ? "might" : "training", i === 0 ? state.training[i] : 1);
  const reachedMilestone = state.training[i] % 25 === 0;
  persistFullSave();
  render();
  toast(`${upgrades[i][0]} upgraded for ${fmt(cost)} Silver${reachedMilestone ? " · milestone reached! x1.5 boost" : ""}`);
}
function unlockArt(i) {
  const c = (1 + i) * 100;
  if (state.gold < c)
    return toast(`Need ${c} Gold · Earn it from quests and bosses`);
  state.gold -= c;
  state.unlockedArts.push(i);
  state.mastery[i] = 5;
  render();
  toast(`${artsData[i][0]} learned`);
}
function equipArt(i) {
  if (!state.unlockedArts.includes(i)) return;
  if (state.equippedArts.includes(i)) {
    state.equippedArts = state.equippedArts.filter((x) => x !== i);
  } else if (state.equippedArts.length < 4) state.equippedArts.push(i);
  else return toast("All four Art slots are full");
  render();
}
function rerollArt(i) {
  if (state.artShards < 1) return toast("Need 1 Art Shard");
  state.artShards--;
  let rerolled;
  do { rerolled = Math.floor(Math.random() * 3); } while (rerolled === state.artPerks[i]);
  state.artPerks[i] = rerolled;
  persistFullSave();
  toast(
    "Perk reforged: " +
      [
        "Keen Edge · +10% power",
        "Flowing Qi · +20% charge",
        "Critical Intent · +5% crit",
      ][state.artPerks[i]],
  );
  render();
}
function unlockMethod(i) {
  const c = [0, 180, 650, 1600, 4200][i];
  if (state.gold < c) return toast("Not enough Gold");
  state.gold -= c;
  state.unlockedMethods.push(i);
  render();
  toast("Cultivation Method unlocked");
}
function equipMethod(i) {
  if (!state.unlockedMethods.includes(i)) return;
  state.method = i;
  render();
  toast(`${methodsData[i][0]} active`);
}
function gearHTML() {
  const rarityNames = ["Common","Fine","Rare","Exalted","Epic","Mythic","Divine","Celestial"];
  const subtabs = `<div class="subtabs"><button class="${state.gearSub === "EQUIPMENT" ? "active" : ""}" onclick="setGearSub('EQUIPMENT')">EQUIPMENT</button><button class="${state.gearSub === "PETS" ? "active" : ""}" onclick="setGearSub('PETS')">PETS</button><button class="${state.gearSub === "SUMMON" ? "active" : ""}" onclick="setGearSub('SUMMON')">SUMMON</button></div>`;
  if (state.gearSub === "PETS") return subtabs + petsHTML();
  if (state.gearSub === "SUMMON") return subtabs + summonHTML();
  const slots = ["Weapon","Head","Body","Cape","Aura","Ring"];
  const equippedStrip = slots.map(s=>{const g=state.gear[s];const effectType=g ? (g.bonusType === "atk" ? "ATK" : g.bonusType === "hp" ? "HP" : "Silver") : "";return `<div class="item gear-slot gear-${s.toLowerCase()}"><div class="item-top"><span class="item-name">${s}</span><span class="tag">${g ? g.rarity : "EMPTY"}</span></div><div class="item-desc">${g ? `${g.name}<br><span class="equipped-effect">Equipped +${g.equippedBonus || g.bonus}% ${effectType}</span><br><span class="owned-effect">Owned +${(g.ownedBonus || g.bonus) * (g.stars || 1)}%</span> · ${g.stars || 1}★ · Refine ${g.refineLevel || 0}` : "No relic equipped"}</div>${g ? `<button class="btn secondary" onclick="refineGear('${s}')">REFINE EQUIPPED · ${state.refineShards} SHARDS</button>` : ""}</div>`}).join("");
  const owned = state.ownedGear
    .filter(g => state.selectedRarity === "All" || g.rarity === state.selectedRarity)
    .sort((a,b) => rarityRank(b.rarity)-rarityRank(a.rarity) || b.bonus-a.bonus);
  const collection = owned.length ? owned.map(g => {
    const stars = g.stars || Math.max(1, rarityRank(g.rarity)+1);
    const starsText = "★".repeat(stars);
    const effectType = g.bonusType === "atk" ? "ATK" : g.bonusType === "hp" ? "HP" : "Silver";
    const ownedValue = (g.ownedBonus || g.bonus || 0);
    const equippedValue = g.equippedBonus || g.bonus || 0;
    return `<div class="owned-gear-card gear-${g.slot.toLowerCase()} ${g.equipped ? "equipped" : ""}"><div class="owned-gear-stars">${starsText}</div><div class="owned-gear-name">${g.name}</div><div class="owned-gear-bonus"><span class="owned-effect">Owned +${ownedValue}% ${effectType}</span><br><span class="equipped-effect">Equipped +${equippedValue}% ${effectType}</span></div><button class="owned-gear-action ${g.equipped ? "remove" : ""}" onclick="${g.equipped ? `unequipGear('${g.slot}')` : `equipOwnedGear('${g.id}')`} ">${g.equipped ? "REMOVE" : "EQUIP"}</button></div>`;
  }).join("") : `<div class="empty-gear">No equipment in this rarity</div>`;
  const allSelected = state.selectedRarity === "All" ? "selected" : "";
  const allFilter = `<button class="rarity ${allSelected}" onclick="selectRarity('All')"><span>All</span><b>★</b>${state.ownedGear.length} owned</button>`;
  const rarityFilters = rarityNames.map(r => {
    const selected = state.selectedRarity === r ? "selected" : "";
    return `<button class="rarity ${selected}" onclick="selectRarity('${r}')"><span class="r-${r.toLowerCase()}">${r}</span><b>★${Math.min(4,1+Math.floor((state.gearOwned[r]||0)/3))}</b>${state.gearOwned[r]||0} owned</button>`;
  }).join("");
  const matrix = allFilter + rarityFilters;
  return subtabs + `<div class="gear-owned-effects"><div class="gear-owned-title">Gear Owned Effects <span>ⓘ</span></div><div class="gear-owned-stats"><div>ATK <b>${gearBonus("atk")}%</b></div><div>HP <b>${gearBonus("hp")}%</b></div><div>Silver <b>${gearBonus("silver")}%</b></div></div></div><div class="item-top equipped-heading"><span class="item-name">Equipped Relics</span><button class="btn" onclick="autoEquip()">AUTO-EQUIP BEST</button></div><div class="gear-grid">${equippedStrip}</div><div class="item"><div class="item-top"><span class="item-name">Relic Collection</span><span class="tag">${owned.length} SHOWN</span></div><div class="gear-matrix">${matrix}</div><div class="owned-gear-grid">${collection}</div></div><div class="card"><div class="card-title">Equipment Resources</div><div class="item-meta"><span>Refine Shards: ${state.refineShards}</span><span>Owned Relics: ${state.ownedGear.length}</span></div></div>`;
}
function setGearSub(s) { state.gearSub = s; render(); }
const petData = [
  ["Moss Cub", "🌿", "Silver Fang", "Common", "ATK"], ["Cloud Koi", "🐟", "Qi Ripple", "Fine", "HP"],
  ["Jade Crane", "🕊️", "Windsong", "Rare", "ATK"], ["Moon Fox", "🦊", "Moonstep", "Exalted", "HP"],
  ["Thunder Tiger", "🐯", "Storm Claw", "Epic", "ATK"], ["Astral Phoenix", "🦅", "Solar Rebirth", "Mythic", "HP"],
  ["Void Kirin", "🐉", "Void Pulse", "Divine", "ATK"], ["Celestial Dragon", "🐲", "Heavenfall", "Celestial", "ATK"]
];
const petStarThresholds = [1, 3, 5, 7, 9];
const petSkillStats = [
  { multiplier: 1.55, cooldown: 5, heal: 0 },
  { multiplier: 1.2, cooldown: 5.5, heal: 0.06 },
  { multiplier: 1.45, cooldown: 4.5, heal: 0 },
  { multiplier: 1.25, cooldown: 5, heal: 0.08 },
  { multiplier: 1.8, cooldown: 6, heal: 0 },
  { multiplier: 1.35, cooldown: 6.5, heal: 0.12 },
  { multiplier: 2, cooldown: 7, heal: 0 },
  { multiplier: 2.4, cooldown: 8, heal: 0 },
];

function normalizePet(pet) {
  const count = Math.max(1, Number(pet.count) || 1);
  const legacyLevel = Math.max(1, Number(pet.level) || 1);
  let stars = Number(pet.stars) || 1;
  if (!pet.stars && pet.level) stars = Math.min(9, legacyLevel);
  stars = Math.max(1, Math.min(9, stars));
  for (let s = 4; s >= 1; s--) {
    if (count >= petStarThresholds[s]) { stars = Math.max(stars, s + 1); break; }
  }
  const index = Number(pet.index) || 0;
  const baseOwned = pet.ownedBonus ?? ((index + 1) * 0.5);
  const baseDeployed = pet.deployedBonus ?? ((index + 1) * 0.75);
  return {
    ...pet,
    index,
    count,
    stars,
    ownedBonus: baseOwned,
    ownedEffect: pet.ownedEffect || `${petData[index]?.[4] || "ATK"} +${baseOwned.toFixed(1)}%`,
    deployedBonus: baseDeployed,
    deployedEffect: pet.deployedEffect || `${petData[index]?.[4] || "ATK"} +${baseDeployed.toFixed(1)}%`,
  };
}
function petStarsFromCount(count) {
  if (count >= 9) return 9;
  if (count >= 7) return 7;
  if (count >= 5) return 5;
  if (count >= 3) return 3;
  return 1;
}
function petStarDisplay(stars) {
  return `${"★".repeat(Math.min(9, stars))}`;
}
function petBonusValue(pet, deployed = false) {
  const stars = pet ? pet.stars || 1 : 1;
  const base = deployed ? (pet.deployedBonus || 0) : (pet.ownedBonus || 0);
  return base * (1 + (stars - 1) * 0.35);
}
function petBonus(key) {
  const owned = state.ownedPets.reduce((sum, pet) => {
    const effectKey = pet.ownedEffect?.startsWith("HP") ? "hp" : pet.ownedEffect?.startsWith("ATK") ? "atk" : "atk";
    return sum + (effectKey === key ? petBonusValue(pet, false) : 0);
  }, 0);
  const deployed = state.activePet !== null
    ? state.ownedPets.find(p => p.index === state.activePet)
    : null;
  if (!deployed) return owned;
  const effectKey = deployed.deployedEffect?.startsWith("HP") ? "hp" : "atk";
  return owned + (effectKey === key ? petBonusValue(deployed, true) : 0);
}
function normalizeOwnedPets() {
  if (!Array.isArray(state.ownedPets)) state.ownedPets = [];
  state.ownedPets = state.ownedPets.map(normalizePet);
}
function petsHTML() {
  normalizeOwnedPets();
  return `<div class="item-top pet-heading"><span class="item-name">Active Spirit Pet</span><button class="btn" onclick="autoEquipPet()">AUTO-EQUIP</button></div><div class="pet-grid">${petData.map((p, i) => {
    const owned = state.ownedPets.find(x => x.index === i);
    const stars = owned ? owned.stars : 0;
    const rarityClass = p[3].toLowerCase();
    const active = state.activePet === i;
    const ownedBonus = owned ? petBonusValue(owned, false) : 0;
    const deployedBonus = owned ? petBonusValue(owned, true) : 0;
    const effectKey = p[4];
    return `<article class="pet-card pet-${rarityClass} ${active ? "deployed" : ""} ${owned ? "" : "locked"}">
      <div class="pet-card-head"><span class="pet-rarity">${p[3]}</span><span class="pet-deploy-state">${active ? "DEPLOYED" : owned ? "AVAILABLE" : "LOCKED"}</span></div>
      <div class="pet-portrait" aria-label="${p[0]}"><span>${p[1]}</span></div>
      <div class="pet-name">${p[0]}</div>
      <div class="pet-stars">${owned ? petStarDisplay(stars) : "☆"}</div>
      <div class="pet-ability">${p[2]}</div>
      <div class="pet-count">${owned ? `${owned.count} owned` : "Not owned"}</div>
      <div class="pet-effects">
        <div><span>Owned Effect</span><b>${owned ? `${effectKey} +${ownedBonus.toFixed(1)}%` : "—"}</b></div>
        <div><span>Deployed Effect</span><b>${owned ? `${effectKey} +${deployedBonus.toFixed(1)}%` : "—"}</b></div>
      </div>
      <div class="item-actions"><button class="btn" onclick="equipPet(${i})" ${owned ? "" : "disabled"}>${active ? "DEPLOYED" : "DEPLOY"}</button>${active ? `<button class="btn secondary" onclick="equipPet(-1)">REMOVE</button>` : ""}</div>
    </article>`;
  }).join("")}</div><div class="card"><div class="card-title">Pet Resources</div><div class="item-meta"><span>Pet Tickets: ${fmt(state.petTickets)}</span><span>Owned Pets: ${state.ownedPets.length}</span></div></div>`;
}
function gainSummonExp() {
  state.summonExp++;
  const expNeeded = 10 + state.summonLevel * 5;
  if (state.summonExp >= expNeeded) {
    state.summonExp -= expNeeded;
    state.summonLevel++;
  }
}
function summonCostLabel(ticketBalance, count) {
  const ticketsUsed = Math.min(ticketBalance, count);
  const goldCost = (count - ticketsUsed) * 100;
  if (goldCost === 0)
    return `TICKET ×${count}`;
  if (ticketsUsed === 0)
    return `100G ×${count}`;
  return `${ticketsUsed} TICKET${ticketsUsed === 1 ? "" : "S"} + ${goldCost}G ×${count}`;
}
function summonHTML() {
  const expNeed=10+state.summonLevel*5,bonus=state.summonLevel-1;
  const progress=`<div class="mastery"><div class="mastery-head"><span>Summon EXP</span><span>${state.summonExp}/${expNeed}</span></div><div class="tierbar"><i style="width:${Math.min(100,state.summonExp/expNeed*100)}%"></i></div></div><div class="item-meta"><span>Fine ${(30+bonus).toFixed(1)}%</span><span>Rare ${(12+bonus*1.5).toFixed(1)}%</span><span>Epic ${(3+bonus*.8).toFixed(1)}%</span><span>Celestial ${(0.5+bonus*.3).toFixed(1)}%</span></div>`;
  return `<div class="card"><div class="card-title">Equipment Gacha <span class="tag">LEVEL ${state.summonLevel}</span></div><div class="item-desc">Summons Weapon, Head, Body, Cape, Aura, and Ring equipment.</div>${progress}<div class="item-actions"><button class="btn" onclick="summonEquipment(1)">${summonCostLabel(state.equipmentTickets, 1)}</button><button class="btn" onclick="summonEquipment(10)">${summonCostLabel(state.equipmentTickets, 10)}</button></div><div class="muted">Equipment Tickets: ${fmt(state.equipmentTickets)} · Gold: ${fmt(state.gold)}</div></div><div class="card"><div class="card-title">Pet Gacha <span class="tag">LEVEL ${state.summonLevel}</span></div><div class="item-desc">Summons Spirit Pets; duplicates increase Stars and merge progress.</div>${progress}<div class="item-actions"><button class="btn" onclick="summonPets(1)">${summonCostLabel(state.petTickets, 1)}</button><button class="btn" onclick="summonPets(10)">${summonCostLabel(state.petTickets, 10)}</button></div><div class="muted">Pet Tickets: ${fmt(state.petTickets)} · Gold: ${fmt(state.gold)}</div></div>`;
}
function selectRarity(r) {
  state.selectedRarity = r;
  const candidates = state.ownedGear
    .filter((g) => g.rarity === r)
    .sort((a, b) => b.bonus - a.bonus);
  if (candidates.length) {
    equipBestSlot(candidates[0].slot);
    toast(`${candidates[0].rarity} ${candidates[0].slot} equipped`);
  } else toast(`No ${r} relics owned yet`);
  render();
}
function equipBestSlot(slot) {
  const list = state.ownedGear
    .filter((g) => g.slot === slot)
    .sort(
      (a, b) =>
        rarityRank(b.rarity) - rarityRank(a.rarity) || b.bonus - a.bonus,
    );
  if (!list.length) return;
  state.ownedGear.forEach((g) => {
    if (g.slot === slot) g.equipped = false;
  });
  list[0].equipped = true;
  state.gear[slot] = list[0];
}
function rarityRank(r) {
  return [
    "Common",
    "Fine",
    "Rare",
    "Exalted",
    "Epic",
    "Mythic",
    "Divine",
    "Celestial",
  ].indexOf(r);
}
function autoEquip() {
  ["Weapon", "Head", "Body", "Cape", "Aura", "Ring"].forEach(equipBestSlot);
  render();
  toast("Best relics equipped");
}
function equipOwnedGear(id) {
  const g = state.ownedGear.find(item => String(item.id) === String(id));
  if (!g) return;
  state.ownedGear.forEach(item => { if (item.slot === g.slot) item.equipped = false; });
  g.equipped = true;
  state.gear[g.slot] = g;
  render();
  toast(`${g.name} equipped`);
}
function unequipGear(slot) {
  const g = state.gear[slot];
  if (g) g.equipped = false;
  state.gear[slot] = null;
  render();
  toast(`${slot} relic removed`);
}
function refineGear(slot) {
  const g = state.gear[slot];
  if (!g) return;
  if (state.refineShards < 1) return toast("Need Refine Shards");
  state.refineShards--;
  g.refineLevel = (g.refineLevel || 0) + 1;
  g.ownedBonus = g.ownedBonus ?? g.bonus ?? 0;
  g.equippedBonus = (g.equippedBonus ?? g.bonus ?? g.ownedBonus) + Math.max(1, Math.round((g.stars || 1) * (2 + rarityRank(g.rarity) * 0.5)));
  g.bonus = g.ownedBonus + g.equippedBonus;
  addGuidedProgress("refine");
  render();
  toast(`${g.name} equipped effect refined to +${g.equippedBonus}%`);
}
function realmHTML() {
  const realm14 = isRealm14();
  const atRealmPeak = !realm14 && state.tier === 2;
  const qiReq = realmStageRequirement();
  const zoneOk = zoneRequirementMet();
  const currentMultiplier = realmMultiplier();
  const nextMultiplier = realm14
    ? Math.pow(2, state.realm) * (1 + (state.realm14Increments + 1) * 0.26)
    : state.tier < 2
      ? Math.pow(2, state.realm) * (1 + (state.tier + 1) * 0.25)
      : Math.pow(2, state.realm + 1);
  const ready = state.qi >= qiReq && (!atRealmPeak || zoneOk);
  const actionLabel = realm14
    ? `ADVANCE DEMIGOD · ${formatRealmRequirement(qiReq)} QI`
    : atRealmPeak
      ? `ADVANCE REALM · ${formatRealmRequirement(qiReq)} QI`
      : `ADVANCE TO ${["Mid", "Peak"][state.tier]} · ${formatRealmRequirement(qiReq)} QI`;
  const stageLabel = realmStageName();
  const realmDescription = realm14
    ? "The stage-free realm beyond Transcendent, strengthened by steady +1 advances."
    : realmDesc[Math.min(state.realm, realms.length - 1)];
  const multiplierDescription = realm14
    ? `Each Demigod +1 increases the multiplier by 26%. Next multiplier: ×${nextMultiplier.toFixed(2)} ATK / HP / Qi Gain.`
    : `Realm stage bonus: ${["Early ×1.00", "Mid ×1.25", "Peak ×1.50"][state.tier]}. Next multiplier: ×${nextMultiplier.toFixed(2)} ATK / HP / Qi Gain.`;
  const advancementTitle = realm14 ? "Demigod Advancement" : atRealmPeak ? "Next Realm Requirements" : "Stage Advancement";
  const advancementNote = realm14
    ? "Demigod has no Early, Mid, or Peak stages. Each breakthrough advances its +1 progression."
    : atRealmPeak
      ? `Clear Zone ${requiredClearedZone()} and spend Spirit Qi to enter the next Realm.`
      : `Every stage costs Qi; Peak also requires clearing Zone ${requiredClearedZone()}.`;
  const meridianNames = ["Governor", "Conception", "Thrusting", "Belt", "Yang Heel", "Yin Heel", "Yang Link", "Yin Link"];
  const meridianEffects = ["Boss damage +10%", "Attack and skill cooldown speed +10%", "Critical damage +12%", "Spirit Qi gain +15%", "Pet skill power +12%", "Sovereign Combo damage +15%", "Maximum HP +12%", "Attack power +12%"];
  const meridianHTML = `<div class="card"><div class="card-title">8-Meridian Chart</div><div class="item-desc">Open meridians in order. Unlocks and Karma Spark boosts persist across Reincarnation Cycles. Each Spark boost is optional and doubles that Meridian's passive.</div>${meridianNames.map((name, i) => {
    const previousOpen = i === 0 || state.meridians[i - 1] === 1;
    const open = state.meridians[i] === 1;
    const sparked = state.meridianSparks[i] === 1;
    const cost = meridianOpenCost(i);
    const sparkCost = meridianSparkCost(i);
    const affordable = state.qi >= cost && previousOpen;
    return `<div class="item meridian-item" style="margin:7px 0 0;padding:8px"><div class="item-top"><span class="item-name">${name} <span class="tag">${open ? sparked ? "SPARKED" : "OPEN" : i + 1}</span></span><div class="meridian-actions"><button class="btn" onclick="openMeridian(${i})" ${open || !affordable ? "disabled" : ""}>${open ? "OPENED" : !previousOpen ? "LOCKED" : `OPEN · ${fmt(cost)} QI`}</button>${open ? `<button class="btn" onclick="sparkMeridian(${i})" ${sparked || state.karma < sparkCost ? "disabled" : ""}>${sparked ? "BOOSTED" : `BOOST · ${fmt(sparkCost)} ✦`}</button>` : ""}</div></div><div class="item-desc">${meridianEffects[i]}${sparked ? " · Spark-boosted" : ""}</div></div>`;
  }).join("")}</div>`;
  const ladderRows = realms.map((name, i) => ({
    name,
    description: realmDesc[i],
    index: i,
    multiplier: Math.pow(2, i) * (i === state.realm && !realm14 ? 1 + state.tier * 0.25 : 1),
  }));
  ladderRows.push({
    name: `Demigod${realm14 && state.realm14Increments > 0 ? ` +${state.realm14Increments}` : ""}`,
    description: "A stage-free progression beyond the Transcendent realm.",
    index: realms.length,
    multiplier: realm14 ? currentMultiplier : Math.pow(2, realms.length),
  });
  return `<div class="card realm-current"><div class="realm-emblem">☯</div><div style="flex:1"><div class="item-name">${playerRealmName()}${stageLabel ? ` · ${stageLabel}` : ""}</div><div class="item-desc">${realmDescription}</div><div class="mastery"><div class="mastery-head"><span>Realm advancement</span><span>${atRealmPeak ? zoneOk ? `Zone ${requiredClearedZone()} cleared` : `Clear Zone ${requiredClearedZone()} to advance` : `${realm14 ? "Demigod +1" : "Stage"} advancement · ${formatRealmRequirement(qiReq)} Spirit Qi required`}</span></div><div class="tierbar"><i style="width:${Math.min(100, (state.qi / qiReq) * 100)}%"></i></div></div></div></div><div class="card"><div class="card-title">Cultivation Multipliers</div><div class="item-meta" style="margin:8px 0"><span>ATK <b class="gold">×${currentMultiplier.toFixed(2)}</b></span><span>HP <b class="gold">×${currentMultiplier.toFixed(2)}</b></span><span>Qi Gain <b class="gold">×${currentMultiplier.toFixed(2)}</b></span></div><div class="item-desc">${multiplierDescription}</div></div><div class="card"><div class="card-title">${advancementTitle}</div><div class="item-meta" style="margin:8px 0"><span>Qi (current / required): <b class="gold">${fmt(state.qi)} / ${formatRealmRequirement(qiReq)}</b></span>${atRealmPeak ? `<span>Clear Zone ${requiredClearedZone()}: <b class="${zoneOk ? "green" : "red"}">${zoneOk ? "Complete" : "Required"}</b></span>` : `<span>${advancementNote}</span>`}</div><button class="btn" onclick="breakthrough()" ${ready ? "" : "disabled"}>${actionLabel}</button><div class="muted" style="margin-top:6px">${advancementNote}</div></div><div class="card"><div class="card-title">Cultivation Ladder <span class="muted">Realm 1–13 · Early / Mid / Peak, then stage-free Demigod</span></div><div class="ladder">${ladderRows.map((row) => `<div class="realm-row ${row.index === state.realm ? "current" : ""}"><span class="num">${String(row.index + 1).padStart(2, "0")}</span><span style="flex:1"><b>${row.name}</b><br><span class="muted">${row.description}</span></span><span class="tag">×${row.multiplier.toFixed(2)}</span></div>`).join("")}</div></div>${meridianHTML}`;
}
function breakthrough() {
  const realm14 = isRealm14();
  const atRealmPeak = !realm14 && state.tier === 2;
  if (realm14 && state.realm14Increments >= MAX_REALM14_INCREMENTS)
    return toast("Demigod advancement limit reached");
  const req = realmStageRequirement();
  if (state.qi < req)
    return toast(`Advancement requires ${formatRealmRequirement(req)} Spirit Qi`);
  if (atRealmPeak && !zoneRequirementMet())
    return toast(`Clear Zone ${requiredClearedZone()} before advancing to the next Realm`);

  state.qi -= req;
  if (realm14) {
    state.realm14Increments++;
  } else if (atRealmPeak) {
    state.realm++;
    state.tier = 0;
    if (isRealm14()) state.realm14Increments = 0;
  } else {
    state.tier++;
  }
  state.heroHp = maxHp();
  const heroAura = document.querySelector("#hero .aura");
  if (heroAura)
    heroAura.style.background =
      `radial-gradient(ellipse,${["#d8b568", "#7db7dd", "#86d8b4", "#d483b7", "#b8a5ef"][state.realm % 5]}55,transparent 68%)`;
  const realmText = `${playerRealmName()}${realmStageName() ? ` · ${realmStageName()}` : ""}`;
  render();
  showBreakthroughBanner(realmText);
  toast(`Breakthrough! ${realmText}`);
}
function karmaEarned() {
  const clearedStages = state.highestClearedZone * 50 + state.highestClearedStage;
  const zoneBonuses = state.highestClearedZone * 50;
  return clearedStages + zoneBonuses;
}
function cycleHTML() {
  updateOfflineBadge();
  const earned = karmaEarned();
  const stageKarma = state.highestClearedZone * 50 + state.highestClearedStage;
  const zoneKarma = state.highestClearedZone * 50;
  const names = [
    "Pure Qi Vein",
    "Iron Marrow",
    "Comprehension",
    "Divine Strength",
    "Diamond Body",
    "Fortune",
  ];
  const desc = [
    "Spirit Qi gain",
    "Mastery gain",
    "Art damage",
    "Attack",
    "Health",
    "Drop and chest rates",
  ];
  return `<div class="card"><div class="item-top"><span class="item-name">Past-Life Resonance</span><span class="tag">CYCLE ${state.cycle}</span></div><div class="item-desc">Gain a permanent +10% Spirit Qi multiplier for each zone cleared when you reincarnate.</div><div class="item-meta"><span>Resonance ×${resonanceMultiplier().toFixed(2)}</span><span>Karma Points ${fmt(state.karma)} ✦</span></div><div class="muted" style="margin-top:6px">Next reincarnation: +${(state.highestClearedZone * 10).toFixed(0)}% resonance from ${state.highestClearedZone} cleared zone${state.highestClearedZone === 1 ? "" : "s"}.</div><button class="btn" style="margin-top:10px" onclick="reincarnate()">⟳ REINCARNATE · EARN ${fmt(earned)} KARMA</button><button class="btn secondary" style="margin-top:10px" onclick="safeResetGame()">SAFE RESET GAME</button><div class="muted" style="margin-top:6px">Karma: ${fmt(stageKarma)} for cleared stages + ${fmt(zoneKarma)} Zone-clear bonus (50 per Zone).</div><div class="muted" style="margin-top:6px">Resets Stage, Silver, Spirit Qi, Training, and Realm. Arts, Methods, Gear, and perks remain.</div></div>${offlineCardHTML()}<div class="card"><div class="card-title">Permanent Past-Life Perks</div>${names.map((n, i) => `<div class="item" style="margin:7px 0 0;padding:8px"><div class="item-top"><span class="item-name">${n} <span class="muted">Lv.${state.perks[i]}</span></span><button class="btn" onclick="buyPerk(${i})" ${state.karma < perkCost(i) ? "disabled" : ""}>${perkCost(i)} ✦</button></div><div class="item-desc">${desc[i]} · +${(state.perks[i] + 1) * 5}% per level</div></div>`).join("")}</div><div class="card"><div class="card-title">Cycle Record</div><div class="item-meta" style="margin-top:7px"><span>Highest Zone ${state.highestClearedZone}</span><span>Highest Realm ${realms[state.realm]}</span><span>Cycles ${state.cycle}</span></div></div>`;
}
function perkCost(i) {
  const level = Math.max(0, Number(state.perks[i]) || 0);
  return Math.floor(8 * Math.pow(1.65, level));
}
function buyPerk(i) {
  const c = perkCost(i);
  if (state.karma < c) return toast("Not enough Karma Sparks");
  state.karma -= c;
  state.perks[i]++;
  render();
  toast("Past-life insight gained");
}
function reincarnate() {
  if (state.highestClearedZone < 5)
    return toast("Clear Zone 5 before reincarnating");
  const earned = karmaEarned();
  if (
    !confirm(
      `Begin a new cycle? You will earn ${earned} Karma Sparks. Run progress will reset.`,
    )
  )
    return;
  state.karma += earned;
  state.resonanceZones += state.highestClearedZone;
  state.cycle++;
  state.zone = 1;
  state.highestClearedZone = 0;
  state.highestClearedStage = 0;
  state.stage = 1;
  state.realm = 0;
  state.tier = 0;
  state.realm14Increments = 0;
  state.qi = 0;
  state.silver = 100;
  state.training = [0, 0, 0, 0, 0];
  state.kills = 0;
  state.heroHp = maxHp();
  spawnEnemy();
  render();
  toast("A new cycle begins");
}
function spireGuardian(floor) {
  return [
    "Ashen Gatekeeper",
    "Jade War-Saint",
    "Wraith of the Summit",
    "Crimson Sovereign",
    "Celestial Dragon",
  ][Math.floor((floor - 1) / 5) % 5];
}
function spireRealmMultiplier(floor) {
  const realm = Math.max(0, Math.floor((Number(floor) || 1) / 5));
  return Math.pow(2, realm);
}
function dungeonEnemyHealth(tier) {
  return Math.floor((1800 + tier * 450) * Math.pow(1.16, tier - 1));
}
function dungeonReward(index, tier) {
  if (index === 0) return [`${fmt(Math.floor(2000 * Math.pow(2, tier - 1)))} Silver`];
  if (index === 1) return [`${fmt(Math.floor(150 * Math.pow(1.35, tier - 1) / 10))} Gold`];
  if (index === 2) return [`${3 + tier} Pet Tickets`];
  return [`${2 + Math.floor(tier / 3)} Equipment Tickets`, `${5 + tier} Refine Shards`];
}
function openTrials() {
  ensureDaily();
  offlineModalOpen = false;
  const floor = state.trialFloor;
  const m = $("modal");
  const refine = 2 + Math.floor(floor / 3) + (floor % 5 === 0 ? 5 : 0);
  const art = 1 + Math.floor(floor / 4) + (floor % 5 === 0 ? 3 : 0);
  const dungeons = [
    ["Silver Vault", "A vault guardian protects a scaling Silver cache.", "Vault Keeper"],
    ["Gold Mine", "Defeat the mine sovereign for Gold used in summons.", "Mine Sovereign"],
    ["Spirit Beast Den", "Hunt spirit beasts for Pet Tickets.", "Spirit Behemoth"],
    ["Forged Armory Trial", "Earn Equipment Tickets and Refine Shards.", "Forge Guardian"],
  ];
  const dungeonCards = dungeons.map((d, i) => {
    const tier = state.dungeonTier[i];
    const used = state.daily.dungeonRuns[i] || 0;
    const remaining = Math.max(0, 3 - used);
    const rewards = dungeonReward(i, tier).join(" · ");
    return `<div class="card dungeon-card"><div class="card-title">${d[0]} <span class="tag">TIER ${tier}</span></div><div class="item-desc">${d[1]}</div><div class="item-meta"><span>${d[2]} · ${fmt(dungeonEnemyHealth(tier))} HP</span><span>30 sec</span></div><div class="mastery"><div class="mastery-head"><span>Daily entries</span><span>${remaining}/3 remaining</span></div><div class="tierbar"><i style="width:${(remaining / 3) * 100}%"></i></div></div><div class="item-meta"><span>Win reward</span><b class="gold">${rewards}</b></div><div class="item-actions"><button class="btn" onclick="startDungeon(${i})" ${remaining === 0 ? "disabled" : ""}>${remaining ? `ENTER TIER ${tier} · ${remaining} LEFT` : "DAILY ENTRIES USED"}</button></div></div>`;
  }).join("");
  m.innerHTML = `<button class="modal-close" onclick="closeModal()">×</button><h2>Trials & Dungeons</h2><p class="muted">Timed boss battles. Each dungeon grants 3 entries per day; unused entries reset at local midnight. Defeat a dungeon boss to unlock its next tier; a loss leaves you on the same tier. Dungeons grow stronger each tier.</p><div class="card"><div class="card-title">Endless Spire <span class="tag">FLOOR ${floor}</span></div><div class="item-desc">${spireGuardian(floor)} · ${fmt(Math.floor((260 + floor * 55) * Math.pow(1.13, floor - 1)))} HP</div><div class="item-meta"><span>Reward: ${refine} Refine · ${art} Art Shards</span><span>30 seconds</span></div><button class="btn" style="margin-top:9px" onclick="startTrial()">ENTER SPIRE FLOOR ${floor}</button></div>${dungeonCards}`;
  $("modalBack").classList.add("open");
}
function closeModal() {
  if (offlineModalOpen) {
    closeOfflineModal();
    return;
  }
  if (state.trial) {
    if (state.trial.dungeon !== undefined) finishDungeon(false);
    else finishTrial(false);
  }
  $("modalBack").classList.remove("open");
}
function startTrial(duel = false) {
  const floor = state.trialFloor;
  state.trial = { duel, floor, time: 30, hp: 100 };
  renderNormalEnemyPack();
  state.enemySerial++;
  $("modalBack").classList.remove("open");
  $("combatState").textContent = duel
    ? "TRIAL · ENDLESS DUEL"
    : `SPIRE · FLOOR ${floor}`;
  $("bossClock").classList.remove("hidden");
  $("enemyName").textContent = duel ? "Trial Warden" : spireGuardian(floor);
  $("enemy").classList.add("enemy-boss");
  state.enemyMax = Math.floor(
    (duel
      ? 250 + floor * 80
      : (260 + floor * 55) * Math.pow(1.13, floor - 1)) *
      spireRealmMultiplier(floor) *
      enemyRebirthMultiplier(),
  );
  state.enemyHp = state.enemyMax;
  state.qiShield = 0;
  state.qiShieldMax = 0;
  state.qiShieldBroken = false;
  state.qiShieldStun = 0;
  state.qiShieldRegenTime = 0;
  setupQiShield();
  render();
  toast(
    duel
      ? "Endless duel started · 30 seconds"
      : `Spire floor ${floor} started · 30 seconds`,
  );
}
function finishTrial(win) {
  const trial = state.trial;
  if (!trial) return;
  state.trial = null;
  $("bossClock").classList.add("hidden");
  $("combatState").textContent = "AUTO-BATTLE";
  $("enemy").classList.remove("enemy-boss");
  if (win) {
    const floor = trial.floor,
      refine =
        2 + Math.floor(floor / 3) + (trial.duel ? 0 : floor % 5 === 0 ? 5 : 0),
      art =
        1 + Math.floor(floor / 4) + (trial.duel ? 0 : floor % 5 === 0 ? 3 : 0);
    state.refineShards += refine;
    state.artShards += art;
    if (!trial.duel) {
      const goldReward = Math.floor((100 + floor * 25) / 10);
      state.gold += goldReward;
      state.trialFloor = Math.max(state.trialFloor, floor + 1);
      addDailyProgress(2);
      addAchievementProgress("tower", floor);
      toast(
        `Spire victory · +${refine} Refine Shards · +${art} Art Shards · +${goldReward} Gold`,
      );
    } else
      toast(`Duel victory · +${refine} Refine Shards · +${art} Art Shards`);
    if (!trial.duel) showZoneBanner("SPIRE CLEARED", `FLOOR ${trial.floor}`, "victory");
  } else toast("Challenge ended");
  spawnEnemy();
  render();
}
function startDungeon(index) {
  const names = ["Vault Keeper", "Mine Sovereign", "Spirit Behemoth", "Forge Guardian"];
  const labels = ["SILVER VAULT", "GOLD MINE", "SPIRIT BEAST DEN", "FORGED ARMORY"];
  ensureDaily();
  if (!Number.isInteger(index) || index < 0 || index >= names.length) return;
  if (state.trial) return toast("Finish your current trial first");
  if ((state.daily.dungeonRuns[index] || 0) >= 3) return toast("All 3 daily entries for this dungeon are used");
  const tier = state.dungeonTier[index];
  state.daily.dungeonRuns[index] = (state.daily.dungeonRuns[index] || 0) + 1;
  persistDaily();
  state.trial = { dungeon: index, tier, floor: tier, duel: false, time: 30 };
  renderNormalEnemyPack();
  state.enemySerial++;
  $("modalBack").classList.remove("open");
  $("combatState").textContent = `${labels[index]} · TIER ${tier}`;
  $("bossClock").classList.remove("hidden");
  $("enemyName").textContent = names[index];
  $("enemy").classList.add("enemy-boss");
  state.enemyMax = Math.floor(
    dungeonEnemyHealth(tier) * realmMultiplier(),
  );
  state.enemyHp = state.enemyMax;
  state.qiShield = 0;
  state.qiShieldMax = 0;
  state.qiShieldBroken = false;
  state.qiShieldStun = 0;
  state.qiShieldRegenTime = 0;
  setupQiShield();
  render();
  toast(`${names[index]} entered · ${3 - state.daily.dungeonRuns[index]} daily entries left`);
}
function finishDungeon(win) {
  const trial = state.trial;
  if (!trial || trial.dungeon === undefined) return;
  state.trial = null;
  $("bossClock").classList.add("hidden");
  $("enemy").classList.remove("enemy-boss");
  $("combatState").textContent = "AUTO-BATTLE";
  if (win) {
    const tier = trial.tier;
    if (trial.dungeon === 0) state.silver += Math.floor(2000 * Math.pow(2, tier - 1));
    if (trial.dungeon === 1) state.gold += Math.floor(150 * Math.pow(1.35, tier - 1) / 10);
    if (trial.dungeon === 2) state.petTickets += 3 + tier;
    if (trial.dungeon === 3) {
      state.equipmentTickets += 2 + Math.floor(tier / 3);
      state.refineShards += 5 + tier;
    }
    state.dungeonTier[trial.dungeon] = Math.max(
      state.dungeonTier[trial.dungeon],
      tier + 1,
    );
    persistFullSave();
    toast(
      `Dungeon victory · ${dungeonReward(trial.dungeon, tier).join(" · ")} · Tier ${state.dungeonTier[trial.dungeon]} unlocked`,
    );
    showZoneBanner("DUNGEON CLEARED", `${["SILVER VAULT", "GOLD MINE", "SPIRIT BEAST DEN", "FORGED ARMORY"][trial.dungeon]} · TIER ${tier}`, "victory");
  } else toast("Dungeon ended · entry used · tier unchanged · normal combat restored");
  spawnEnemy();
  render();
}
function triggerCombatImpact(heavy = false) {
  const arena = $("arena");
  arena.classList.remove("impact-shake", "impact-freeze");
  void arena.offsetWidth;
  arena.classList.add("impact-shake");
  if (heavy) arena.classList.add("impact-freeze");
  setTimeout(() => arena.classList.remove("impact-shake", "impact-freeze"), heavy ? 180 : 100);
}
function showBreakthroughBanner(realmText) {
  const banner = document.createElement("div");
  banner.className = "breakthrough-banner";
  banner.innerHTML = `<span>BREAKTHROUGH</span><b>${realmText}</b>`;
  $("arena").appendChild(banner);
  playSfx("breakthrough");
  setTimeout(() => banner.remove(), 2200);
}
function showZoneBanner(kicker, title, tone = "victory") {
  const arena = $("arena");
  if (!arena) return;
  const banner = document.createElement("div");
  banner.className = `zone-banner ${tone}`;
  banner.innerHTML = `<span>${kicker}</span><b>${title}</b><i></i>`;
  arena.appendChild(banner);
  setTimeout(() => banner.remove(), 2600);
}
function createArtVfx(i) {
  const a = artsData[i];
  const element = document.createElement("div");
  element.className = `art-vfx art-vfx-${String(a[1]).toLowerCase()}`;
  element.style.setProperty("--art-color", ["#8fcbe2", "#f3c66d", "#a58ae8", "#df7d82"][i % 4]);
  $("arena").appendChild(element);
  setTimeout(() => element.remove(), 520);
}
function spawnImpactSpark(crit = false, target = "enemy") {
  const arena = $("arena");
  if (!arena) return;
  const burst = document.createElement("div");
  burst.className = "impact-spark" + (crit ? " crit" : "");
  burst.style.left = target === "player" ? "17%" : 58 + Math.random() * 18 + "%";
  burst.style.top = target === "player" ? "62%" : 51 + Math.random() * 14 + "%";
  const count = crit ? 9 : 5;
  burst.innerHTML = Array.from({ length: count }, (_, index) =>
    `<i style="--a:${Math.round((360 / count) * index + Math.random() * 26)}deg;--d:${Math.round(22 + Math.random() * 30)}px;--s:${(0.7 + Math.random() * 0.8).toFixed(2)}"></i>`
  ).join("");
  arena.appendChild(burst);
  setTimeout(() => burst.remove(), 520);
}
function flashDamage() {
  const flash = $("damageFlash");
  if (!flash) return;
  flash.classList.remove("show");
  void flash.offsetWidth;
  flash.classList.add("show");
}
function buildArenaAtmosphere() {
  const stars = $("stars");
  if (stars && !stars.childElementCount) {
    stars.innerHTML = Array.from({ length: 46 }, () => {
      const size = Math.random() < 0.18 ? 2 : 1;
      return `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(Math.random() * 58).toFixed(1)}%;width:${size}px;height:${size}px;--twinkle:${(2.4 + Math.random() * 4.5).toFixed(1)}s;--delay:${(Math.random() * 5).toFixed(1)}s;--alpha:${(0.22 + Math.random() * 0.65).toFixed(2)}"></i>`;
    }).join("");
  }
  const ambient = $("ambient");
  if (ambient && !ambient.childElementCount) {
    ambient.innerHTML = Array.from({ length: 16 }, () => {
      const size = (1.5 + Math.random() * 2.8).toFixed(1);
      return `<i style="left:${(Math.random() * 100).toFixed(1)}%;--size:${size}px;--drift:${(Math.random() * 90 - 45).toFixed(0)}px;--rise:${(150 + Math.random() * 190).toFixed(0)}px;--dur:${(7 + Math.random() * 9).toFixed(1)}s;--delay:${(Math.random() * -14).toFixed(1)}s;--mote-alpha:${(0.25 + Math.random() * 0.55).toFixed(2)}"></i>`;
    }).join("");
  }
}

function hitFloat(text, crit = false, target = "enemy") {
  const f = document.createElement("div");
  f.className =
    "float" +
    (crit ? " crit" : "") +
    (target === "player" ? " player-damage" : "");
  f.textContent = text;
  f.style.left = target === "player" ? "17%" : 58 + Math.random() * 18 + "%";
  f.style.top = target === "player" ? "55%" : 44 + Math.random() * 14 + "%";
  $("arena").appendChild(f);
  setTimeout(() => f.remove(), 1000);
}
function meridianOpenCost(index) {
  const costs = [100, 250, 600, 1500, 4000, 10000, 25000, 60000];
  const realmStep = Math.max(0, Number(state.realm) || 0);
  const stageStep = Math.max(0, Number(state.tier) || 0);
  const demigodStep = isRealm14() ? Math.max(0, Number(state.realm14Increments) || 0) : 0;
  return Math.floor(costs[index] * Math.pow(3.5, realmStep) * Math.pow(2.25, stageStep) * Math.pow(2.25, demigodStep));
}
function openMeridian(index) {
  if (!Number.isInteger(index) || index < 0 || index > 7) return;
  if (state.meridians[index]) return toast("Meridian already open");
  if (index > 0 && !state.meridians[index - 1]) return toast("Open the previous Meridian first");
  const cost = meridianOpenCost(index);
  if (state.qi < cost) return toast(`Requires ${fmt(cost)} Spirit Qi`);
  state.qi -= cost;
  state.meridians[index] = 1;
  state.meridianSparks[index] = 0;
  persistFullSave();
  render();
  toast("Meridian opened · permanent passive active");
}
function meridianSparkCost(index) {
  const realmStep = Math.max(0, Number(state.realm) || 0);
  const stageStep = Math.max(0, Number(state.tier) || 0);
  const cycleStep = Math.max(0, Number(state.cycle) || 0);
  const demigodStep = isRealm14() ? Math.max(0, Number(state.realm14Increments) || 0) : 0;
  return Math.max(1, Math.floor((1 + index) * Math.pow(1.5, realmStep) * Math.pow(1.35, stageStep + demigodStep + cycleStep)));
}
function sparkMeridian(index) {
  if (!Number.isInteger(index) || index < 0 || index > 7) return;
  if (!state.meridians[index]) return toast("Open this Meridian first");
  if (state.meridianSparks[index]) return toast("This Meridian is already Spark-boosted");
  const cost = meridianSparkCost(index);
  if (state.karma < cost) return toast(`Requires ${cost} Karma Sparks`);
  state.karma -= cost;
  state.meridianSparks[index] = 1;
  persistFullSave();
  render();
  toast("Karma Spark used · Meridian passive doubled permanently");
}

function qiShieldEnabled() {
  return state.stage === 50 || Boolean(state.trial);
}
function setupQiShield() {
  if (!qiShieldEnabled()) {
    state.qiShield = 0;
    state.qiShieldMax = 0;
    state.qiShieldBroken = false;
    state.qiShieldStun = 0;
    state.qiShieldRegenTime = 0;
  } else if (state.qiShieldMax <= 0) {
    const floor = state.trial?.floor || state.zone;
    state.qiShieldMax = Math.floor(
      (35 + floor * 22 + state.zone * 10) *
        (state.stage === 50 ? 2.2 : 1) *
        (state.trial?.dungeon !== undefined
          ? realmMultiplier()
          : state.trial
            ? spireRealmMultiplier(floor) * enemyRebirthMultiplier()
            : enemyRebirthMultiplier()),
    );
    state.qiShield = state.qiShieldMax;
    state.qiShieldBroken = false;
  }
  renderQiShield();
}
function renderQiShield() {
  const wrap = $("qiShieldWrap");
  if (!wrap) return;
  wrap.classList.toggle("hidden", !qiShieldEnabled());
  if (qiShieldEnabled()) {
    $("qiShieldHp").style.width = `${Math.max(0, Math.min(100, state.qiShield / state.qiShieldMax * 100))}%`;
    $("qiShieldValue").textContent = `${fmt(Math.ceil(state.qiShield))} / ${fmt(state.qiShieldMax)}${state.qiShieldBroken ? " · BROKEN" : ""}`;
  }
}
function breakQiShield() {
  if (state.qiShieldBroken) return;
  state.qiShieldBroken = true;
  state.qiShield = 0;
  state.qiShieldStun = 2.5;
  state.qiShieldRegenTime = 8;
  showCombatMessage("QI SHIELD BROKEN · STUN 2.5s · 1.75× DAMAGE");
  $("qiShieldWrap")?.classList.add("shield-broken");
  renderQiShield();
}
function applyQiDamage(damage) {
  let applied = damage;
  if (qiShieldEnabled() && state.qiShieldMax > 0) {
    if (state.qiShieldBroken) applied *= 1.75;
    else {
      const absorbed = Math.min(state.qiShield, applied);
      state.qiShield -= absorbed;
      applied -= absorbed;
      if (state.qiShield <= 0) breakQiShield();
    }
  }
  state.enemyHp -= applied;
  renderQiShield();
  return applied;
}
function toggleBattleSpeed() {
  state.battleSpeed = state.battleSpeed === 2 ? 1 : 2;
  persistFullSave();
  const speedButton = $("speedBtn");
  if (speedButton) speedButton.textContent = `SPEED: ${state.battleSpeed}X`;
  toast(`Battle speed ${state.battleSpeed}X`);
}
function attack() {
  if (!state.battleActive) return;
  const target = state.enemySerial,
    hero = $("hero"),
    enemy = $("enemy");
  hero.classList.remove("attacking");
  enemy.classList.remove("struck");
  void hero.offsetWidth;
  hero.classList.add("attacking");
  enemy.classList.add("struck");
  setTimeout(() => {
    hero.classList.remove("attacking");
    enemy.classList.remove("struck");
  }, 190);
  if (target !== state.enemySerial) return;
  const crit = Math.random() < critStats().chance / 100,
    dmg =
      totalAtk() *
      (0.65 + Math.random() * 0.55) *
      (crit ? critStats().damage / 100 : 1);
  applyQiDamage(dmg);
  spawnImpactSpark(crit);
  state.charge = Math.min(100, state.charge + 3.4);
  hitFloat((crit ? "CRIT! " : "") + fmt(dmg), crit);
  if (state.enemyHp <= 0) enemyDefeated();
}
function castPetSkill() {
  const pet = state.ownedPets.find((owned) => owned.index === state.activePet);
  if (!state.battleActive || !pet || state.petSkillCooldown > 0) return;
  const target = state.enemySerial;
  const skill = petSkillStats[pet.index] || petSkillStats[0];
  const starBonus = 1 + ((pet.stars || 1) - 1) * 0.12;
  const crit = Math.random() < critStats().chance / 100;
  const damage = totalAtk() * skill.multiplier * starBonus *
    meridianBonus(4, 0.12) *
    (crit ? critStats().damage / 100 : 1);
  applyQiDamage(damage);
  state.petSkillCooldown = skill.cooldown;

  const companion = $("petCompanion");
  companion.classList.remove("skill-cast");
  void companion.offsetWidth;
  companion.classList.add("skill-cast");
  setTimeout(() => companion.classList.remove("skill-cast"), 500);

  const healing = Math.min(maxHp() - state.heroHp, maxHp() * skill.heal);
  if (healing > 0) {
    state.heroHp += healing;
    hitFloat("+" + fmt(healing), false, "player");
  }
  hitFloat(`${petData[pet.index][2]} · ${fmt(damage)}`, crit);
  spawnImpactSpark(crit);
  showCombatMessage(`${petData[pet.index][0]} used ${petData[pet.index][2]}!`);
  if (state.enemySerial === target && state.enemyHp <= 0) enemyDefeated();
}
function castArt(i) {
  if (
    !state.battleActive ||
    !state.equippedArts.includes(i) ||
    state.artCooldowns[i] > 0
  )
    return;
  const target = state.enemySerial,
    a = artsData[i],
    partner = artsData.findIndex((x) => x[0] === a[6]),
    combo = state.lastArt === partner && Date.now() - state.lastArtAt < 8000;
  state.comboHits = combo ? state.comboHits + 1 : 0;
  const masteryTier = Math.min(8, Math.floor(state.mastery[i] / 100)),
    comboBonus = combo ? 1 + Math.min(0.6, state.comboHits * 0.1) : 1,
    perkBonus = state.artPerks[i] === 0 ? 1.1 : 1,
    crit = Math.random() < critStats().chance / 100,
    damage =
      a[2] *
      a[3] *
      0.22 *
      (1 + (masteryTier + 1) * 0.05) *
      perkBonus *
      (1 + state.perks[2] * 0.05) *
      comboBonus *
      (crit ? critStats().damage / 100 : 1);
  applyQiDamage(damage);
  state.charge = Math.min(
    100,
    state.charge +
      Math.min(12, 2 + a[3] * 0.35) * (state.artPerks[i] === 1 ? 1.2 : 1),
  );
  state.artCooldowns[i] = a[4];
  state.lastArt = i;
  state.lastArtAt = Date.now();
  addDailyProgress(1);
  addGuidedProgress("arts");
  addAchievementProgress("arts");
  const banner = $("banner"),
    slash = $("slash");
  banner.textContent = (combo ? "COMBO · " : "") + a[0].toUpperCase();
  banner.classList.remove("show");
  void banner.offsetWidth;
  banner.classList.add("show");
  slash.classList.remove("play");
  void slash.offsetWidth;
  slash.classList.add("play");
  $("arena").classList.add("burst");
  setTimeout(() => $("arena").classList.remove("burst"), 300);
  createArtVfx(i);
  triggerCombatImpact(crit);
  playSfx("art");
  hitFloat(
    (combo ? "COMBO! " : "") + (crit ? "CRIT! " : "") + fmt(damage),
    crit || combo,
  );
  if (state.enemyHp <= 0) enemyDefeated();
}
function enemyDefeated() {
  if (state.trial) {
    if (state.trial.dungeon !== undefined) finishDungeon(true);
    else finishTrial(true);
    return;
  }
  const boss = state.stage === 50;
  state.kills++;
  addDailyProgress(0);
  addGuidedProgress("foes");
  addAchievementProgress("foes");
  state.silver += Math.floor(
    (18 + state.zone * 8 + state.stage * 3) *
      (1 + gearBonus("silver") / 100) *
      (1 + state.perks[5] * 0.05),
  );
  // Qi is gained passively through Qi Flow and quest rewards, not enemy defeats.
  state.artShards += Math.random() < 0.07 * (1 + state.perks[5] * 0.05) ? 1 : 0;
  state.mastery.forEach((v, i) => {
    if (state.unlockedArts.includes(i))
      state.mastery[i] = Math.min(899, v + (1 + state.perks[1] * 0.05));
  });
  state.methodMastery[state.method] = Math.min(
    899,
    state.methodMastery[state.method] + (1 + state.perks[1] * 0.05),
  );
  if (boss) {
    state.heroHp = maxHp();
    state.gold += Math.floor((100 + state.zone * 20) / 10);
    addGuidedProgress("bosses");
    addGuidedProgress("zones");
    addAchievementProgress("zones");
    const clearedZone = state.zone;
    state.highestClearedZone = Math.max(state.highestClearedZone, clearedZone);
    state.zone++;
    state.highestClearedStage = 0;
    state.stage = 1;
    state.realmBoss = true;
    state.refineShards += 3;
    $("bossClock").classList.add("hidden");
    $("combatState").textContent = "AUTO-BATTLE";
    const clearedPalette = zonePalettes[Math.floor((clearedZone - 1) / 10) % zonePalettes.length];
    showZoneBanner("ZONE CLEARED", `ZONE ${clearedZone} · ${clearedPalette[3]}`, "victory");
    playSfx("breakthrough");
    toast(`Zone ${state.zone - 1} boss defeated! +3 Refine Shards`);
  } else if (state.stage < 49) {
    state.highestClearedStage = Math.max(state.highestClearedStage, state.stage);
    state.stage++;
    state.heroHp = maxHp();
  } else {
    state.highestClearedStage = Math.max(state.highestClearedStage, 49);
    state.heroHp = maxHp();
    showCombatMessage("STAGE 49 CLEARED · BOSS GATE OPEN");
  }
  if (state.stage === 49) $("fightBoss").style.display = "inline-block";
  spawnEnemy();
  updateHud();
}
function castUltimate(combo = false, notify = false) {
  if (!state.battleActive) return;
  if (combo && state.sovereignComboCooldown > 0) {
    if (notify) toast(`Sovereign Combo ready in ${state.sovereignComboCooldown.toFixed(1)}s`);
    return;
  }
  if (!combo && state.charge < 100) return toast("Ultimate is still charging");
  if (combo) {
    state.sovereignComboCooldown = SOVEREIGN_COMBO_COOLDOWN;
    persistFullSave();
  } else state.charge = 0;
  const b = $("banner"),
    slash = $("slash");
  b.textContent = combo ? "SOVEREIGN COMBO" : "ABYSSAL ULTIMATE";
  b.classList.remove("show");
  void b.offsetWidth;
  b.classList.add("show");
  slash.classList.remove("play");
  void slash.offsetWidth;
  slash.classList.add("play");
  $("arena").classList.add("burst");
  setTimeout(() => $("arena").classList.remove("burst"), 450);
  const equippedArtBonus = state.equippedArts.reduce((sum, i) => sum + artsData[i][2] * artsData[i][3] * 0.012, 0);
  const ultimateDamage = totalAtk() * (combo ? 5 : 8) * (1 + equippedArtBonus / Math.max(1, totalAtk())) * (combo ? meridianBonus(5, 0.15) : 1) * meridianBonus(0, 0.1);
  applyQiDamage(ultimateDamage);
  triggerCombatImpact(true);
  playSfx("art");
  spawnImpactSpark(true);
  b.textContent = combo ? "SOVEREIGN COMBO · EQUIPPED ARTS" : "ABYSSAL ULTIMATE · EQUIPPED ARTS";
  hitFloat((combo ? "SOVEREIGN COMBO " : "ULTIMATE ") + fmt(ultimateDamage), true);
  if (state.enemyHp <= 0) enemyDefeated();
  updateHud();
}
function autoCastUltimateOrCombo() {
  if (!state.auto || !state.battleActive) return;
  const comboEquipped = state.equippedArts.length === 4 && new Set(state.equippedArts).size === 4;
  if (comboEquipped) {
    if (state.sovereignComboCooldown <= 0) castUltimate(true);
  } else if (state.charge >= 100) castUltimate();
}
function toggleAuto() {
  state.auto = !state.auto;
  state.comboMode = state.auto ? "auto" : "off";
  persistFullSave();
  updateHud();
  toast(`Auto-cast and combo automation ${state.auto ? "enabled" : "disabled"}`);
}
function triggerUltimateOrCombo() {
  if (!state.battleActive) return toast("Battle is paused");
  if (state.equippedArts.length === 4 && new Set(state.equippedArts).size === 4) {
    castUltimate(true, true);
    return;
  }
  castUltimate();
}
function toggleBattle() {
  state.battleActive = !state.battleActive;
  attackElapsed = 0;
  enemyAttackElapsed = 0;
  $("combatState").textContent = state.battleActive
    ? state.trial
      ? state.trial.dungeon !== undefined
        ? "DUNGEON BATTLE"
        : `SPIRE · FLOOR ${state.trial.floor}`
      : state.stage === 50
        ? "BOSS"
        : "AUTO-BATTLE"
    : "BATTLE PAUSED";
  updateHud();
  toast(state.battleActive ? "Battle resumed" : "Battle paused");
}
function renderNormalEnemyPack() {
  const pack = $("enemyPack");
  const original = $("enemy");
  if (!pack || !original) return;
  // The arena now always presents one opponent, including normal stages.
  pack.classList.remove("normal-pack");
  original.className = "fighter enemy";
  original.style.display = "block";
  pack.innerHTML = "";
  pack.appendChild(original);
  if (state.stage !== 50)
    original.classList.add(`enemy-type-${(state.zone + state.stage - 2) % 5}`);
}
function spawnEnemy() {
  state.enemySerial++;
  state.enemyName =
    state.stage === 50
      ? "Sovereign Shade"
      : ["Ashen Wolf", "Stonefang", "Mist Stalker", "Ember Hound"][
          (state.stage + state.zone - 2) % 4
        ];
  const enemyRealm = Math.floor((state.zone - 1) / 10);
  const enemyRealmMultiplier = Math.pow(2, enemyRealm);
  state.enemyMax = Math.floor(
    (45 + state.zone * 25 + state.stage * 18) *
      state.zone *
      enemyRealmMultiplier *
      (state.stage === 50 ? 2.25 : 1) *
      enemyRebirthMultiplier(),
  );
  state.enemyHp = state.enemyMax;
  state.qiShield = 0;
  state.qiShieldMax = 0;
  state.qiShieldBroken = false;
  state.qiShieldStun = 0;
  state.qiShieldRegenTime = 0;
  setupQiShield();
  $("enemyName").textContent = state.enemyName;
  renderNormalEnemyPack();
  $("enemy").classList.toggle("enemy-boss", state.stage === 50);
  $("bossClock").classList.toggle("hidden", state.stage !== 50);
  if (!state.battleActive) {
    $("combatState").textContent = "BATTLE PAUSED";
  } else if (state.stage === 50) {
    state.bossTime = 30;
    $("combatState").textContent = "BOSS";
  } else {
    $("combatState").textContent = "AUTO-BATTLE";
  }
  updateHud();
}
function fightBoss() {
  if (state.trial) return toast("Finish your current challenge first");
  if (state.stage !== 49) return toast("Boss challenge unlocks at Stage 49");
  if (!state.battleActive) {
    state.battleActive = true;
    attackElapsed = 0;
    enemyAttackElapsed = 0;
  }
  state.stage = 50;
  state.heroHp = maxHp();
  spawnEnemy();
  render();
  playSfx("breakthrough");
  showZoneBanner("BOSS CHALLENGE", "SOVEREIGN SHADE", "boss");
  showCombatMessage("SOVEREIGN SHADE AWAKENS · DEFEAT IT IN 30s");
}
document.querySelectorAll(".nav button").forEach((b) =>
  b.addEventListener("click", () => {
    state.tab = b.dataset.tab;
    render();
  }),
);
spawnEnemy();
buildArenaAtmosphere();
initializeOfflineRewards();
render();
maybeShowOfflineRewards();

setInterval(() => {
  if (document.visibilityState === "hidden") return;
  state.offlineLastSeen = Date.now();
  persistOffline();
}, OFFLINE_TICK_MS);

document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    state.offlineLastSeen = Date.now();
    persistOffline();
    persistFullSave();
    return;
  }
  const before = state.offlinePendingSeconds || 0;
  const elapsed = collectOfflineTime();
  if (elapsed > 0) {
    persistFullSave();
    if (
      state.offlinePendingSeconds >= OFFLINE_READY_SECONDS &&
      before < OFFLINE_READY_SECONDS
    )
      toast("Offline cultivation rewards are ready");
  }
  updateOfflineBadge();
  updateHud();
  if (state.tab === "Cycle") render();
  if (
    state.offlinePendingSeconds >= OFFLINE_AUTO_SHOW_SECONDS &&
    !offlineModalOpen &&
    !$("modalBack").classList.contains("open") &&
    !state.trial
  )
    openOfflineModal();
});
let attackElapsed = 0;
let enemyAttackElapsed = 0;
let heavyDamageArmed = false;
function enemyDamage() {
  if (!state.battleActive) return;
  if (state.qiShieldStun > 0) return;
  const boss = state.stage === 50;
  const enemyBase =
    19 * (1 + 0.005 * state.stage) * Math.pow(1.26, state.zone);
  const enemyRealm = Math.floor((state.zone - 1) / 10);
  const enemyRealmMultiplier = Math.pow(2, enemyRealm);
  const governorBossMultiplier = meridianBonus(0, 0.1);
  const bossBase = boss ? 1.85 : 1;
  const trialFloor = state.trial ? state.trial.floor : 0;
  const trialBase = state.trial
    ? state.trial.dungeon !== undefined
      ? (28 + trialFloor * 9) * Math.pow(1.08, trialFloor - 1)
      : 18 + trialFloor * 6
    : 1;
  const raw = (state.trial
    ? trialBase
    : enemyBase * enemyRealmMultiplier * bossBase * governorBossMultiplier * (0.85 + Math.random() * 0.35)) *
    (state.trial?.dungeon !== undefined
      ? realmMultiplier()
      : state.trial
        ? spireRealmMultiplier(trialFloor) * enemyRebirthMultiplier()
        : enemyRebirthMultiplier());
  const heavy = boss && (state.bossAttackCue || 3.2) < 0.35;
  const mitigated = Math.max(
    1,
    raw * (heavy ? 1.8 : 1) *
      (1 -
        Math.min(0.55, state.perks[4] * 0.05 + (gearBonus("hp") / 100) * 0.25)),
  );
  state.heroHp -= mitigated;
  triggerCombatImpact(heavy);
  playSfx("hit");
  spawnImpactSpark(false, "player");
  flashDamage();
  const heroFighter = $("hero");
  if (heroFighter) {
    heroFighter.classList.remove("hurt");
    void heroFighter.offsetWidth;
    heroFighter.classList.add("hurt");
    setTimeout(() => heroFighter.classList.remove("hurt"), 260);
  }
  hitFloat("-" + fmt(mitigated), false, "player");
  if (state.heroHp <= 0) {
    state.heroHp = maxHp();
    state.stage = 1;
    if (state.trial?.dungeon !== undefined) finishDungeon(false);
    else if (state.trial) finishTrial(false);
    else {
      $("bossClock").classList.add("hidden");
      $("enemy").classList.remove("enemy-boss");
      spawnEnemy();
    }
    showCombatMessage(`Defeated! Returned to Zone ${state.zone} · Stage 1 with full HP.`);
  }
}
setInterval(() => {
  const dt = 0.1 * (state.battleSpeed || 1),
    target = state.enemySerial;
  if (state.qiShieldStun > 0) state.qiShieldStun = Math.max(0, state.qiShieldStun - dt);
  if (state.qiShieldBroken) {
    state.qiShieldRegenTime = Math.max(0, state.qiShieldRegenTime - dt);
    if (state.qiShieldRegenTime <= 0) {
      state.qiShieldBroken = false;
      state.qiShield = state.qiShieldMax;
      state.qiShieldStun = 0;
      $("qiShieldWrap")?.classList.remove("shield-broken");
      showCombatMessage("QI SHIELD RESTORED");
    }
  }
  renderQiShield();
  if (!state.battleActive) {
    state.qi += qiGainPerSecond() * dt;
    updateHud();
    return;
  }
  if (state.trial) {
    state.trial.time -= dt;
    $("bossClock").textContent = Math.max(0, state.trial.time).toFixed(1) + "s";
    if (state.trial.time <= 0) {
      if (state.trial.dungeon !== undefined) finishDungeon(false);
      else finishTrial(false);
      return;
    }
  } else if (state.stage === 50) {
    state.bossTime = (state.bossTime ?? 30) - dt;
    $("bossClock").textContent = Math.max(0, state.bossTime).toFixed(1) + "s";
    if (state.bossTime <= 0) {
      state.stage = 49;
      $("bossClock").classList.add("hidden");
      $("combatState").textContent = "BOSS WITHDREW";
      $("enemy").classList.remove("enemy-boss");
      spawnEnemy();
      toast("Boss escaped. Farming resumes at Stage 49. Try again when ready.");
      render();
      return;
    }
  }
  state.artCooldowns = state.artCooldowns.map((cd) => Math.max(0, cd - dt));
  state.sovereignComboCooldown = Math.max(0, state.sovereignComboCooldown - dt);
  const deployedPet = state.activePet !== null && state.ownedPets.some((pet) => pet.index === state.activePet);
  if (deployedPet) {
    state.petSkillCooldown = Math.max(0, state.petSkillCooldown - dt);
    if (state.petSkillCooldown <= 0) castPetSkill();
  } else state.petSkillCooldown = 0;
  state.qi += qiGainPerSecond() * dt;
  autoCastUltimateOrCombo();
  if (state.auto && state.enemySerial === target) {
    for (const i of state.equippedArts) {
      if (state.enemySerial !== target) break;
      if (state.artCooldowns[i] <= 0) castArt(i);
    }
  }
  const boss = state.stage === 50;
  if (boss) {
    state.bossAttackCue = (state.bossAttackCue || 3.2) - dt;
    if (state.bossAttackCue <= 1.15 && state.bossAttackCue > 0.85) {
      if (!$("arena").classList.contains("heavy-telegraph")) $("arena").classList.add("heavy-telegraph");
      showCombatMessage("HEAVY ATTACK!");
    }
    if (state.bossAttackCue <= 0) {
      $("arena").classList.remove("heavy-telegraph");
      state.bossAttackCue = 3.2;
    }
  } else $("arena").classList.remove("heavy-telegraph");
  if (state.enemySerial !== target) attackElapsed = 0;
  else {
    attackElapsed += dt * 1000;
    let hits = 0;
    while (attackElapsed >= attackInterval() && hits < 4) {
      attackElapsed -= attackInterval();
      attack();
      hits++;
      if (state.enemySerial !== target) {
        attackElapsed = 0;
        break;
      }
    }
  }
  enemyAttackElapsed += dt * 1000;
  const zoneEnemyInterval = Math.max(700, 1500 - Math.max(0, state.zone - 1) * 12);
  const enemyInterval = state.trial ? 1200 : state.stage === 50 ? 900 : zoneEnemyInterval;
  if (enemyAttackElapsed >= enemyInterval) {
    enemyAttackElapsed -= enemyInterval;
    enemyDamage();
  }
  if (Math.random() < 0.024) state.heroHp = Math.min(maxHp(), state.heroHp + 8);
  updateHud();
}, 100);
setInterval(() => {
  updateHud();
  if (state.tab === "Training") return;
}, 1000);
function guidedQuestData() {
  ensureDaily();
  return guidedQuestForStep(state.daily.guidedStep);
}
function summon(count) {
  if (count === 10 && state.summonTickets < 10 && state.gold < 1000) return toast("Need 10 Tickets or 1,000 Gold");
  const ticketCost = Math.min(count, state.summonTickets);
  const goldCost = (count - ticketCost) * 100;
  if (ticketCost < count && state.gold < goldCost) return toast("Not enough Gold or Tickets");

  state.summonTickets -= ticketCost;
  state.gold -= goldCost;
  addAchievementProgress("summons", count);
  const rarities = ["Common", "Fine", "Rare", "Exalted", "Epic", "Mythic", "Divine", "Celestial"];
  const results = [];
  for (let n = 0; n < count; n++) {
    gainSummonExp();
    const roll = Math.random() * 100;
    const levelBonus = state.summonLevel - 1;
    let idx = 0;
    if (roll >= 99.5 - levelBonus * 0.3) idx = 7;
    else if (roll >= 97 - levelBonus * 0.8) idx = 6;
    else if (roll >= 93 - levelBonus * 0.8) idx = 5;
    else if (roll >= 88 - levelBonus * 0.8) idx = 4;
    else if (roll >= 76 - levelBonus * 1.5) idx = 3;
    else if (roll >= 64 - levelBonus * 1.5) idx = 2;
    else if (roll >= 34 - levelBonus) idx = 1;
    const rarity = rarities[idx];
    if (Math.random() < 0.38) {
      const petIndex = Math.min(petData.length - 1, idx + (Math.random() < 0.25 ? 1 : 0));
      addOwnedPet(petIndex);
      results.push(petData[petIndex][0]);
    } else {
      const slots = ["Weapon", "Head", "Body", "Cape", "Aura", "Ring"];
      const slot = slots[Math.floor(Math.random() * slots.length)];
      const ownedBonus = Math.round((idx + 1) * 2.5);
      const g = { id: Date.now() + n, slot, rarity, name: `${rarity} ${slot} Relic`, stars: 1, ownedBonus, equippedBonus: Math.max(1, ownedBonus), bonus: ownedBonus, bonusType: slot === "Weapon" ? "atk" : slot === "Ring" ? "silver" : "hp", refineLevel: 0, equipped: false };
      addOwnedEquipment(g);
      addGuidedProgress("equipment");
      results.push(g.name);
    }
  }
  render();
  playSfx("summon");
  toast(count === 1 ? `Summoned ${results[0]}` : `Summon ×${count} complete · ${results.length} items`);
  if (count === 10) showSummonReveal(results);
}
function showSummonReveal(results) {
  offlineModalOpen = false;
  const rarities = ["Common", "Fine", "Rare", "Exalted", "Epic", "Mythic", "Divine", "Celestial"];
  const cards = results.map((name, index) => {
    const rarity = name.match(/^(Common|Fine|Rare|Exalted|Epic|Mythic|Divine|Celestial)\b/)?.[1] || rarities[Math.min(rarities.length - 1, Math.max(0, index % 3))];
    return `<button class="summon-reveal-card rarity-${rarity.toLowerCase()}" style="--reveal-delay:${index * 55}ms"><span>${rarity}</span><b>${name}</b></button>`;
  }).join("");
  $("modal").innerHTML = `<div class="summon-reveal"><button class="summon-close" onclick="closeModal()" aria-label="Close summon results">×</button><div class="summon-heading"><small>CELESTIAL CONSECRATION</small><h2>10× Summon</h2></div><div class="summon-grid">${cards}</div><button class="summon-tap-close" onclick="closeModal()">Tap to close</button></div>`;
  $("modalBack").classList.add("open");
}
function equipPet(index) {
  if (index === -1) {
    state.activePet = null;
    state.petSkillCooldown = 0;
    persistPets(); render(); toast("Spirit Pet removed"); return;
  }
  const pet = state.ownedPets.find(p => p.index === index);
  if (!pet) return toast("Spirit Pet not owned");
  state.activePet = index;
  state.petSkillCooldown = 0;
  persistPets(); render(); toast(`${petData[index][0]} is now fighting beside you`);
}
function upgradePet(index) { return equipPet(index); }
function autoEquipPet() { if (!state.ownedPets.length) return toast("No Spirit Pets owned"); const pet = state.ownedPets.sort((a, b) => b.index - a.index || b.stars - a.stars)[0]; state.activePet = pet.index; state.petSkillCooldown = 0; render(); toast(`${petData[pet.index][0]} auto-equipped`); }
function addOwnedPet(index) {
  normalizeOwnedPets();
  let pet = state.ownedPets.find(p => p.index === index);
  if (!pet) {
    pet = normalizePet({ index, count: 0, stars: 1, ownedBonus: (index + 1) * 0.5, deployedBonus: (index + 1) * 0.75 });
    state.ownedPets.push(pet);
  }
  pet.count++;
  pet.stars = petStarsFromCount(pet.count);
  const effectKey = petData[index]?.[4] || "ATK";
  pet.ownedEffect = `${effectKey} +${petBonusValue(pet, false).toFixed(1)}%`;
  pet.deployedEffect = `${effectKey} +${petBonusValue(pet, true).toFixed(1)}%`;
  addGuidedProgress("pets");
  persistPets();
  return pet;
}
function addOwnedEquipment(gear) {
  const duplicate = state.ownedGear.find(g =>
    g.slot === gear.slot && g.rarity === gear.rarity && g.name === gear.name
  );
  if (duplicate) {
    duplicate.stars = Math.min(4, (duplicate.stars || 1) + 1);
    const baseOwned = duplicate.ownedBonus ?? duplicate.bonus ?? gear.ownedBonus ?? 0;
    duplicate.ownedBonus = baseOwned + (gear.ownedBonus || 0);
    duplicate.equippedBonus = duplicate.equippedBonus ?? duplicate.bonus ?? duplicate.ownedBonus;
    duplicate.bonus = duplicate.ownedBonus + duplicate.equippedBonus;
    state.gearOwned[gear.rarity] = (state.gearOwned[gear.rarity] || 0) + 1;
    return false;
  }
  gear.ownedBonus = gear.ownedBonus ?? gear.bonus ?? 0;
  gear.equippedBonus = gear.equippedBonus ?? gear.bonus ?? gear.ownedBonus;
  gear.bonus = gear.ownedBonus + gear.equippedBonus;
  gear.refineLevel = gear.refineLevel || 0;
  state.ownedGear.push(gear);
  state.gearOwned[gear.rarity] = (state.gearOwned[gear.rarity] || 0) + 1;
  return true;
}
function summonEquipment(count) {
  if (count === 10 && state.equipmentTickets < 10 && state.gold < 1000)
    return toast("Need 10 Equipment Tickets or 1,000 Gold");
  const ticketCost = Math.min(count, state.equipmentTickets);
  const goldCost = (count - ticketCost) * 100;
  if (ticketCost < count && state.gold < goldCost)
    return toast("Not enough Equipment Tickets or Gold");

  state.equipmentTickets -= ticketCost;
  state.gold -= goldCost;
  addAchievementProgress("summons", count);
  addGuidedProgress("equipment", count);
  const rarities = ["Common", "Fine", "Rare", "Exalted", "Epic", "Mythic", "Divine", "Celestial"];
  const slots = ["Weapon", "Head", "Body", "Cape", "Aura", "Ring"];
  const results = [];

  for (let n = 0; n < count; n++) {
    gainSummonExp();
    const roll = Math.random() * 100;
    const levelBonus = state.summonLevel - 1;
    const idx =
      roll >= 99.5 - levelBonus * 0.3 ? 7 :
      roll >= 97 - levelBonus * 0.8 ? 6 :
      roll >= 93 - levelBonus * 0.8 ? 5 :
      roll >= 88 - levelBonus * 0.8 ? 4 :
      roll >= 76 - levelBonus * 1.5 ? 3 :
      roll >= 64 - levelBonus * 1.5 ? 2 :
      roll >= 34 - levelBonus ? 1 : 0;
    const rarity = rarities[idx];
    const slot = slots[Math.floor(Math.random() * slots.length)];
    const ownedBonus = Math.round((idx + 1) * 2.5);
    const gear = {
      id: Date.now() + n,
      slot,
      rarity,
      name: `${rarity} ${slot} Relic`,
      stars: 1,
      ownedBonus,
      equippedBonus: Math.max(1, ownedBonus),
      bonus: ownedBonus,
      bonusType: slot === "Weapon" ? "atk" : slot === "Ring" ? "silver" : "hp",
      refineLevel: 0,
      equipped: false,
    };
    addOwnedEquipment(gear);
    results.push(gear.name);
  }

  render();
  toast(count === 1 ? `Summoned ${results[0]}` : `Summon ×${count} complete · ${results.length} relics`);
}
function summonPets(count) {
  if (count === 10 && state.petTickets < 10 && state.gold < 1000)
    return toast("Need 10 Pet Tickets or 1,000 Gold");
  const ticketCost = Math.min(count, state.petTickets);
  const goldCost = (count - ticketCost) * 100;
  if (ticketCost < count && state.gold < goldCost)
    return toast("Not enough Pet Tickets or Gold");

  state.petTickets -= ticketCost;
  state.gold -= goldCost;
  addAchievementProgress("summons", count);
  addGuidedProgress("pets", count);
  const results = [];
  for (let n = 0; n < count; n++) {
    gainSummonExp();
    const petIndex = Math.floor(Math.random() * petData.length);
    addOwnedPet(petIndex);
    results.push(petData[petIndex][0]);
  }

  render();
  toast(count === 1 ? `Summoned ${results[0]}` : `Summon ×${count} complete · ${results.length} pets`);
}