const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const moduleDir = path.resolve(__dirname, "..");

function loadModules(storage = new Map(), testConsole = console) {
  let id = 0;
  const window = {
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem: (key, value) => storage.set(key, value),
      removeItem: key => storage.delete(key)
    },
    crypto: { randomUUID: () => `test-${++id}` },
    confirm: () => true
  };
  const context = vm.createContext({ window, console: testConsole });
  for (const file of ["modelo.js", "calendario.js", "estadisticas.js", "partidos.js"]) {
    vm.runInContext(fs.readFileSync(path.join(moduleDir, file), "utf8"), context, { filename: file });
  }
  return { window, storage };
}

function leagueState(teamCount = 4) {
  const { window } = loadModules();
  const model = window.MiLigaModel;
  const state = model.emptyState();
  for (let index = 1; index < teamCount; index++) {
    state.teams.push({
      id: `team-${index}`,
      name: `Equipo ${index}`,
      crest: "⚽",
      color: "#5d9cec",
      isOwner: false
    });
  }
  state.league.startDate = "2026-12-01";
  state.league.endDate = "2026-12-31";
  state.league.matchDuration = 60;
  state.league.availability = [{ day: 2, start: "18:00", end: "21:00" }];
  return { window, state };
}

test("una vuelta con cinco equipos crea todos los cruces y un descanso por jornada", () => {
  const { window } = loadModules();
  const rounds = JSON.parse(JSON.stringify(window.MiLigaCalendar.roundRobin(
    ["a", "b", "c", "d", "e"], 1, () => 0.37
  )));
  assert.equal(rounds.length, 5);
  const pairs = new Set();
  const rests = new Set();
  for (const round of rounds) {
    const played = round.fixtures.flatMap(fixture => [fixture.homeId, fixture.awayId]);
    assert.equal(round.fixtures.length, 2);
    assert.equal(new Set(played).size, played.length);
    assert.ok(round.bye);
    assert.ok(!played.includes(round.bye));
    rests.add(round.bye);
    for (const fixture of round.fixtures) {
      const key = [fixture.homeId, fixture.awayId].sort().join(":");
      assert.ok(!pairs.has(key));
      pairs.add(key);
    }
  }
  assert.equal(pairs.size, 10);
  assert.equal(rests.size, 5);
});

test("el máximo de 40 equipos incluye al equipo propio", () => {
  const { window } = loadModules();
  const model = window.MiLigaModel;
  const state = model.emptyState();
  for (let index = 1; index < model.maxTeams; index++) {
    state.teams.push({
      id: `team-${index}`,
      name: `Equipo ${index}`,
      crest: "⚽",
      color: "#5d9cec",
      isOwner: false
    });
  }
  assert.equal(model.maxTeams, 40);
  assert.equal(model.isValidState(state), true);
  state.teams.push({
    id: "team-extra",
    name: "Equipo extra",
    crest: "⚽",
    color: "#5d9cec",
    isOwner: false
  });
  assert.equal(model.isValidState(state), false);
});

test("marcar un equipo como propio conserva la plantilla y lo bloquea tras crear el calendario", () => {
  const { window } = loadModules();
  const model = window.MiLigaModel;
  const state = model.emptyState();
  const rival = {
    id: "team-rival",
    name: "Equipo rival",
    crest: "🛡️",
    color: "#5d9cec",
    isOwner: false
  };
  const player = {
    id: "player-1",
    name: "Jugador",
    number: 9,
    position: "delantero",
    age: null,
    avatar: "⚽",
    status: "disponible"
  };
  state.teams.push(rival);
  state.players.push(player);

  model.setOwner(state, rival.id);
  assert.equal(state.teams.find(team => team.isOwner).id, rival.id);
  assert.equal(state.teams.find(team => team.id === "owner-team").isOwner, false);
  assert.equal(state.players[0].id, player.id);

  state.matches.push({});
  assert.throws(() => model.setOwner(state, "owner-team"), /después de crear el calendario/);
});

