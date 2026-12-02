(function (global) {
  "use strict";

  const STORAGE_KEY = "triviaFootballMiLiga:v1";
  const MAX_TEAMS = 40;
  const FORMATIONS = ["4-4-2", "4-3-3", "4-2-3-1", "3-5-2", "5-3-2", "free"];
  const POSITIONS = ["portero", "defensa", "mediocampista", "delantero"];
  const PLAYER_STATUS = ["disponible", "lesionado", "suspendido"];
  const MATCH_STATUS = ["scheduled", "postponed", "played"];
  let loadWarning = "";
  let loadFailure = false;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function createId(prefix) {
    const random = global.crypto?.randomUUID?.() || Math.random().toString(36).slice(2);
    return `${prefix}-${Date.now().toString(36)}-${random}`;
  }

  function emptyState() {
    return {
      version: 1,
      league: {
        name: "Mi Liga",
        startDate: "",
        endDate: "",
        matchDuration: 60,
        format: "single",
        availability: [],
        scheduleLocked: false,
        manualTieBreak: []
      },
      teams: [{
        id: "owner-team",
        name: "Mi equipo",
        crest: "⚽",
        color: "#37c987",
        isOwner: true
      }],
      players: [],
      lineup: {
        formation: "4-3-3",
        starters: [],
        bench: [],
        positions: []
      },
      matches: []
    };
  }

  function isPlainObject(value) {
    return value !== null && typeof value === "object" && !Array.isArray(value);
  }

  function validDate(value) {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(year, month - 1, day, 12);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
  }

  function validId(value) {
    return typeof value === "string" && /^[a-zA-Z0-9_-]{1,100}$/.test(value);
  }

  function reconcileLineup(value) {
    if (!isPlainObject(value) || !isPlainObject(value.lineup) ||
        !Array.isArray(value.lineup.starters) || !Array.isArray(value.lineup.positions) ||
        !Array.isArray(value.players)) return value;
    const players = value.players.filter(player => isPlainObject(player) && typeof player.id === "string");
    const rosterIds = new Set(players.map(player => player.id));
    const availableIds = new Set(players.filter(player => player.status === "disponible").map(player => player.id));
    value.lineup.starters = value.lineup.starters.filter(id => !rosterIds.has(id) || availableIds.has(id));
    value.lineup.positions = value.lineup.positions.filter(position =>
      isPlainObject(position) && value.lineup.starters.includes(position.playerId)
    );
    value.lineup.bench = players.map(player => player.id).filter(id => !value.lineup.starters.includes(id));
    return value;
  }

  function validState(value) {
    if (!isPlainObject(value) || value.version !== 1) return false;
    if (!isPlainObject(value.league) || typeof value.league.name !== "string" ||
        !value.league.name.trim() || value.league.name.length > 40 ||
        typeof value.league.startDate !== "string" || typeof value.league.endDate !== "string" ||
        value.league.startDate && !validDate(value.league.startDate) ||
        value.league.endDate && !validDate(value.league.endDate) ||
        value.league.startDate && value.league.endDate && value.league.startDate > value.league.endDate ||
        ![30, 45, 60, 90, 120].includes(value.league.matchDuration) ||
        !["single", "double"].includes(value.league.format) ||
        typeof value.league.scheduleLocked !== "boolean" ||
        !Array.isArray(value.league.availability) || !Array.isArray(value.league.manualTieBreak)) return false;
    if (!Array.isArray(value.teams) || value.teams.length < 1 || value.teams.length > MAX_TEAMS ||
        !Array.isArray(value.players) || value.players.length > 40 ||
        !Array.isArray(value.matches) || value.matches.length > 4000) return false;
    if (!isPlainObject(value.lineup) || !FORMATIONS.includes(value.lineup.formation) ||
        !Array.isArray(value.lineup.starters) || !Array.isArray(value.lineup.bench) ||
        value.lineup.starters.length > 11 || !Array.isArray(value.lineup.positions)) return false;

    const teamIds = new Set();
    const teamNames = new Set();
    let ownerCount = 0;
    for (const team of value.teams) {
      if (!isPlainObject(team) || !validId(team.id) ||
          typeof team.name !== "string" || !team.name.trim() || team.name.length > 40 ||
          typeof team.crest !== "string" || team.crest.length > 12 ||
          typeof team.color !== "string" || !/^#[0-9a-f]{6}$/i.test(team.color) ||
          typeof team.isOwner !== "boolean" || teamIds.has(team.id)) return false;
      const normalizedName = team.name.trim().toLocaleLowerCase();
      if (teamNames.has(normalizedName)) return false;
      teamNames.add(normalizedName);
      teamIds.add(team.id);
      if (team.isOwner) ownerCount++;
    }
    if (ownerCount !== 1) return false;

    const playerIds = new Set();
    const unavailablePlayerIds = new Set();
    const playerNumbers = new Set();
    for (const player of value.players) {
      if (!isPlainObject(player) || !validId(player.id) ||
          typeof player.name !== "string" || !player.name.trim() || player.name.length > 40 ||
          !Number.isInteger(player.number) || player.number < 0 || player.number > 99 ||
          !POSITIONS.includes(player.position) ||
          !(player.age === null || Number.isInteger(player.age) && player.age >= 5 && player.age <= 100) ||
          typeof player.avatar !== "string" || player.avatar.length > 12 ||
          !PLAYER_STATUS.includes(player.status) || playerIds.has(player.id)) return false;
      if (playerNumbers.has(player.number)) return false;
      playerNumbers.add(player.number);
      playerIds.add(player.id);
      if (player.status !== "disponible") unavailablePlayerIds.add(player.id);
    }

    for (const slot of value.league.availability) {
      if (!isPlainObject(slot) || !Number.isInteger(slot.day) || slot.day < 0 || slot.day > 6 ||
          !validTime(slot.start) || !validTime(slot.end) || toMinutes(slot.end) <= toMinutes(slot.start)) return false;
    }
    const tieBreakTeams = new Set();
    const tieBreakOrders = new Set();
    for (const entry of value.league.manualTieBreak) {
      if (!isPlainObject(entry) || !teamIds.has(entry.teamId) ||
          !Number.isInteger(entry.order) || entry.order < 0 ||
          tieBreakTeams.has(entry.teamId) || tieBreakOrders.has(entry.order)) return false;
      tieBreakTeams.add(entry.teamId);
      tieBreakOrders.add(entry.order);
    }
    for (const playerId of [...value.lineup.starters, ...value.lineup.bench]) {
      if (!playerIds.has(playerId)) return false;
    }
    if (new Set(value.lineup.starters).size !== value.lineup.starters.length ||
        new Set(value.lineup.bench).size !== value.lineup.bench.length ||
        value.lineup.starters.some(id => value.lineup.bench.includes(id) || unavailablePlayerIds.has(id))) return false;
    if (value.lineup.positions.some(position => !isPlainObject(position) ||
        !value.lineup.starters.includes(position.playerId) ||
        !Number.isFinite(position.x) || position.x < 0 || position.x > 100 ||
        !Number.isFinite(position.y) || position.y < 0 || position.y > 100) ||
        new Set(value.lineup.positions.map(position => position.playerId)).size !== value.lineup.positions.length) return false;

    const matchIds = new Set();
    for (const match of value.matches) {
      if (!isPlainObject(match) || !validId(match.id) ||
          !teamIds.has(match.homeId) || !teamIds.has(match.awayId) || match.homeId === match.awayId ||
          !Number.isInteger(match.round) || match.round < 1 ||
          !validDate(match.date) || !validTime(match.time) ||
          !MATCH_STATUS.includes(match.status) || !Array.isArray(match.events) || matchIds.has(match.id)) return false;
      matchIds.add(match.id);
      if (match.status === "played") {
        if (!Number.isInteger(match.homeScore) || match.homeScore < 0 || match.homeScore > 99 ||
            !Number.isInteger(match.awayScore) || match.awayScore < 0 || match.awayScore > 99) return false;
      } else if (match.homeScore !== null || match.awayScore !== null) return false;
      const eventPlayers = new Set();
      for (const event of match.events) {
        if (!isPlainObject(event) || !playerIds.has(event.playerId) || typeof event.played !== "boolean" ||
            !["goals", "assists", "yellow", "red"].every(key => Number.isInteger(event[key]) && event[key] >= 0 && event[key] <= 20) ||
            eventPlayers.has(event.playerId)) return false;
        eventPlayers.add(event.playerId);
      }
      if (match.status === "played") {
        const owner = value.teams.find(team => team.isOwner);
        const ownerGoals = match.homeId === owner.id ? match.homeScore :
          match.awayId === owner.id ? match.awayScore : 0;
        if ([...match.events].reduce((total, event) => total + event.goals, 0) > ownerGoals ||
            [...match.events].reduce((total, event) => total + event.assists, 0) > ownerGoals) return false;
      } else if (match.events.length) return false;
    }
    return true;
  }

  function validTime(value) {
    return typeof value === "string" && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
  }

  function toMinutes(value) {
    const [hours, minutes] = value.split(":").map(Number);
    return hours * 60 + minutes;
  }

  function readStoredState() {
    let raw = null;
    try {
      raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw === null) return emptyState();
      const parsed = JSON.parse(raw);
      const repaired = reconcileLineup(parsed);
      if (!validState(repaired)) throw new Error("Los datos guardados no coinciden con el formato de Mi Liga.");
      if (JSON.stringify(repaired) !== raw) {
        loadWarning = "La alineación se ajustó para retirar jugadores lesionados o suspendidos del once.";
        try {
          global.localStorage.setItem(STORAGE_KEY, JSON.stringify(repaired));
        } catch (error) {
          loadWarning += ` No se pudo guardar el ajuste: ${error.message}`;
          console.warn(loadWarning, error);
        }
      }
      return repaired;
    } catch (error) {
      loadFailure = true;
      loadWarning = `No se pudieron cargar los datos guardados de Mi Liga: ${error.message}. Para protegerlos, importa un respaldo válido o reinicia Mi Liga desde Respaldos.`;
      console.warn(loadWarning, error);
      return emptyState();
    }
  }

  let state = readStoredState();

  function save(nextState, allowInvalidReplacement = false) {
    if (loadFailure && !allowInvalidReplacement) {
      throw new Error("No se guardaron los cambios para proteger los datos dañados. Importa un respaldo válido o reinicia Mi Liga desde Respaldos.");
    }
    const snapshot = reconcileLineup(clone(nextState));
    if (!validState(snapshot)) throw new Error("No se guardaron los cambios: los datos de Mi Liga no son válidos.");
    try {
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (error) {
      throw new Error(`No se pudieron guardar los cambios de Mi Liga: ${error.message}`);
    }
    state = snapshot;
    loadWarning = "";
    loadFailure = false;
    return clone(state);
  }

  function setOwner(nextState, teamId) {
    if (!Array.isArray(nextState?.teams) || !Array.isArray(nextState.matches)) {
      throw new Error("No se pudo cambiar el equipo propio: los datos de la liga no son válidos.");
    }
    if (nextState.matches.length) {
      throw new Error("No se puede cambiar el equipo propio después de crear el calendario.");
    }
    if (!nextState.teams.some(team => team.id === teamId)) {
      throw new Error("No se encontró el equipo que quieres marcar como propio.");
    }
    for (const team of nextState.teams) team.isOwner = team.id === teamId;
    return nextState;
  }

  function reset() {
    return save(emptyState(), true);
  }

  function exportData() {
    if (loadFailure) throw new Error("No se puede exportar Mi Liga porque los datos guardados no se pudieron cargar. Importa un respaldo o reinicia la liga.");
    return JSON.stringify({ app: "Trivia Football Arcade · Mi Liga", version: 1, data: state }, null, 2);
  }

  function importData(raw) {
    const parsed = typeof raw === "string" ? JSON.parse(raw) : raw;
    const imported = parsed?.data || parsed;
    if (!validState(imported)) throw new Error("El archivo no contiene una copia válida de Mi Liga.");
    return save(imported, true);
  }

  global.MiLigaModel = Object.freeze({
    storageKey: STORAGE_KEY,
    maxTeams: MAX_TEAMS,
    createId,
    clone,
    emptyState,
    getState: () => clone(state),
    save,
    setOwner,
    reset,
    exportData,
    importData,
    getLoadWarning: () => loadWarning,
    isValidState: validState,
    validTime,
    toMinutes,
    positions: POSITIONS,
    playerStatuses: PLAYER_STATUS
  });
})(window);
