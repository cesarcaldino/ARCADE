(function (global) {
  "use strict";

  const model = global.MiLigaModel;

  function shuffle(items, random) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(random() * (index + 1));
      [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
  }

  function roundRobin(teamIds, legs = 1, random = Math.random) {
    if (!Array.isArray(teamIds) || teamIds.length < 2) throw new Error("Agrega al menos dos equipos para crear el rol.");
    if (![1, 2].includes(legs)) throw new Error("El formato debe ser de una o dos vueltas.");

    const circle = shuffle(teamIds, random);
    if (circle.length % 2) circle.push(null);
    const size = circle.length;
    const firstLeg = [];
    for (let index = 0; index < size - 1; index++) {
      const fixtures = [];
      let bye = null;
      for (let pair = 0; pair < size / 2; pair++) {
        let homeId = circle[pair];
        let awayId = circle[size - 1 - pair];
        if (homeId === null || awayId === null) {
          bye = homeId || awayId;
          continue;
        }
        if ((index + pair) % 2) [homeId, awayId] = [awayId, homeId];
        fixtures.push({ homeId, awayId });
      }
      firstLeg.push({ round: index + 1, fixtures, bye });
      circle.splice(1, 0, circle.pop());
    }

    if (legs === 1) return firstLeg;
    const secondLeg = firstLeg.map(round => ({
      round: round.round + firstLeg.length,
      fixtures: round.fixtures.map(({ homeId, awayId }) => ({ homeId: awayId, awayId: homeId })),
      bye: round.bye
    }));
    return [...firstLeg, ...secondLeg];
  }

  function dateFromParts(year, month, day) {
    return new Date(year, month - 1, day, 12);
  }

  function dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }

  function parseDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return null;
    const [year, month, day] = value.split("-").map(Number);
    const date = dateFromParts(year, month, day);
    return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day ? date : null;
  }

  function availableSlots(league) {
    const start = parseDate(league.startDate);
    const end = parseDate(league.endDate);
    if (!start || !end || start > end) throw new Error("Indica un rango de fechas válido para la liga.");
    if (!league.availability.length) throw new Error("Configura al menos un día y horario disponible.");

    const duration = league.matchDuration;
    const result = [];
    for (const date = new Date(start); date <= end; date.setDate(date.getDate() + 1)) {
      const day = date.getDay();
      const key = dateKey(date);
      for (const window of league.availability.filter(item => item.day === day)) {
        const startMinutes = model.toMinutes(window.start);
        const endMinutes = model.toMinutes(window.end);
        for (let minute = startMinutes; minute + duration <= endMinutes; minute += duration) {
          const hours = String(Math.floor(minute / 60)).padStart(2, "0");
          const minutes = String(minute % 60).padStart(2, "0");
          result.push({ date: key, time: `${hours}:${minutes}`, end: minute + duration });
        }
      }
    }
    result.sort((left, right) => left.date.localeCompare(right.date) || left.time.localeCompare(right.time));
    return result.filter((slot, index) => !index || slot.date !== result[index - 1].date || slot.time !== result[index - 1].time);
  }

  function overlaps(slot, match, duration) {
    if (slot.date !== match.date) return false;
    const start = model.toMinutes(slot.time);
    const otherStart = model.toMinutes(match.time);
    return start < otherStart + duration && start + duration > otherStart;
  }

  function latestPlayed(matches) {
    return matches.filter(match => match.status === "played").reduce((latest, match) => {
      if (!latest || match.date > latest.date || match.date === latest.date && match.time > latest.time) return match;
      return latest;
    }, null);
  }

  function generateSchedule(state, random = Math.random) {
    const teams = state.teams;
    const played = state.matches.filter(match => match.status === "played");
    const preserveResults = played.length > 0;
    let fixtures;

    if (preserveResults) {
      fixtures = state.matches
        .filter(match => match.status !== "played")
        .map(match => ({ id: match.id, round: match.round, homeId: match.homeId, awayId: match.awayId }));
      if (!fixtures.length) throw new Error("No hay partidos pendientes para reorganizar.");
    } else {
      const rounds = roundRobin(teams.map(team => team.id), state.league.format === "double" ? 2 : 1, random);
      fixtures = rounds.flatMap(round => round.fixtures.map(match => ({ ...match, round: round.round })));
    }

    const candidates = availableSlots(state.league);
    const scheduled = [...played];
    const lastPlayed = latestPlayed(played);
    const matches = [];
    let candidateIndex = 0;
    for (const fixture of fixtures) {
      while (candidateIndex < candidates.length) {
        const candidate = candidates[candidateIndex];
        const beforeLastPlayed = lastPlayed && (
          candidate.date < lastPlayed.date ||
          candidate.date === lastPlayed.date &&
            model.toMinutes(candidate.time) < model.toMinutes(lastPlayed.time) + state.league.matchDuration
        );
        if (!beforeLastPlayed && !scheduled.some(match => overlaps(candidate, match, state.league.matchDuration))) break;
        candidateIndex++;
      }
      const slot = candidates[candidateIndex++];
      if (!slot) {
        throw new Error(`No hay suficientes horarios disponibles para programar los ${fixtures.length} partidos pendientes. Amplía las fechas o agrega horarios.`);
      }
      matches.push({
        id: fixture.id || model.createId("match"),
        round: fixture.round,
        homeId: fixture.homeId,
        awayId: fixture.awayId,
        date: slot.date,
        time: slot.time,
        status: "scheduled",
        homeScore: null,
        awayScore: null,
        events: []
      });
      scheduled.push(matches[matches.length - 1]);
    }
    return [...played, ...matches].sort((a, b) => a.round - b.round || a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  }

  function isAvailable(state, dateValue, timeValue) {
    const date = parseDate(dateValue);
    if (!date || !model.validTime(timeValue)) return false;
    const startDate = parseDate(state.league.startDate);
    const endDate = parseDate(state.league.endDate);
    if (!startDate || !endDate || date < startDate || date > endDate) return false;
    const start = model.toMinutes(timeValue);
    const end = start + state.league.matchDuration;
    return state.league.availability.some(slot =>
      slot.day === date.getDay() && start >= model.toMinutes(slot.start) && end <= model.toMinutes(slot.end)
    );
  }

  function moveMatch(state, matchId, date, time) {
    if (state.league.scheduleLocked) throw new Error("El calendario está fijado. Desbloquéalo antes de cambiar horarios.");
    const match = state.matches.find(item => item.id === matchId);
    if (!match || match.status === "played") throw new Error("Solo se pueden reprogramar partidos pendientes.");
    if (!isAvailable(state, date, time)) throw new Error("Ese día y horario no están dentro de la disponibilidad configurada.");
    const proposed = { date, time };
    const lastPlayed = latestPlayed(state.matches);
    if (lastPlayed && (
      date < lastPlayed.date ||
      date === lastPlayed.date &&
        model.toMinutes(time) < model.toMinutes(lastPlayed.time) + state.league.matchDuration
    )) {
      throw new Error("No puedes programar un partido antes de que termine el último partido disputado.");
    }
    if (state.matches.some(item => item.id !== matchId && overlaps(proposed, item, state.league.matchDuration))) {
      throw new Error("Ese horario se cruza con otro partido. Elige un espacio libre.");
    }
    match.date = date;
    match.time = time;
    match.status = "postponed";
    return state;
  }

  global.MiLigaCalendar = Object.freeze({
    roundRobin,
    generateSchedule,
    availableSlots,
    isAvailable,
    moveMatch,
    parseDate
  });
})(window);