test("dos vueltas repiten cada cruce con la localía invertida", () => {
  const { window } = loadModules();
  const rounds = JSON.parse(JSON.stringify(window.MiLigaCalendar.roundRobin(
    ["a", "b", "c", "d"], 2, () => 0.42
  )));
  assert.equal(rounds.length, 6);
  const orientations = new Map();
  for (const fixture of rounds.flatMap(round => round.fixtures)) {
    const key = [fixture.homeId, fixture.awayId].sort().join(":");
    const values = orientations.get(key) || [];
    values.push(`${fixture.homeId}>${fixture.awayId}`);
    orientations.set(key, values);
  }
  assert.equal(orientations.size, 6);
  for (const [key, values] of orientations) {
    const [first, second] = key.split(":");
    assert.deepEqual(values.sort(), [`${first}>${second}`, `${second}>${first}`].sort());
  }
});

test("el rol solo usa horarios disponibles y no programa cruces simultáneos", () => {
  const { window, state } = leagueState(4);
  const generated = window.MiLigaCalendar.generateSchedule(state, () => 0.5);
  assert.equal(generated.length, 6);
  assert.equal(new Set(generated.map(match => `${match.date} ${match.time}`)).size, generated.length);
  for (const match of generated) {
    assert.equal(new Date(`${match.date}T12:00:00`).getDay(), 2);
    assert.ok(window.MiLigaCalendar.isAvailable(state, match.date, match.time));
  }
  for (let round = 1; round <= 3; round++) {
    const teams = generated.filter(match => match.round === round).flatMap(match => [match.homeId, match.awayId]);
    assert.equal(new Set(teams).size, teams.length);
  }
});

test("el generador rechaza un rango con menos espacios que partidos", () => {
  const { window, state } = leagueState(4);
  state.league.endDate = "2026-12-01";
  state.league.availability = [{ day: 2, start: "18:00", end: "19:00" }];
  assert.throws(() => window.MiLigaCalendar.generateSchedule(state, () => 0.5), /No hay suficientes horarios/);
});

test("reorganizar conserva resultados y mueve solo los pendientes hacia adelante", () => {
  const { window, state } = leagueState(4);
  state.matches = window.MiLigaCalendar.generateSchedule(state, () => 0.5);
  const completed = state.matches[0];
  completed.status = "played";
  completed.homeScore = 2;
  completed.awayScore = 1;
  const regenerated = window.MiLigaCalendar.generateSchedule(state, () => 0.5);
  assert.equal(regenerated.length, 6);
  assert.deepEqual(
    JSON.parse(JSON.stringify(regenerated.find(match => match.id === completed.id))),
    JSON.parse(JSON.stringify(completed))
  );
  const completedEnd = Number(completed.time.slice(0, 2)) * 60 + Number(completed.time.slice(3)) + state.league.matchDuration;
  for (const match of regenerated.filter(item => item.status !== "played")) {
    assert.ok(match.date > completed.date || match.date === completed.date &&
      Number(match.time.slice(0, 2)) * 60 + Number(match.time.slice(3)) >= completedEnd);
  }
});

test("corregir un marcador recalcula tabla y estadísticas sin duplicar participaciones", () => {
  const { window, state } = leagueState(2);
  const owner = state.teams.find(team => team.isOwner);
  const rival = state.teams.find(team => !team.isOwner);
  const player = {
    id: "striker",
    name: "Delantero",
    number: 9,
    position: "delantero",
    age: null,
    avatar: "⚽",
    status: "disponible"
  };
  state.players.push(player);
  state.matches.push({
    id: "match-1",
    round: 1,
    homeId: owner.id,
    awayId: rival.id,
    date: "2026-12-01",
    time: "18:00",
    status: "scheduled",
    homeScore: null,
    awayScore: null,
    events: []
  });

  window.MiLigaMatches.recordResult(state, "match-1", 2, 0, [{
    playerId: player.id, played: true, goals: 2, assists: 0, yellow: 1, red: 0
  }]);
  let table = window.MiLigaStats.getStandings(state);
  let stats = window.MiLigaStats.getPlayerStats(state)[0];
  assert.equal(table.find(row => row.team.id === owner.id).points, 3);
  assert.equal(table.find(row => row.team.id === owner.id).goalDifference, 2);
  assert.equal(stats.goals, 2);
  assert.equal(stats.appearances, 1);
  assert.equal(stats.yellowCards, 1);

  window.MiLigaMatches.recordResult(state, "match-1", 1, 2, [{
    playerId: player.id, played: true, goals: 1, assists: 0, yellow: 0, red: 1
  }]);
  table = window.MiLigaStats.getStandings(state);
  stats = window.MiLigaStats.getPlayerStats(state)[0];
  assert.equal(table.find(row => row.team.id === owner.id).points, 0);
  assert.equal(table.find(row => row.team.id === owner.id).goalDifference, -1);
  assert.equal(stats.goals, 1);
  assert.equal(stats.appearances, 1);
  assert.equal(stats.yellowCards, 0);
  assert.equal(stats.redCards, 1);
});

