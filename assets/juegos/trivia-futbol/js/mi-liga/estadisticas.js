(function (global) {
  "use strict";

  function getOwnerTeam(state) {
    return state.teams.find(team => team.isOwner);
  }

  function getStandings(state) {
    const table = new Map(state.teams.map(team => [team.id, {
      team,
      played: 0,
      wins: 0,
      draws: 0,
      losses: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0
    }]));

    for (const match of state.matches) {
      if (match.status !== "played") continue;
      const home = table.get(match.homeId);
      const away = table.get(match.awayId);
      if (!home || !away) continue;
      home.played++;
      away.played++;
      home.goalsFor += match.homeScore;
      home.goalsAgainst += match.awayScore;
      away.goalsFor += match.awayScore;
      away.goalsAgainst += match.homeScore;
      if (match.homeScore > match.awayScore) {
        home.wins++;
        home.points += 3;
        away.losses++;
      } else if (match.homeScore < match.awayScore) {
        away.wins++;
        away.points += 3;
        home.losses++;
      } else {
        home.draws++;
        away.draws++;
        home.points++;
        away.points++;
      }
    }

    const manualOrder = new Map(state.league.manualTieBreak.map(item => [item.teamId, item.order]));
    const tieBreakOrder = new Map([
      ...state.teams.filter(team => manualOrder.has(team.id)).sort((left, right) =>
        manualOrder.get(left.id) - manualOrder.get(right.id)
      ),
      ...state.teams.filter(team => !manualOrder.has(team.id))
    ].map((team, index) => [team.id, index]));
    return [...table.values()].map(row => {
      row.goalDifference = row.goalsFor - row.goalsAgainst;
      return row;
    }).sort((left, right) =>
      right.points - left.points ||
      right.goalDifference - left.goalDifference ||
      right.goalsFor - left.goalsFor ||
      tieBreakOrder.get(left.team.id) - tieBreakOrder.get(right.team.id)
    );
  }

  function getPlayerStats(state) {
    const players = new Map(state.players.map(player => [player.id, {
      player,
      appearances: 0,
      goals: 0,
      assists: 0,
      yellowCards: 0,
      redCards: 0,
      cleanSheets: 0
    }]));

    for (const match of state.matches) {
      if (match.status !== "played") continue;
      const ownerIsHome = state.teams.some(team => team.id === match.homeId && team.isOwner);
      const ownerIsAway = state.teams.some(team => team.id === match.awayId && team.isOwner);
      if (!ownerIsHome && !ownerIsAway) continue;
      const conceded = ownerIsHome ? match.awayScore : match.homeScore;
      for (const event of match.events) {
        const row = players.get(event.playerId);
        if (!row || !event.played) continue;
        row.appearances++;
        row.goals += event.goals;
        row.assists += event.assists;
        row.yellowCards += event.yellow;
        row.redCards += event.red;
        if (row.player.position === "portero" && conceded === 0) row.cleanSheets++;
      }
    }

    return [...players.values()].sort((left, right) =>
      right.goals - left.goals ||
      right.assists - left.assists ||
      left.player.name.localeCompare(right.player.name, "es")
    );
  }

  function getOwnerSummary(state) {
    const team = getOwnerTeam(state);
    if (!team) return null;
    const row = getStandings(state).find(item => item.team.id === team.id);
    const matches = state.matches.filter(match =>
      match.status === "played" && (match.homeId === team.id || match.awayId === team.id)
    ).sort((left, right) => right.date.localeCompare(left.date) || right.time.localeCompare(left.time));
    const players = getPlayerStats(state);
    return {
      team,
      standing: row,
      nextMatch: state.matches
        .filter(match => match.status !== "played" && (match.homeId === team.id || match.awayId === team.id))
        .sort((left, right) => left.date.localeCompare(right.date) || left.time.localeCompare(right.time))[0] || null,
      recentMatches: matches.slice(0, 3),
      topScorers: players.filter(item => item.goals > 0).slice(0, 3)
    };
  }

  global.MiLigaStats = Object.freeze({ getOwnerTeam, getStandings, getPlayerStats, getOwnerSummary });
})(window);
