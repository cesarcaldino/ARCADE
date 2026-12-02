(function (global) {
  "use strict";

  function recordResult(state, matchId, homeScore, awayScore, events) {
    const match = state.matches.find(item => item.id === matchId);
    if (!match) throw new Error("No se encontró el partido que quieres actualizar.");
    const home = Number(homeScore);
    const away = Number(awayScore);
    if (!Number.isInteger(home) || !Number.isInteger(away) || home < 0 || away < 0 || home > 99 || away > 99) {
      throw new Error("El marcador debe usar goles enteros entre 0 y 99.");
    }

    const owner = state.teams.find(team => team.isOwner);
    const ownerIsHome = match.homeId === owner?.id;
    const ownerIsAway = match.awayId === owner?.id;
    if (!ownerIsHome && !ownerIsAway && events.length) {
      throw new Error("Las estadísticas individuales solo se capturan en partidos de tu equipo.");
    }
    if (ownerIsHome || ownerIsAway) {
      const ownerGoals = ownerIsHome ? home : away;
      const goalEvents = events.reduce((total, event) => total + event.goals, 0);
      const assists = events.reduce((total, event) => total + event.assists, 0);
      if (goalEvents > ownerGoals || assists > ownerGoals) {
        throw new Error("Los goles o asistencias individuales no pueden superar los goles de tu equipo.");
      }
      for (const event of events) {
        if (!state.players.some(player => player.id === event.playerId)) {
          throw new Error("Un evento apunta a un jugador que ya no existe.");
        }
        if (!event.played && (event.goals || event.assists || event.yellow || event.red)) {
          throw new Error("Marca como participante a cada jugador que tenga estadísticas en este partido.");
        }
        if (event.goals > ownerGoals || event.assists > ownerGoals) {
          throw new Error("Revisa los goles y asistencias asignados a cada jugador.");
        }
      }
    }

    match.homeScore = home;
    match.awayScore = away;
    match.events = events.map(event => ({ ...event }));
    match.status = "played";
    return true;
  }

  function removePlayerFromEvents(state, playerId) {
    if (state.matches.some(match => match.events.some(event => event.playerId === playerId))) {
      throw new Error("No se puede eliminar a este jugador porque tiene estadísticas registradas. Puedes cambiar su estado o conservarlo en la plantilla.");
    }
  }

  global.MiLigaMatches = Object.freeze({ recordResult, removePlayerFromEvents });
})(window);