test("los titulares deben estar disponibles y la alineación no supera once jugadores", () => {
  const { window } = loadModules();
  const state = window.MiLigaModel.emptyState();
  state.players.push({
    id: "keeper",
    name: "Portero",
    number: 1,
    position: "portero",
    age: null,
    avatar: "⚽",
    status: "lesionado"
  });
  state.lineup.starters.push("keeper");
  assert.equal(window.MiLigaModel.isValidState(state), false);
  state.players[0].status = "disponible";
  assert.equal(window.MiLigaModel.isValidState(state), true);
  state.lineup.starters = Array.from({ length: 12 }, (_, index) => `player-${index}`);
  assert.equal(window.MiLigaModel.isValidState(state), false);
});

test("al cargar una alineación guardada retira a jugadores no disponibles sin perder el equipo", () => {
  const storage = new Map();
  const { window } = loadModules(storage);
  const state = window.MiLigaModel.emptyState();
  state.players.push({
    id: "keeper",
    name: "Portero",
    number: 1,
    position: "portero",
    age: null,
    avatar: "⚽",
    status: "lesionado"
  });
  state.lineup.starters.push("keeper");
  storage.set(window.MiLigaModel.storageKey, JSON.stringify(state));
  const reloaded = loadModules(storage).window.MiLigaModel;
  assert.equal(reloaded.getState().teams[0].name, "Mi equipo");
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.getState().lineup.starters)), []);
  assert.deepEqual(JSON.parse(JSON.stringify(reloaded.getState().lineup.bench)), ["keeper"]);
  assert.match(reloaded.getLoadWarning(), /alineación se ajustó/);
});

test("mover un partido valida el rango, evita cruces y guarda un horario libre", () => {
  const { window, state } = leagueState(4);
  state.league.availability = [{ day: 2, start: "18:00", end: "22:00" }];
  state.matches = window.MiLigaCalendar.generateSchedule(state, () => 0.5);
  const match = state.matches[0];
  assert.throws(
    () => window.MiLigaCalendar.moveMatch(state, match.id, "2027-01-05", "21:00"),
    /disponibilidad configurada/
  );
  const overlapping = state.matches.find(item => item.id !== match.id && item.date === match.date);
  assert.ok(overlapping);
  assert.throws(
    () => window.MiLigaCalendar.moveMatch(state, match.id, overlapping.date, overlapping.time),
    /se cruza con otro partido/
  );
  window.MiLigaCalendar.moveMatch(state, match.id, "2026-12-08", "21:00");
  assert.equal(match.status, "postponed");
  assert.equal(match.date, "2026-12-08");
});

test("reprogramar respeta el final del último partido disputado", () => {
  const { window, state } = leagueState(3);
  const [owner, firstRival, secondRival] = state.teams;
  state.league.availability = [{ day: 2, start: "18:00", end: "22:00" }];
  state.matches = [
    {
      id: "played",
      round: 1,
      homeId: owner.id,
      awayId: firstRival.id,
      date: "2026-12-01",
      time: "20:00",
      status: "played",
      homeScore: 1,
      awayScore: 0,
      events: []
    },
    {
      id: "pending",
      round: 2,
      homeId: owner.id,
      awayId: secondRival.id,
      date: "2026-12-08",
      time: "18:00",
      status: "scheduled",
      homeScore: null,
      awayScore: null,
      events: []
    }
  ];
  assert.throws(
    () => window.MiLigaCalendar.moveMatch(state, "pending", "2026-12-01", "18:00"),
    /antes de que termine el último partido disputado/
  );
  window.MiLigaCalendar.moveMatch(state, "pending", "2026-12-01", "21:00");
  assert.equal(state.matches[1].time, "21:00");
});

