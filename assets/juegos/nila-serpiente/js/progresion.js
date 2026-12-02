(function (global) {
  "use strict";

  const SAVE_KEY = "nila-rpg-save";
  const SAVE_VERSION = 1;
  const MAX_LEVEL = 10;
  const MAX_REGION = 10;
  const DAILY_COIN_CAP = 60;
  const XP_THRESHOLDS = [0, 100, 240, 420, 650, 920, 1230, 1570, 1940, 2340];
  const RANKS = [
    "Serpiente novata", "Exploradora", "Guardiana del bosque", "Cazatesoros",
    "Serpiente veterana", "Protectora de Eldoria", "Maestra elemental",
    "Guardiana ancestral", "Heroína de Eldoria", "Leyenda de Eldoria"
  ];
  const SHOP_ITEMS = {
    vitality: { name: "Poción de vitalidad", price: 100, description: "Recupera una vida durante la región.", icon: "vitality", unique: false },
    haste: { name: "Esencia de rapidez", price: 150, description: "Reduce el intervalo de movimiento durante 12 segundos.", icon: "haste", unique: false },
    shield: { name: "Escudo rúnico", price: 200, description: "Absorbe un impacto durante la región.", icon: "escudo", unique: false },
    amulet: { name: "Amuleto recolector", price: 250, description: "Atrae monedas desde una casilla de distancia.", icon: "amulet", unique: true }
  };
  const UPGRADES = {
    speed: { name: "Velocidad controlada", description: "Reduce ligeramente el intervalo base.", prices: [120, 180, 260], max: 3 },
    resistance: { name: "Resistencia", description: "Aumenta la protección temporal tras recibir daño.", prices: [110, 170, 240], max: 3 },
    fortune: { name: "Fortuna", description: "Aumenta moderadamente las monedas obtenidas.", prices: [130, 200, 280], max: 3 },
    gathering: { name: "Recolección", description: "Amplía el alcance para recoger monedas.", prices: [100, 160, 230], max: 3 },
    recovery: { name: "Recuperación", description: "Mejora la curación de las pociones de vitalidad.", prices: [120, 190, 270], max: 3 }
  };
  const RUNES = {
    life: { name: "Runa de vida", description: "Evita la primera pérdida de vida de cada intento.", icon: "rune-life" },
    forest: { name: "Runa del bosque", description: "Reduce de 3 a 1 el daño de los hongos.", icon: "rune-forest" },
    time: { name: "Runa del tiempo", description: "Al recoger una runa dorada, ralentiza el juego brevemente.", icon: "rune-time" },
    fortune: { name: "Runa de fortuna", description: "Aumenta moderadamente las monedas obtenidas.", icon: "rune-fortune" },
    protection: { name: "Runa de protección", description: "Inicia cada región con un escudo contra un impacto.", icon: "rune-protection" },
    vision: { name: "Runa de visión", description: "Amplía el campo visible en las regiones con niebla.", icon: "rune-vision" }
  };
  const REGION_REWARDS = [
    { coins: 35, xp: 70 }, { coins: 40, xp: 80 }, { coins: 45, xp: 90 },
    { coins: 45, xp: 95 }, { coins: 50, xp: 100 }, { coins: 50, xp: 110 },
    { coins: 55, xp: 115 }, { coins: 55, xp: 120 }, { coins: 60, xp: 130 },
    { coins: 70, xp: 150 }
  ];
  const REGION_MISSIONS = [
    { secondary: { type: "food", target: 15, label: "Recolecta 15 frutos." }, special: { type: "relic", target: 1, label: "Encuentra una runa dorada.", rune: "forest" } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "noDamage", target: 1, label: "Completa el bosque sin perder vidas." } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "noDamage", target: 1, label: "Completa el Jardín Lunar sin perder vidas." } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "fast", target: 1, label: "Completa la región en menos de 600 pasos." } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "noDamage", target: 1, label: "Termina sin perder vidas." } },
    { secondary: { type: "food", target: 15, label: "Recolecta 15 frutos." }, special: { type: "relic", target: 1, label: "Encuentra una runa dorada.", rune: "time" } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "noPoison", target: 1, label: "Evita todos los hongos venenosos." } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "power", target: 1, label: "Recoge un objeto mágico." } },
    { secondary: { type: "food", target: 12, label: "Recolecta 12 frutos." }, special: { type: "noDamage", target: 1, label: "Completa la región sin perder vidas." } },
    { secondary: { type: "food", target: 15, label: "Recolecta 15 frutos." }, special: { type: "noDamage", target: 1, label: "Derrota al Archimago sin perder vidas.", rune: "protection" } }
  ];
  const DAILY_CHALLENGES = [
    { id: "coins", type: "coins", target: 8, name: "Bolsa de Eldoria", description: "Recoge 8 monedas.", coins: 35, xp: 35 },
    { id: "fruit", type: "food", target: 20, name: "Cosecha abundante", description: "Recolecta 20 frutos.", coins: 30, xp: 40 },
    { id: "region", type: "region", target: 1, name: "Exploración diaria", description: "Completa una región.", coins: 40, xp: 45 },
    { id: "stars", type: "stars", target: 1, name: "Brillo de Eldoria", description: "Consigue al menos dos estrellas en una región.", coins: 40, xp: 45 },
    { id: "untouched", type: "noDamage", target: 1, name: "Paso ligero", description: "Completa una región sin perder vidas.", coins: 45, xp: 50 }
  ];
  const LEVEL_REWARDS = {
    2: { type: "upgrade", id: "speed", label: "Velocidad controlada +1" },
    3: { type: "rune", id: "forest", label: "Runa del bosque" },
    4: { type: "coins", amount: 40, label: "40 monedas" },
    5: { type: "skin", id: "moonlit", label: "Apariencia Luz de luna" },
    6: { type: "slots", amount: 2, label: "Segunda ranura de runa" },
    7: { type: "item", id: "haste", amount: 1, label: "Esencia de rapidez" },
    8: { type: "upgrade", id: "resistance", label: "Resistencia +1" },
    9: { type: "skin", id: "golden", label: "Apariencia Dorada" },
    10: { type: "rune", id: "protection", label: "Runa de protección legendaria" }
  };
  const LEVEL_REWARD_CLAIMS = Object.keys(LEVEL_REWARDS).map(Number);
  const LEGACY_KEYS = ["snake-progreso", "snake-desbloqueado", "snake-record", "snake-nivel", "snake-dif"];
  let storageError = "";
  let futureSave = false;

  function reportStorageError(action, error) {
    storageError = "No se pudo " + action + " en el almacenamiento local.";
    console.warn(storageError, error);
    if (typeof global.dispatchEvent === "function" && typeof global.CustomEvent === "function")
      global.dispatchEvent(new global.CustomEvent("nila:storage-error", { detail: { message: storageError } }));
  }

  function readStored(key) {
    try { return global.localStorage.getItem(key); }
    catch (error) { reportStorageError("leer datos", error); return null; }
  }

  function writeStored(key, value) {
    try { global.localStorage.setItem(key, value); return true; }
    catch (error) { reportStorageError("guardar datos", error); return false; }
  }

  function removeStored(key) {
    try { global.localStorage.removeItem(key); return true; }
    catch (error) { reportStorageError("borrar datos", error); return false; }
  }

  function backupCorrupt(key, raw) {
    const backupKey = key + ".corrupt-backup";
    if (readStored(backupKey) === null) writeStored(backupKey, raw);
  }

  function finiteInt(value, fallback, min, max) {
    const n = Number(value);
    return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.floor(n))) : fallback;
  }

  function regionNumber(value) {
    const region = Number(value);
    return Number.isInteger(region) && region >= 1 && region <= MAX_REGION ? region : 0;
  }

  function dateKey(date) {
    return date.getFullYear() + "-" + String(date.getMonth() + 1).padStart(2, "0") + "-" +
      String(date.getDate()).padStart(2, "0");
  }

  function challengeForDate(date) {
    let hash = 0;
    for (const char of date) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return DAILY_CHALLENGES[hash % DAILY_CHALLENGES.length];
  }

  function defaultProfile() {
    return {
      version: SAVE_VERSION, coins: 0, xp: 0, level: 1, unlockedRegion: 1, currentRegion: 1, record: 0,
      stars: {}, bestTicks: {}, completedRegions: [], claimedRewards: [], claimedLevelRewards: [],
      upgrades: { speed: 0, resistance: 0, fortune: 0, gathering: 0, recovery: 0 },
      items: { vitality: 0, haste: 0, shield: 0, amulet: 0 },
      runes: [], equippedRunes: [null], runeSlots: 1,
      cosmetics: { owned: ["classic"], active: "classic" },
      missionResults: {},
      daily: { date: "", id: "", progress: 0, claimed: false, claimedDates: [] },
      dailyCoinDate: "", dailyCoins: 0,
      stats: { foods: 0, coins: 0, livesLost: 0, runesFound: 0, regionsCompleted: 0 },
      settings: { music: true, vibration: true, sound: true, difficulty: 1 },
      legacy: { achievements: [], runes: 0, mushrooms: 0, music: true, vibration: true, times: {} }
    };
  }

  function validObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function sanitizeProfile(source) {
    const base = defaultProfile();
    if (!validObject(source)) return base;
    base.coins = finiteInt(source.coins, 0, 0, 10000000);
    base.xp = finiteInt(source.xp, 0, 0, 1000000000);
    base.level = finiteInt(source.level, 1, 1, MAX_LEVEL);
    base.unlockedRegion = finiteInt(source.unlockedRegion, 1, 1, MAX_REGION);
    base.currentRegion = finiteInt(source.currentRegion, 1, 1, MAX_REGION);
    base.record = finiteInt(source.record, 0, 0, 10000000);
    if (validObject(source.stars)) Object.keys(source.stars).forEach(key => {
      const region = regionNumber(key);
      if (region) base.stars[region] = finiteInt(source.stars[key], 0, 0, 3);
    });
    if (validObject(source.bestTicks)) Object.keys(source.bestTicks).forEach(key => {
      const region = regionNumber(key);
      if (region) base.bestTicks[region] = finiteInt(source.bestTicks[key], 0, 0, 10000000);
    });
    base.completedRegions = Array.isArray(source.completedRegions)
      ? [...new Set(source.completedRegions.map(regionNumber).filter(Boolean))] : [];
    base.claimedRewards = Array.isArray(source.claimedRewards)
      ? [...new Set(source.claimedRewards.filter(v => typeof v === "string").slice(-500))] : [];
    base.claimedLevelRewards = Array.isArray(source.claimedLevelRewards)
      ? [...new Set(source.claimedLevelRewards.map(Number).filter(v => Number.isInteger(v) && LEVEL_REWARD_CLAIMS.includes(v)))] : [];
    if (validObject(source.upgrades)) Object.keys(base.upgrades).forEach(id => {
      base.upgrades[id] = finiteInt(source.upgrades[id], 0, 0, UPGRADES[id].max);
    });
    if (validObject(source.items)) Object.keys(base.items).forEach(id => {
      base.items[id] = finiteInt(source.items[id], 0, 0, 999);
    });
    base.runes = Array.isArray(source.runes)
      ? [...new Set(source.runes.filter(id => Object.hasOwn(RUNES, id)))].slice(0, Object.keys(RUNES).length) : [];
    base.runeSlots = finiteInt(source.runeSlots, 1, 1, 2);
    base.equippedRunes = Array.isArray(source.equippedRunes)
      ? source.equippedRunes.slice(0, base.runeSlots).map(id => base.runes.includes(id) ? id : null) : [null];
    while (base.equippedRunes.length < base.runeSlots) base.equippedRunes.push(null);
    base.equippedRunes = base.equippedRunes.map((id, index, list) =>
      id && list.indexOf(id) !== index ? null : id);
    if (validObject(source.cosmetics)) {
      base.cosmetics.owned = Array.isArray(source.cosmetics.owned)
        ? [...new Set(["classic", ...source.cosmetics.owned.filter(id => id === "moonlit" || id === "golden")])] : ["classic"];
      base.cosmetics.active = base.cosmetics.owned.includes(source.cosmetics.active) ? source.cosmetics.active : "classic";
    }
    if (validObject(source.missionResults)) Object.keys(source.missionResults).forEach(key => {
      const region = regionNumber(key);
      if (region && validObject(source.missionResults[key]))
        base.missionResults[region] = { secondary: !!source.missionResults[key].secondary, special: !!source.missionResults[key].special };
    });
    if (validObject(source.daily)) {
      base.daily.date = typeof source.daily.date === "string" ? source.daily.date.slice(0, 10) : "";
      base.daily.id = typeof source.daily.id === "string" ? source.daily.id : "";
      base.daily.progress = finiteInt(source.daily.progress, 0, 0, 100000);
      base.daily.claimed = !!source.daily.claimed;
      base.daily.claimedDates = Array.isArray(source.daily.claimedDates)
        ? [...new Set(source.daily.claimedDates.filter(v => typeof v === "string").slice(-90))] : [];
    }
    base.dailyCoinDate = typeof source.dailyCoinDate === "string" ? source.dailyCoinDate.slice(0, 10) : "";
    base.dailyCoins = finiteInt(source.dailyCoins, 0, 0, DAILY_COIN_CAP);
    if (validObject(source.stats)) Object.keys(base.stats).forEach(id => {
      base.stats[id] = finiteInt(source.stats[id], 0, 0, 100000000);
    });
    if (validObject(source.settings)) {
      base.settings.music = source.settings.music !== false;
      base.settings.vibration = source.settings.vibration !== false;
      base.settings.sound = source.settings.sound !== false;
      base.settings.difficulty = finiteInt(source.settings.difficulty, 1, 0, 2);
    }
    if (validObject(source.legacy)) {
      base.legacy.achievements = Array.isArray(source.legacy.achievements)
        ? [...new Set(source.legacy.achievements.filter(v => typeof v === "string"))] : [];
      base.legacy.runes = finiteInt(source.legacy.runes, 0, 0, 100000);
      base.legacy.mushrooms = finiteInt(source.legacy.mushrooms, 0, 0, 100000);
      base.legacy.music = source.legacy.music !== false;
      base.legacy.vibration = source.legacy.vibration !== false;
      if (validObject(source.legacy.times)) Object.keys(source.legacy.times).forEach(key => {
        const region = regionNumber(key);
        if (region) base.legacy.times[region] = finiteInt(source.legacy.times[key], 0, 0, 10000000);
      });
    }
    base.level = levelFromXP(base.xp);
    base.unlockedRegion = Math.max(base.unlockedRegion, ...base.completedRegions.map(region => Math.min(MAX_REGION, region + 1)));
    base.unlockedRegion = Math.min(MAX_REGION, base.unlockedRegion);
    base.currentRegion = Math.min(base.currentRegion, base.unlockedRegion);
    return base;
  }

  function levelFromXP(xp) {
    let level = 1;
    for (let index = 1; index < XP_THRESHOLDS.length; index++)
      if (xp >= XP_THRESHOLDS[index]) level = index + 1;
    return level;
  }

  function legacyProfile() {
    const profile = defaultProfile();
    let oldProgress = {};
    const rawProgress = readStored("snake-progreso");
    if (rawProgress !== null) {
      try {
        oldProgress = JSON.parse(rawProgress);
        if (!validObject(oldProgress)) {
          backupCorrupt("snake-progreso", rawProgress);
          reportStorageError("validar el progreso anterior", new Error("Formato de progreso no válido"));
          oldProgress = {};
        }
      }
      catch (error) { backupCorrupt("snake-progreso", rawProgress); reportStorageError("migrar el progreso anterior", error); }
    }
    if (!validObject(oldProgress)) oldProgress = {};
    const oldUnlock = finiteInt(readStored("snake-desbloqueado"), 1, 1, MAX_REGION);
    profile.unlockedRegion = oldUnlock;
    profile.currentRegion = finiteInt(readStored("snake-nivel"), 1, 1, oldUnlock);
    profile.record = finiteInt(readStored("snake-record"), 0, 0, 10000000);
    profile.settings.difficulty = finiteInt(readStored("snake-dif"), 1, 0, 2);
    profile.legacy.achievements = Array.isArray(oldProgress.logros)
      ? [...new Set(oldProgress.logros.filter(v => typeof v === "string"))] : [];
    profile.legacy.runes = finiteInt(oldProgress.runas, 0, 0, 100000);
    profile.legacy.mushrooms = finiteInt(oldProgress.hongos, 0, 0, 100000);
    profile.legacy.music = oldProgress.mus !== false;
    profile.legacy.vibration = oldProgress.vib !== false;
    profile.settings.music = profile.legacy.music;
    profile.settings.vibration = profile.legacy.vibration;
    if (validObject(oldProgress.estrellas)) Object.keys(oldProgress.estrellas).forEach(key => {
      const region = regionNumber(key);
      if (region) profile.stars[region] = finiteInt(oldProgress.estrellas[key], 0, 0, 3);
    });
    if (validObject(oldProgress.tiempos)) Object.keys(oldProgress.tiempos).forEach(key => {
      const region = regionNumber(key);
      if (region) profile.legacy.times[region] = finiteInt(oldProgress.tiempos[key], 0, 0, 10000000);
    });
    profile.completedRegions = Object.keys(profile.stars).map(Number).filter(region => profile.stars[region] > 0);
    return profile;
  }

  function applyLevelReward(level) {
    const reward = LEVEL_REWARDS[level];
    if (!reward || profile.claimedLevelRewards.includes(level)) return "";
    profile.claimedLevelRewards.push(level);
    if (reward.type === "upgrade") profile.upgrades[reward.id] = Math.min(UPGRADES[reward.id].max, profile.upgrades[reward.id] + 1);
    else if (reward.type === "rune") addRuneInternal(reward.id);
    else if (reward.type === "coins") profile.coins += reward.amount;
    else if (reward.type === "skin") profile.cosmetics.owned.push(reward.id);
    else if (reward.type === "slots") {
      profile.runeSlots = reward.amount;
      while (profile.equippedRunes.length < profile.runeSlots) profile.equippedRunes.push(null);
    } else if (reward.type === "item") profile.items[reward.id] += reward.amount;
    return reward.label;
  }

  function applyXP(amount) {
    const before = profile.level;
    profile.xp = Math.min(1000000000, profile.xp + finiteInt(amount, 0, 0, 100000000));
    profile.level = levelFromXP(profile.xp);
    const rewards = [];
    for (let level = before + 1; level <= profile.level; level++) {
      const reward = applyLevelReward(level);
      if (reward) rewards.push(reward);
    }
    return { before, level: profile.level, rewards };
  }

  function addRuneInternal(id) {
    if (!Object.hasOwn(RUNES, id) || profile.runes.includes(id)) return false;
    profile.runes.push(id);
    profile.stats.runesFound++;
    return true;
  }

  function ensureDaily() {
    const today = dateKey(new Date());
    if (profile.daily.date === today) return false;
    const challenge = challengeForDate(today);
    profile.daily = {
      date: today, id: challenge.id, progress: 0,
      claimed: profile.daily.claimedDates.includes(today), claimedDates: profile.daily.claimedDates.slice(-90)
    };
    if (profile.dailyCoinDate !== today) {
      profile.dailyCoinDate = today;
      profile.dailyCoins = 0;
    }
    return true;
  }

  function persist() {
    if (futureSave) return false;
    profile.version = SAVE_VERSION;
    const saved = writeStored(SAVE_KEY, JSON.stringify(profile));
    if (!saved) return false;
    writeStored("snake-desbloqueado", String(profile.unlockedRegion));
    writeStored("snake-record", String(profile.record));
    writeStored("snake-nivel", String(profile.currentRegion));
    writeStored("snake-dif", String(profile.settings.difficulty));
    writeStored("snake-progreso", JSON.stringify({
      estrellas: profile.stars,
      tiempos: profile.legacy.times,
      logros: profile.legacy.achievements,
      runas: profile.legacy.runes,
      hongos: profile.legacy.mushrooms,
      mus: profile.settings.music,
      vib: profile.settings.vibration
    }));
    return true;
  }

  let profile = defaultProfile();
  let migrated = false;
  const savedText = readStored(SAVE_KEY);
  if (savedText !== null) {
    try {
      const saved = JSON.parse(savedText);
      if (validObject(saved) && finiteInt(saved.version, 0, 0, 100000) > SAVE_VERSION) {
        futureSave = true;
        reportStorageError("abrir una partida creada con una versión más reciente", new Error("Versión de guardado no compatible"));
      } else if (!validObject(saved) || !Number.isInteger(saved.version) || saved.version < 1) {
        backupCorrupt(SAVE_KEY, savedText);
        reportStorageError("validar el guardado de Nila; se conservará una copia y se intentará migrar el progreso anterior", new Error("Formato de guardado no válido"));
        profile = sanitizeProfile(legacyProfile());
        migrated = true;
      } else {
        profile = sanitizeProfile(saved);
      }
    } catch (error) {
      backupCorrupt(SAVE_KEY, savedText);
      reportStorageError("leer el guardado de Nila; se conservará una copia y se intentará migrar el progreso anterior", error);
      profile = sanitizeProfile(legacyProfile());
      migrated = true;
    }
  } else {
    profile = sanitizeProfile(legacyProfile());
    migrated = true;
  }
  if (!futureSave && (migrated || !profile.version)) persist();
  let repairedLevelRewards = false;
  for (let level = 2; level <= profile.level; level++)
    repairedLevelRewards = !!applyLevelReward(level) || repairedLevelRewards;
  if (repairedLevelRewards) persist();

  const api = {
    config: Object.freeze({
      saveVersion: SAVE_VERSION, maxLevel: MAX_LEVEL, xpThresholds: XP_THRESHOLDS.slice(),
      ranks: RANKS.slice(), shop: SHOP_ITEMS, upgrades: UPGRADES, runes: RUNES,
      regionRewards: REGION_REWARDS, regionMissions: REGION_MISSIONS,
      dailyChallenges: DAILY_CHALLENGES, dailyCoinCap: DAILY_COIN_CAP
    }),
    getProfile() {
      if (ensureDaily()) persist();
      return JSON.parse(JSON.stringify(profile));
    },
    getRank(level) { return RANKS[finiteInt(level, 1, 1, MAX_LEVEL) - 1]; },
    getXPProgress() {
      const level = profile.level;
      if (level >= MAX_LEVEL) return { current: 0, required: 0, percent: 100, maxed: true };
      const floor = XP_THRESHOLDS[level - 1], ceiling = XP_THRESHOLDS[level];
      const current = Math.max(0, profile.xp - floor);
      return { current, required: ceiling - floor, percent: Math.min(100, Math.floor(current / (ceiling - floor) * 100)), maxed: false };
    },
    save() { return persist(); },
    getStorageError() { return storageError; },
    setSettings(settings) {
      if (!validObject(settings)) return false;
      if (typeof settings.music === "boolean") profile.settings.music = settings.music;
      if (typeof settings.vibration === "boolean") profile.settings.vibration = settings.vibration;
      if (typeof settings.sound === "boolean") profile.settings.sound = settings.sound;
      if (Number.isFinite(Number(settings.difficulty))) profile.settings.difficulty = finiteInt(settings.difficulty, 1, 0, 2);
      profile.legacy.music = profile.settings.music;
      profile.legacy.vibration = profile.settings.vibration;
      return persist();
    },
    setLegacyProgress(data) {
      if (!validObject(data)) return false;
      profile.legacy.achievements = Array.isArray(data.logros) ? [...new Set(data.logros.filter(v => typeof v === "string"))] : profile.legacy.achievements;
      profile.legacy.runes = finiteInt(data.runas, profile.legacy.runes, 0, 100000);
      profile.legacy.mushrooms = finiteInt(data.hongos, profile.legacy.mushrooms, 0, 100000);
      if (validObject(data.estrellas)) profile.stars = sanitizeProfile({ ...profile, stars: data.estrellas }).stars;
      if (validObject(data.tiempos)) profile.legacy.times = { ...profile.legacy.times, ...data.tiempos };
      if (typeof data.mus === "boolean") profile.settings.music = data.mus;
      if (typeof data.vib === "boolean") profile.settings.vibration = data.vib;
      return persist();
    },
    setGameProgress(data) {
      if (!validObject(data)) return false;
      profile.unlockedRegion = finiteInt(data.unlockedRegion, profile.unlockedRegion, 1, MAX_REGION);
      profile.currentRegion = finiteInt(data.currentRegion, profile.currentRegion, 1, profile.unlockedRegion);
      profile.record = finiteInt(data.record, profile.record, 0, 10000000);
      return persist();
    },
    setCurrentRegion(region) {
      profile.currentRegion = finiteInt(region, profile.currentRegion, 1, profile.unlockedRegion);
      return persist();
    },
    earnCoins(amount, reason) {
      ensureDaily();
      const today = dateKey(new Date());
      if (profile.dailyCoinDate !== today) {
        profile.dailyCoinDate = today;
        profile.dailyCoins = 0;
      }
      const base = finiteInt(amount, 0, 0, 100000);
      const multiplier = 1 + profile.upgrades.fortune * 0.05 + (profile.equippedRunes.includes("fortune") ? 0.1 : 0);
      const requested = Math.floor(base * multiplier);
      const accepted = Math.min(requested, DAILY_COIN_CAP - profile.dailyCoins);
      profile.coins = Math.min(10000000, profile.coins + accepted);
      profile.dailyCoins += accepted;
      profile.stats.coins += accepted;
      if (accepted > 0) this.recordEvent("coins", accepted, reason);
      else persist();
      return { earned: accepted, balance: profile.coins, reason: reason || "" };
    },
    addXP(amount) {
      const result = applyXP(amount);
      persist();
      return { ...result, xp: profile.xp };
    },
    recordEvent(type, amount, metadata) {
      ensureDaily();
      const count = finiteInt(amount, 1, 0, 100000);
      if (type === "food") profile.stats.foods += count;
      const challenge = DAILY_CHALLENGES.find(item => item.id === profile.daily.id);
      if (challenge && challenge.type === type && !profile.daily.claimed)
        profile.daily.progress = Math.min(challenge.target, profile.daily.progress + count);
      if (metadata && metadata.region) profile.currentRegion = finiteInt(metadata.region, profile.currentRegion, 1, MAX_REGION);
      persist();
      return this.getDailyChallenge();
    },
    getDailyChallenge() {
      if (ensureDaily()) persist();
      const challenge = DAILY_CHALLENGES.find(item => item.id === profile.daily.id) || challengeForDate(profile.daily.date);
      return { ...challenge, date: profile.daily.date, progress: profile.daily.progress, claimed: profile.daily.claimed, complete: profile.daily.progress >= challenge.target };
    },
    claimDailyReward() {
      ensureDaily();
      const challenge = DAILY_CHALLENGES.find(item => item.id === profile.daily.id);
      if (!challenge || profile.daily.claimed || profile.daily.progress < challenge.target)
        return { ok: false, reason: "pending" };
      profile.daily.claimed = true;
      profile.daily.claimedDates = [...new Set([...profile.daily.claimedDates, profile.daily.date])].slice(-90);
      profile.coins = Math.min(10000000, profile.coins + challenge.coins);
      profile.stats.coins += challenge.coins;
      const xpResult = applyXP(challenge.xp);
      persist();
      return { ok: true, coins: challenge.coins, xp: challenge.xp, rewards: xpResult.rewards };
    },
    getRegionMission(region) {
      const id = finiteInt(region, 1, 1, MAX_REGION) - 1;
      const mission = REGION_MISSIONS[id];
      return {
        primary: { type: "complete", target: 1, label: "Completa la región." },
        secondary: { ...mission.secondary },
        special: { ...mission.special },
        result: profile.missionResults[id + 1] || null
      };
    },
    completeRegion(region, metrics) {
      const id = finiteInt(region, 1, 1, MAX_REGION);
      const mission = REGION_MISSIONS[id - 1];
      const data = validObject(metrics) ? metrics : {};
      const check = (objective) => {
        if (objective.type === "food") return finiteInt(data.food, 0, 0, 100000) >= objective.target;
        if (objective.type === "coins") return finiteInt(data.coins, 0, 0, 100000) >= objective.target;
        if (objective.type === "relic") return finiteInt(data.relics, 0, 0, 100000) >= objective.target;
        if (objective.type === "noDamage") return finiteInt(data.livesLost, 0, 0, 100000) === 0;
        if (objective.type === "noPoison") return finiteInt(data.poisons, 0, 0, 100000) === 0;
        if (objective.type === "fast") return finiteInt(data.ticks, 100000, 0, 100000) < 600;
        if (objective.type === "power") return finiteInt(data.powers, 0, 0, 100000) >= objective.target;
        return false;
      };
      const secondary = check(mission.secondary);
      const special = check(mission.special);
      const stars = secondary && special ? 3 : secondary ? 2 : 1;
      const firstCompletion = !profile.completedRegions.includes(id);
      profile.completedRegions = [...new Set([...profile.completedRegions, id])].sort((a, b) => a - b);
      profile.unlockedRegion = Math.max(profile.unlockedRegion, Math.min(MAX_REGION, id + 1));
      profile.stats.regionsCompleted += firstCompletion ? 1 : 0;
      profile.stars[id] = Math.max(profile.stars[id] || 0, stars);
      const ticks = finiteInt(data.ticks, 0, 0, 10000000);
      if (ticks) profile.bestTicks[id] = Math.min(profile.bestTicks[id] || ticks, ticks);
      const previousMission = profile.missionResults[id] || { secondary: false, special: false };
      profile.missionResults[id] = {
        secondary: previousMission.secondary || secondary,
        special: previousMission.special || special
      };
      const rewards = [];
      const baseReward = REGION_REWARDS[id - 1];
      const completionRewardKey = "region:" + id + ":complete";
      if (firstCompletion && !profile.claimedRewards.includes(completionRewardKey)) {
        profile.claimedRewards.push(completionRewardKey);
        const rewardResult = applyOneTimeReward(baseReward);
        rewards.push("Región completada: " + baseReward.coins + " monedas y " + baseReward.xp + " XP");
        rewards.push(...rewardResult.rewards);
      }
      if (secondary && !profile.claimedRewards.includes("region:" + id + ":secondary")) {
        profile.claimedRewards.push("region:" + id + ":secondary");
        const rewardResult = applyOneTimeReward({ coins: 15, xp: 25 });
        rewards.push("Objetivo secundario: +15 monedas y +25 XP");
        rewards.push(...rewardResult.rewards);
      }
      if (special && !profile.claimedRewards.includes("region:" + id + ":special")) {
        profile.claimedRewards.push("region:" + id + ":special");
        const runeAdded = mission.special.rune ? addRuneInternal(mission.special.rune) : false;
        const rewardResult = applyOneTimeReward({ coins: 20, xp: 35 });
        rewards.push(runeAdded ? RUNES[mission.special.rune].name + ", +20 monedas y +35 XP" : "Objetivo especial: +20 monedas y +35 XP");
        rewards.push(...rewardResult.rewards);
      }
      this.recordEvent("region", 1, { region: id });
      if (stars >= 2) this.recordEvent("stars", 1);
      if (finiteInt(data.livesLost, 0, 0, 100000) === 0) this.recordEvent("noDamage", 1);
      persist();
      return {
        region: id, stars, bestStars: profile.stars[id], secondary, special,
        firstCompletion, unlockedRegion: profile.unlockedRegion, rewards
      };
    },
    claimRewardOnce(key, reward) {
      if (typeof key !== "string" || profile.claimedRewards.includes(key)) return { ok: false, reason: "claimed" };
      profile.claimedRewards.push(key);
      const result = applyOneTimeReward(validObject(reward) ? reward : {});
      persist();
      return { ok: true, ...result };
    },
    buyItem(id) {
      const item = SHOP_ITEMS[id];
      if (!item) return { ok: false, reason: "unknown" };
      if (item.unique && profile.items[id] > 0) return { ok: false, reason: "owned" };
      if (profile.coins < item.price) return { ok: false, reason: "funds", price: item.price, balance: profile.coins };
      profile.coins -= item.price;
      profile.items[id] = Math.min(999, profile.items[id] + 1);
      persist();
      return { ok: true, item: item.name, balance: profile.coins, quantity: profile.items[id] };
    },
    buyUpgrade(id) {
      const upgrade = UPGRADES[id];
      if (!upgrade) return { ok: false, reason: "unknown" };
      const level = profile.upgrades[id];
      if (level >= upgrade.max) return { ok: false, reason: "maxed", level };
      const price = upgrade.prices[level];
      if (profile.coins < price) return { ok: false, reason: "funds", price, balance: profile.coins };
      profile.coins -= price;
      profile.upgrades[id]++;
      persist();
      return { ok: true, level: profile.upgrades[id], balance: profile.coins };
    },
    unlockRune(id) {
      if (!Object.hasOwn(RUNES, id)) return { ok: false, reason: "unknown" };
      if (!addRuneInternal(id)) return { ok: false, reason: "owned" };
      persist();
      return { ok: true, rune: RUNES[id].name };
    },
    unlockNextRune() {
      const id = Object.keys(RUNES).find(rune => !profile.runes.includes(rune));
      return id ? this.unlockRune(id) : { ok: false, reason: "all-found" };
    },
    recordLifeLost() {
      profile.stats.livesLost++;
      persist();
    },
    toggleRune(id) {
      if (!profile.runes.includes(id)) return { ok: false, reason: "not-found" };
      const equipped = profile.equippedRunes.indexOf(id);
      if (equipped >= 0) profile.equippedRunes[equipped] = null;
      else {
        const slot = profile.equippedRunes.findIndex(value => value === null);
        if (slot < 0) return { ok: false, reason: "slots" };
        profile.equippedRunes[slot] = id;
      }
      persist();
      return { ok: true, equipped: profile.equippedRunes.includes(id) };
    },
    hasRune(id) { return profile.runes.includes(id); },
    isRuneEquipped(id) { return profile.equippedRunes.includes(id); },
    consumeItem(id) {
      if (!Object.hasOwn(profile.items, id) || profile.items[id] <= 0) return false;
      profile.items[id]--;
      persist();
      return true;
    },
    setCosmetic(id) {
      if (!profile.cosmetics.owned.includes(id)) return false;
      profile.cosmetics.active = id;
      persist();
      return true;
    },
    resetAll() {
      if (futureSave) return false;
      const keys = [...LEGACY_KEYS, SAVE_KEY, SAVE_KEY + ".corrupt-backup", "snake-progreso.corrupt-backup"];
      const removed = keys.map(removeStored).every(Boolean);
      if (!removed) return false;
      profile = defaultProfile();
      return true;
    }
  };

  function applyOneTimeReward(reward) {
    const result = { coins: 0, xp: 0, items: [], runes: [], rewards: [] };
    const coins = finiteInt(reward.coins, 0, 0, 100000);
    if (coins) {
      const multiplier = 1 + profile.upgrades.fortune * 0.05 + (profile.equippedRunes.includes("fortune") ? 0.1 : 0);
      result.coins = Math.floor(coins * multiplier);
      profile.coins = Math.min(10000000, profile.coins + result.coins);
      profile.stats.coins += result.coins;
    }
    const xp = finiteInt(reward.xp, 0, 0, 100000);
    if (xp) {
      result.xp = xp;
      const rank = applyXP(xp);
      result.rewards = rank.rewards;
    }
    if (typeof reward.item === "string" && Object.hasOwn(profile.items, reward.item)) {
      profile.items[reward.item]++;
      result.items.push(reward.item);
    }
    if (typeof reward.rune === "string" && addRuneInternal(reward.rune)) result.runes.push(reward.rune);
    return result;
  }

  global.NilaRPG = Object.freeze(api);
})(window);