test("el desempate manual prevalece tras puntos, diferencia y goles a favor", () => {
  const { window, state } = leagueState(2);
  const [owner, rival] = state.teams;
  state.matches.push({
    id: "draw",
    round: 1,
    homeId: owner.id,
    awayId: rival.id,
    date: "2026-12-01",
    time: "18:00",
    status: "played",
    homeScore: 1,
    awayScore: 1,
    events: []
  });
  state.league.manualTieBreak = [
    { teamId: rival.id, order: 0 },
    { teamId: owner.id, order: 1 }
  ];
  assert.equal(window.MiLigaStats.getStandings(state)[0].team.id, rival.id);
  state.league.manualTieBreak = [{ teamId: rival.id, order: 2 }];
  assert.equal(window.MiLigaStats.getStandings(state)[0].team.id, rival.id);
});

test("un estado guardado inválido no se sobrescribe con cambios o exportaciones", () => {
  const storage = new Map([["triviaFootballMiLiga:v1", "{datos dañados"]]);
  const { window } = loadModules(storage, { warn() {} });
  const model = window.MiLigaModel;
  const corrupted = storage.get(model.storageKey);
  const state = model.getState();
  state.teams[0].name = "Cambio accidental";

  assert.throws(() => model.save(state), /proteger los datos dañados/);
  assert.throws(() => model.exportData(), /no se pudieron cargar/);
  assert.equal(storage.get(model.storageKey), corrupted);
  assert.match(model.getLoadWarning(), /importa un respaldo válido o reinicia/i);

  const replacement = loadModules().window.MiLigaModel.emptyState();
  replacement.teams[0].name = "Liga recuperada";
  model.importData(JSON.stringify(replacement));
  assert.equal(model.getState().teams[0].name, "Liga recuperada");

  model.reset();
  assert.equal(model.getLoadWarning(), "");
  assert.equal(JSON.parse(storage.get(model.storageKey)).teams[0].name, "Mi equipo");
});

test("un resultado entre rivales actualiza la tabla sin crear estadísticas de jugadores", () => {
  const { window, state } = leagueState(3);
  const rivals = state.teams.filter(team => !team.isOwner);
  state.matches.push({
    id: "rival-match",
    round: 1,
    homeId: rivals[0].id,
    awayId: rivals[1].id,
    date: "2026-12-01",
    time: "18:00",
    status: "scheduled",
    homeScore: null,
    awayScore: null,
    events: []
  });
  window.MiLigaMatches.recordResult(state, "rival-match", 2, 1, []);
  const table = window.MiLigaStats.getStandings(state);
  assert.equal(table.find(row => row.team.id === rivals[0].id).points, 3);
  assert.equal(table.find(row => row.team.id === rivals[1].id).points, 0);
  assert.deepEqual(JSON.parse(JSON.stringify(window.MiLigaStats.getPlayerStats(state))), []);
});

test("exportar e importar conserva el estado y rechaza respaldos inválidos sin borrarlo", () => {
  const storage = new Map();
  const { window } = loadModules(storage);
  const model = window.MiLigaModel;
  const state = model.emptyState();
  state.teams[0].name = "Club Respaldado";
  model.save(state);
  const backup = model.exportData();
  state.teams[0].name = "Cambio Temporal";
  model.save(state);
  model.importData(backup);
  assert.equal(model.getState().teams[0].name, "Club Respaldado");
  assert.throws(() => model.importData('{"version":1,"data":{}}'), /copia válida/);
  assert.equal(model.getState().teams[0].name, "Club Respaldado");
});

test("el estado se guarda en una clave aislada y sobrevive a una nueva carga", () => {
  const storage = new Map();
  const first = loadModules(storage);
  const state = first.window.MiLigaModel.emptyState();
  state.teams[0].name = "Atlético de Prueba";
  first.window.MiLigaModel.save(state);
  assert.ok(first.storage.has("triviaFootballMiLiga:v1"));

  const second = loadModules(storage);
  assert.equal(second.window.MiLigaModel.getState().teams[0].name, "Atlético de Prueba");
});
