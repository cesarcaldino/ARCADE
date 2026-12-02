(function (global) {
  "use strict";

  const model = global.MiLigaModel;
  const calendar = global.MiLigaCalendar;
  const stats = global.MiLigaStats;
  const matches = global.MiLigaMatches;
  const overlay = document.querySelector("#ov");
  const days = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
  const formations = ["4-4-2", "4-3-3", "4-2-3-1", "3-5-2", "5-3-2", "free"];
  const identifierColors = [
    ["Rojo", "#e53935"], ["Coral", "#ff6f61"], ["Naranja", "#f4511e"], ["Mandarina", "#fb8c00"],
    ["Ámbar", "#ffb300"], ["Amarillo", "#fdd835"], ["Lima", "#c0ca33"], ["Verde lima", "#7cb342"],
    ["Verde", "#43a047"], ["Esmeralda", "#00a86b"], ["Verde menta", "#37c987"], ["Turquesa", "#00897b"],
    ["Verde azulado", "#009688"], ["Cian", "#00acc1"], ["Celeste", "#29b6f6"], ["Azul cielo", "#5d9cec"],
    ["Azul", "#1e88e5"], ["Azul intenso", "#2962ff"], ["Índigo", "#3949ab"], ["Violeta", "#5e35b1"],
    ["Morado", "#8e24aa"], ["Lavanda", "#ab47bc"], ["Rosa", "#d81b60"], ["Fucsia", "#ec407a"],
    ["Terracota", "#bf5b3e"], ["Marrón", "#8d6e63"], ["Gris", "#78909c"], ["Grafito", "#37474f"]
  ];
  const views = [
    ["home", "🏟️", "Centro"],
    ["teams", "🛡️", "Equipos"],
    ["squad", "👥", "Plantilla"],
    ["lineup", "📋", "Alineación"],
    ["availability", "🗓️", "Disponibilidad"],
    ["calendar", "📆", "Calendario"],
    ["matches", "⚽", "Partidos"],
    ["table", "🏆", "Tabla"],
    ["stats", "📊", "Estadísticas"],
    ["backup", "💾", "Respaldos"]
  ];
  const viewGroups = [
    ["home", "🏟️", "INICIO", ["home"]],
    ["club", "🛡️", "MI EQUIPO", ["teams", "squad", "lineup"]],
    ["season", "📅", "TEMPORADA", ["availability", "calendar", "matches"]],
    ["reports", "📊", "TABLA Y DATOS", ["table", "stats", "backup"]]
  ];
  let currentView = "home";
  let navigationOpen = false;
  let notice = "";
  let selectedMatchId = "";
  let editingMatchId = "";
  let editingPlayerId = "";
  let dragging = null;
  let suppressMarkerClick = false;

  function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    })[character]);
  }

  function formatDate(value) {
    const date = calendar.parseDate(value);
    return date ? new Intl.DateTimeFormat("es-MX", { day: "numeric", month: "short", year: "numeric" }).format(date) : "Sin fecha";
  }

  function formatTime(value) {
    const [hour, minute] = value.split(":").map(Number);
    const suffix = hour < 12 ? "a. m." : "p. m.";
    return `${hour % 12 || 12}:${String(minute).padStart(2, "0")} ${suffix}`;
  }

  function getTeam(state, teamId) {
    return state.teams.find(team => team.id === teamId);
  }

  function owner(state) {
    return state.teams.find(team => team.isOwner);
  }

  function syncManualTieBreak(state) {
    state.league.manualTieBreak = state.teams.map((team, order) => ({ teamId: team.id, order }));
  }

  function change(mutator, successMessage = "") {
    const scrollTop = overlay.scrollTop;
    try {
      const state = model.getState();
      mutator(state);
      model.save(state);
      notice = successMessage;
      render();
      overlay.scrollTop = scrollTop;
      return true;
    } catch (error) {
      notice = error.message || "No se pudieron guardar los cambios.";
      render();
      overlay.scrollTop = scrollTop;
      return false;
    }
  }

  function render() {
    const state = model.getState();
    const currentTeam = owner(state);
    const currentLeague = state.league.name || "Mi Liga";
    overlay.className = "mi-liga";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Mi Liga");
    for (const child of document.querySelector("#app").children) {
      if (child !== overlay) child.inert = true;
    }
    overlay.innerHTML =
      '<header class="ml-header"><div class="ml-brand"><span class="ml-brand-icon" aria-hidden="true">⚽</span><div><p>ADMINISTRADOR DE FÚTBOL</p><h1>MI LIGA</h1><small>' +
      escapeHtml(currentLeague) + " · " + escapeHtml(currentTeam?.name || "Mi equipo") +
      '</small></div></div><button type="button" class="ml-back" data-action="close">VOLVER AL MENÚ</button></header>' +
      renderNavigation() +
      (notice ? `<p class="ml-notice" role="status">${escapeHtml(notice)}</p>` : "") +
      (model.getLoadWarning() ? `<p class="ml-warning" role="alert">${escapeHtml(model.getLoadWarning())}</p>` : "") +
      renderView(state);
    overlay.querySelector(".ml-menu").addEventListener("toggle", event => {
      navigationOpen = event.currentTarget.open;
    });
    overlay.scrollTop = 0;
    const heading = overlay.querySelector("main h2");
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
  }

  function renderNavigation() {
    const activeView = views.find(([id]) => id === currentView) || views[0];
    return `<details class="ml-menu" ${navigationOpen ? "open" : ""}><summary><span class="ml-menu-icon" aria-hidden="true">☰</span><span class="ml-menu-heading"><b>MENÚ DE MI LIGA</b><small>Estás en ${activeView[2]}</small></span><span class="ml-menu-chevron" aria-hidden="true"></span></summary><nav class="ml-nav" aria-label="Secciones de Mi Liga">` +
      viewGroups.map(([id, icon, title, viewIds]) => {
        const selected = views.find(([viewId]) => viewIds.includes(viewId) && viewId === currentView);
        return `<details class="ml-nav-group" ${selected ? "open" : ""}><summary><span aria-hidden="true">${icon}</span><span><b>${title}</b><small>${selected ? `Actual: ${selected[2]}` : `${viewIds.length} ${viewIds.length === 1 ? "sección" : "secciones"}`}</small></span><span class="ml-menu-chevron" aria-hidden="true"></span></summary><div class="ml-nav-items">` +
          viewIds.map(viewId => {
            const [view, viewIcon, viewTitle] = views.find(([id]) => id === viewId);
            return `<button type="button" data-view="${view}" class="${currentView === view ? "active" : ""}" aria-current="${currentView === view ? "page" : "false"}"><span aria-hidden="true">${viewIcon}</span>${viewTitle}</button>`;
          }).join("") + "</div></details>";
      }).join("") + "</nav></details>";
  }

  function renderView(state) {
    const screens = {
      home: renderHome,
      teams: renderTeams,
      squad: renderSquad,
      lineup: renderLineup,
      availability: renderAvailability,
      calendar: renderCalendar,
      matches: renderMatches,
      table: renderTable,
      stats: renderStats,
      backup: renderBackup
    };
    return `<main class="ml-main">${(screens[currentView] || renderHome)(state)}</main>`;
  }

  function pageTitle(title, description) {
    return `<header class="ml-page-title"><p>MI LIGA · CENTRO DE OPERACIONES</p><h2>${title}</h2><span>${description}</span></header>`;
  }

  function renderHome(state) {
    const summary = stats.getOwnerSummary(state);
    const standing = summary?.standing;
    const topScorer = summary?.topScorers[0];
    const nextMatch = summary?.nextMatch;
    const recent = summary?.recentMatches || [];
    const lastResults = recent.length ? recent.map(match => resultLabel(state, match)).join("") : '<p class="ml-empty">Todavía no hay resultados. Registra el primero cuando juegues.</p>';
    return pageTitle("Tu equipo, a primera vista", "Administra tu liga local y consulta cómo avanza la temporada.") +
      '<section class="ml-dashboard-grid">' +
      `<article class="ml-card ml-team-card"><span class="ml-crest" style="--team-color:${escapeHtml(summary?.team.color || "#37c987")}">${escapeHtml(summary?.team.crest || "⚽")}</span><div><p>MI EQUIPO</p><h3>${escapeHtml(summary?.team.name || "Mi equipo")}</h3><span>${state.players.length} jugadores registrados</span></div><button type="button" data-view="teams">EDITAR EQUIPO</button></article>` +
      `<article class="ml-card ml-stat-card"><span>POSICIÓN</span><b>${standing ? `#${stats.getStandings(state).findIndex(row => row.team.id === summary.team.id) + 1}` : "—"}</b><small>en ${escapeHtml(state.league.name)}</small></article>` +
      `<article class="ml-card ml-stat-card"><span>PARTIDOS</span><b>${standing?.played || 0}</b><small>${standing ? `${standing.wins}G · ${standing.draws}E · ${standing.losses}P` : "Sin resultados aún"}</small></article>` +
      `<article class="ml-card ml-stat-card"><span>GOLES</span><b>${standing?.goalsFor || 0}–${standing?.goalsAgainst || 0}</b><small>a favor · en contra</small></article>` +
      `<article class="ml-card ml-stat-card"><span>GOLEADOR</span><b>${topScorer ? escapeHtml(topScorer.player.name) : "—"}</b><small>${topScorer ? `${topScorer.goals} goles` : "Registra resultados para ver estadísticas"}</small></article>` +
      '<article class="ml-card ml-next-match"><p>PRÓXIMO PARTIDO</p>' +
      (nextMatch ? `<h3>${escapeHtml(getTeam(state, nextMatch.homeId)?.name)} <span>VS</span> ${escapeHtml(getTeam(state, nextMatch.awayId)?.name)}</h3><small>${formatDate(nextMatch.date)} · ${formatTime(nextMatch.time)}</small><button type="button" data-action="open-match" data-id="${nextMatch.id}">VER PARTIDO</button>` : '<p class="ml-empty">Aún no hay partidos programados.</p><button type="button" data-view="availability">CONFIGURAR CALENDARIO</button>') +
      '</article><article class="ml-card"><p class="ml-card-title">ÚLTIMOS RESULTADOS</p><div class="ml-recent-list">' + lastResults + '</div></article>' +
      '<article class="ml-card ml-quick-links"><p class="ml-card-title">ATAJOS</p><div>' +
      '<button type="button" data-view="teams">🏟️ Liga y equipos</button><button type="button" data-view="squad">👥 Mi plantilla</button><button type="button" data-view="lineup">📋 Alineación</button><button type="button" data-view="calendar">📆 Rol de juegos</button><button type="button" data-view="table">🏆 Tabla local</button><button type="button" data-view="backup">💾 Importar / exportar</button>' +
      '</div></article></section>';
  }

  function resultLabel(state, match) {
    const home = getTeam(state, match.homeId);
    const away = getTeam(state, match.awayId);
    return `<p><span>${escapeHtml(home?.name || "Equipo")} ${match.homeScore}–${match.awayScore} ${escapeHtml(away?.name || "Equipo")}</span><small>${formatDate(match.date)}</small></p>`;
  }

  function renderTeams(state) {
    const team = owner(state);
    const rosterLocked = state.matches.length > 0;
    const rivals = state.teams.filter(item => !item.isOwner);
    const maxRivals = model.maxTeams - 1;
    const rivalLimitReached = rivals.length >= maxRivals;
    return pageTitle("Liga y equipos", "Configura tu club y registra a los rivales que participan.") +
      '<section class="ml-card"><h3>DATOS DE LA LIGA Y MI EQUIPO</h3><form data-form="league-team" class="ml-form-grid">' +
      `<label>Nombre de la liga<input name="leagueName" maxlength="40" required value="${escapeHtml(state.league.name)}"></label>` +
      `<label>Nombre de mi equipo<input name="ownerName" maxlength="40" required value="${escapeHtml(team.name)}"></label>` +
      `<label>Escudo<select name="ownerCrest">${crestOptions(team.crest)}</select></label>` +
      identifierColorField("Color identificador", "ownerColor", team.color) +
      '<button type="submit" class="ml-primary">GUARDAR PERFIL</button></form></section>' +
      '<section class="ml-card"><div class="ml-section-heading"><div><h3>EQUIPOS PARTICIPANTES</h3><p>Tu club y los equipos rivales de la liga.</p></div><div class="ml-team-counts"><span class="ml-pill">' + state.teams.length + " equipos</span><span class=\"ml-pill ml-rival-count\"><b>EQUIPOS RIVALES</b><span>" + rivals.length + " / " + maxRivals + "</span></span></div></div>" +
      '<div class="ml-team-list">' + state.teams.map((item, index) =>
        `<article class="ml-team-row"><span class="ml-crest" style="--team-color:${escapeHtml(item.color)}">${escapeHtml(item.crest)}</span><div><b>${escapeHtml(item.name)}</b><small>${item.isOwner ? "MI EQUIPO" : "RIVAL"}</small></div>` +
        `<div class="ml-row-actions"><button type="button" data-action="team-order" data-index="${index}" data-delta="-1" aria-label="Subir en orden de desempate" ${index === 0 ? "disabled" : ""}>↑</button><button type="button" data-action="team-order" data-index="${index}" data-delta="1" aria-label="Bajar en orden de desempate" ${index >= state.teams.length - 1 ? "disabled" : ""}>↓</button>` +
        (item.isOwner ? '<span class="ml-tag">PLANTILLA PROPIA</span>' : `<button type="button" data-action="remove-team" data-id="${item.id}" ${rosterLocked ? "disabled" : ""}>ELIMINAR</button>`) + '</div>' +
        '</article>').join("") + '</div>' +
      (rosterLocked ? '<p class="ml-help">Los participantes quedan vinculados al rol. Si aún no hay resultados, puedes borrar el calendario desde esa sección; si ya se disputaron partidos, reinicia Mi Liga desde Respaldos para empezar otra competición.</p>' : "") +
      (!rosterLocked ? '<form data-form="add-team" class="ml-form-grid ml-add-team"><h4>AGREGAR EQUIPO</h4><label>Tipo de equipo<select name="teamType" data-action="team-type"><option value="rival">Equipo rival</option><option value="owner">Mi equipo</option></select></label><p class="ml-help ml-team-type-help" data-team-type-help>Se agregará como rival de la liga.</p><label>Nombre<input name="name" maxlength="40" required placeholder="Ej. Deportivo Central"></label><label>Escudo<select name="crest">' + crestOptions("🛡️") + '</select></label>' + identifierColorField("Color identificador", "color", "#5d9cec") + `<button type="submit" class="ml-primary" ${rivalLimitReached ? "disabled" : ""}>AGREGAR EQUIPO</button>` + (rivalLimitReached ? `<p class="ml-help ml-team-limit">Llegaste al máximo de ${maxRivals} equipos rivales.</p>` : "") + '</form>' : "") +
      '<p class="ml-help">Usa las flechas para decidir el desempate manual después de puntos, diferencia y goles a favor.</p></section>';
  }

  function identifierColorField(label, name, selected) {
    const color = selected.toLowerCase();
    const options = [...identifierColors];
    if (!options.some(([, value]) => value === color)) options.push(["Color actual", selected]);
    return `<label class="ml-color-field">${label}<span class="ml-color-control"><span class="ml-color-swatch" data-color-preview style="--color-preview:${escapeHtml(selected)}" aria-hidden="true"></span>` +
      `<select name="${name}" data-color-select>${options.map(([title, value]) =>
        `<option value="${escapeHtml(value)}" ${value.toLowerCase() === color ? "selected" : ""}>${escapeHtml(title)}</option>`
      ).join("")}</select></span><small>Elige uno de los 28 colores disponibles.</small></label>`;
  }

  function crestOptions(selected) {
    return ["⚽", "🛡️", "⭐", "🔥", "🦅", "🐺", "🐉", "🌵", "🦁", "🏆"].map(icon =>
      `<option value="${icon}" ${icon === selected ? "selected" : ""}>${icon}</option>`
    ).join("");
  }

  function renderSquad(state) {
    const player = state.players.find(item => item.id === editingPlayerId);
    const currentValue = (key, fallback = "") => escapeHtml(player?.[key] ?? fallback);
    return pageTitle("Mi plantilla", "Registra titulares y suplentes. El número de camiseta no se repite.") +
      `<section class="ml-card"><h3>${player ? "EDITAR JUGADOR" : "AGREGAR JUGADOR"}</h3><form data-form="player" class="ml-form-grid">` +
      `<input type="hidden" name="id" value="${player?.id || ""}">` +
      `<label>Nombre<input name="name" maxlength="40" required value="${currentValue("name")}" placeholder="Nombre del jugador"></label>` +
      `<label>Número de camiseta<input name="number" type="number" min="0" max="99" required value="${currentValue("number", "10")}"></label>` +
      `<label>Posición<select name="position">${model.positions.map(position => `<option ${player?.position === position ? "selected" : ""} value="${position}">${position[0].toUpperCase() + position.slice(1)}</option>`).join("")}</select></label>` +
      `<label>Edad (opcional)<input name="age" type="number" min="5" max="100" value="${currentValue("age")}"></label>` +
      `<label>Avatar<select name="avatar">${crestOptions(player?.avatar || "⚽")}</select></label>` +
      `<label>Estado<select name="status">${model.playerStatuses.map(status => `<option value="${status}" ${player?.status === status || !player && status === "disponible" ? "selected" : ""}>${status[0].toUpperCase() + status.slice(1)}</option>`).join("")}</select></label>` +
      '<div class="ml-form-actions"><button class="ml-primary" type="submit">' + (player ? "GUARDAR CAMBIOS" : "AGREGAR A LA PLANTILLA") + '</button>' +
      (player ? '<button type="button" data-action="cancel-player-edit">CANCELAR</button>' : "") + '</div></form></section>' +
      '<section class="ml-card"><div class="ml-section-heading"><h3>JUGADORES REGISTRADOS</h3><span class="ml-pill">' + state.players.length + " integrantes</span></div>" +
      (state.players.length ? '<div class="ml-player-list">' + state.players.map(item =>
        `<article class="ml-player-row"><span class="ml-player-avatar">${escapeHtml(item.avatar)}</span><b class="ml-player-number">#${item.number}</b><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.position)} · ${item.age ? item.age + " años · " : ""}${escapeHtml(item.status)}</small></div><div class="ml-row-actions"><button type="button" data-action="edit-player" data-id="${item.id}">EDITAR</button><button type="button" data-action="remove-player" data-id="${item.id}">ELIMINAR</button></div></article>`
      ).join("") + '</div>' : '<p class="ml-empty">Tu plantilla está vacía. Agrega jugadores para preparar una alineación.</p>') + '</section>';
  }

  function renderLineup(state) {
    const starters = state.lineup.starters.map(id => state.players.find(player => player.id === id)).filter(Boolean);
    const positions = new Map(state.lineup.positions.map(position => [position.playerId, position]));
    const available = state.players.filter(player => !state.lineup.starters.includes(player.id));
    return pageTitle("Alineación", "Elige hasta once titulares y arrástralos para ajustar su posición.") +
      `<section class="ml-card ml-lineup-controls"><label>FORMACIÓN<select name="formation" data-action="formation">${formations.map(formation => `<option value="${formation}" ${state.lineup.formation === formation ? "selected" : ""}>${formation === "free" ? "Libre" : formation}</option>`).join("")}</select></label><button type="button" class="ml-primary" data-action="apply-formation">APLICAR FORMACIÓN</button><span>${starters.length}/11 titulares</span></section>` +
      '<section class="ml-pitch-wrap"><div class="ml-pitch" aria-label="Cancha de fútbol, arrastra a tus jugadores para cambiar su posición"><div class="ml-pitch-half"></div><div class="ml-pitch-center"></div><div class="ml-pitch-circle"></div><div class="ml-pitch-box ml-pitch-box-top"></div><div class="ml-pitch-box ml-pitch-box-bottom"></div><div class="ml-pitch-goal ml-pitch-goal-top"></div><div class="ml-pitch-goal ml-pitch-goal-bottom"></div>' +
      starters.map(player => {
        const point = positions.get(player.id) || { x: 50, y: 80 };
        return `<button type="button" class="ml-pitch-player" data-action="remove-starter" data-player-id="${player.id}" style="--player-color:${escapeHtml(owner(state)?.color || "#e05260")};left:${point.x}%;top:${point.y}%" aria-label="#${player.number} ${escapeHtml(player.name)}. Pulsa para retirar o arrastra para mover. Usa las flechas para ajustar la posición." title="${escapeHtml(player.name)} · #${player.number} (pulsa para retirar, arrastra para mover)"><b>${player.number}</b><small>${escapeHtml(player.name)}</small><span class="ml-remove-player" aria-hidden="true">×</span></button>`;
      }).join("") + '</div></section>' +
      '<section class="ml-card"><div class="ml-section-heading"><h3>SUPLENTES DISPONIBLES</h3><span class="ml-pill">' + available.length + " disponibles</span></div>" +
      (available.length ? '<div class="ml-bench-list">' + available.map(player =>
        `<article class="ml-bench-player"><span class="ml-player-avatar">${escapeHtml(player.avatar)}</span><div><b>#${player.number} · ${escapeHtml(player.name)}</b><small>${escapeHtml(player.position)} · ${escapeHtml(player.status)}</small></div><button type="button" data-action="add-starter" data-id="${player.id}" ${starters.length >= 11 || player.status !== "disponible" ? "disabled" : ""}>${player.status === "disponible" ? "AL ONCE ›" : "NO DISPONIBLE"}</button></article>`
      ).join("") + '</div>' : '<p class="ml-empty">' + (starters.length >= 11 ? "Ya tienes once titulares. Pulsa × en la cancha para hacer un cambio." : "Agrega jugadores disponibles a tu plantilla para completar el equipo.") + '</p>') + '</section>';
  }

  function applyFormation(state, formation) {
    const lines = formation === "free" ? [] : formation.split("-").map(Number);
    const selected = state.lineup.starters.map(id => state.players.find(player => player.id === id)).filter(Boolean);
    const goalkeeper = selected.find(player => player.position === "portero") || selected[0];
    const outfield = selected.filter(player => player !== goalkeeper);
    const positions = [];
    if (goalkeeper) positions.push({ playerId: goalkeeper.id, x: 50, y: 91 });
    let index = 0;
    lines.forEach((count, lineIndex) => {
      const y = 76 - lineIndex * (46 / Math.max(1, lines.length - 1));
      for (let player = 0; player < count && index < outfield.length; player++, index++) {
        positions.push({ playerId: outfield[index].id, x: (player + 1) * 100 / (count + 1), y });
      }
    });
    for (; index < outfield.length; index++) {
      const row = Math.floor(index / 5);
      const column = index % 5;
      positions.push({ playerId: outfield[index].id, x: (column + 1) * 100 / 6, y: 70 - row * 17 });
    }
    state.lineup.formation = formation;
    state.lineup.positions = positions;
  }

  function renderAvailability(state) {
    const league = state.league;
    const dayCards = days.map((day, dayIndex) => {
      const slots = league.availability.filter(slot => slot.day === dayIndex);
      const upcoming = state.matches.filter(match => match.status !== "played" && calendar.parseDate(match.date)?.getDay() === dayIndex);
      return `<article class="ml-day-card"><h4>${day}</h4>${slots.length ? slots.map(slot =>
        `<p>${formatTime(slot.start)}–${formatTime(slot.end)} <button type="button" data-action="remove-slot" data-day="${slot.day}" data-start="${slot.start}" data-end="${slot.end}" aria-label="Eliminar horario">×</button></p>`
      ).join("") : '<small>Sin horarios disponibles</small>'}${upcoming.length ? `<div class="ml-day-matches">${upcoming.map(match => `<small>${formatDate(match.date)} · ${formatTime(match.time)} · ${escapeHtml(getTeam(state, match.homeId)?.name)} vs. ${escapeHtml(getTeam(state, match.awayId)?.name)}</small>`).join("")}</div>` : '<small>No hay partidos ocupando horarios.</small>'}</article>`;
    }).join("");
    return pageTitle("Disponibilidad", "Define el rango de la liga, su formato y cuándo se pueden jugar los partidos.") +
      '<section class="ml-card"><h3>CONFIGURACIÓN DE LA COMPETICIÓN</h3><form data-form="schedule-settings" class="ml-form-grid">' +
      `<label>Nombre de la liga<input name="name" maxlength="40" required value="${escapeHtml(league.name)}"></label><label>Inicio<input name="startDate" type="date" required value="${league.startDate}"></label><label>Fin<input name="endDate" type="date" required value="${league.endDate}"></label>` +
      `<label>Duración del partido<select name="matchDuration">${[30, 45, 60, 90, 120].map(value => `<option value="${value}" ${league.matchDuration === value ? "selected" : ""}>${value} minutos</option>`).join("")}</select></label>` +
      `<label>Formato<select name="format"><option value="single" ${league.format === "single" ? "selected" : ""}>Una vuelta</option><option value="double" ${league.format === "double" ? "selected" : ""}>Dos vueltas (localía invertida)</option></select></label>` +
      '<button type="submit" class="ml-primary">GUARDAR CONFIGURACIÓN</button></form><p class="ml-help">Los cambios no alteran automáticamente un calendario existente. Genera uno nuevo cuando quieras aplicar la disponibilidad actualizada.</p></section>' +
      '<section class="ml-card"><h3>HORARIOS DISPONIBLES CADA SEMANA</h3><form data-form="availability" class="ml-form-grid ml-add-slot">' +
      `<label>Día<select name="day">${days.map((day, index) => `<option value="${index}">${day}</option>`).join("")}</select></label><label>Desde<input type="time" name="start" value="18:00" required></label><label>Hasta<input type="time" name="end" value="19:00" required></label><button type="submit" class="ml-primary">AGREGAR HORARIO</button></form>` +
      `<div class="ml-day-grid">${dayCards}</div></section>`;
  }

  function matchCard(state, match) {
    const home = getTeam(state, match.homeId);
    const away = getTeam(state, match.awayId);
    const editing = editingMatchId === match.id;
    const played = match.status === "played";
    return `<article class="ml-match-card ${played ? "is-played" : ""}"><div class="ml-match-meta"><span>JORNADA ${match.round}</span><b class="ml-status ${played ? "played" : match.status}">${played ? "DISPUTADO" : match.status === "postponed" ? "REPROGRAMADO" : "PENDIENTE"}</b></div>` +
      `<h4><span class="ml-team-name" style="--team-color:${escapeHtml(home?.color || "#37c987")}">${escapeHtml(home?.crest || "⚽")} ${escapeHtml(home?.name || "Equipo")}</span>` +
      `<strong>${played ? `${match.homeScore} – ${match.awayScore}` : "VS"}</strong><span class="ml-team-name" style="--team-color:${escapeHtml(away?.color || "#5d9cec")}">${escapeHtml(away?.crest || "⚽")} ${escapeHtml(away?.name || "Equipo")}</span></h4>` +
      `<p>${formatDate(match.date)} · ${formatTime(match.time)}</p>` +
      (editing ? `<form data-form="kickoff" class="ml-kickoff-form"><input type="hidden" name="id" value="${match.id}"><label>Fecha<input type="date" name="date" required value="${match.date}"></label><label>Hora<input type="time" name="time" required value="${match.time}"></label><button type="submit" class="ml-primary">GUARDAR HORARIO</button><button type="button" data-action="cancel-kickoff">CANCELAR</button></form>` : "") +
      `<div class="ml-match-actions"><button type="button" data-action="open-match" data-id="${match.id}">${played ? "CORREGIR RESULTADO" : "REGISTRAR RESULTADO"}</button>` +
      (!played ? `<button type="button" data-action="edit-kickoff" data-id="${match.id}" ${state.league.scheduleLocked ? "disabled" : ""}>REPROGRAMAR</button>` : "") + '</div></article>';
  }

  function renderCalendar(state) {
    const generated = state.matches.length > 0;
    if (!generated) return pageTitle("Calendario y rol", "Genera el calendario para ver las jornadas, descansos y horarios.") +
      '<section class="ml-card ml-empty-state"><span>📆</span><h3>Todavía no hay un rol de juegos</h3><p>Registra al menos dos equipos y configura las fechas y horarios disponibles.</p><div class="ml-empty-actions"><button type="button" data-view="teams">REVISAR EQUIPOS</button><button type="button" data-view="availability">CONFIGURAR DISPONIBILIDAD</button><button type="button" class="ml-primary" data-action="generate">GENERAR ROL DE JUEGOS</button></div></section>';
    const grouped = new Map();
    for (const match of state.matches) {
      if (!grouped.has(match.round)) grouped.set(match.round, []);
      grouped.get(match.round).push(match);
    }
    const rounds = [...grouped.entries()].sort((a, b) => a[0] - b[0]).map(([round, roundMatches]) => {
      const participating = new Set(roundMatches.flatMap(match => [match.homeId, match.awayId]));
      const bye = state.teams.find(team => !participating.has(team.id));
      return `<section class="ml-round"><header><h3>JORNADA ${round}</h3>${bye ? `<span>DESCANSA: ${escapeHtml(bye.name)}</span>` : ""}</header><div class="ml-match-list">${roundMatches.map(match => matchCard(state, match)).join("")}</div></section>`;
    }).join("");
    return pageTitle("Calendario y rol", "Consulta los partidos por jornada; fija el rol o reprograma un encuentro pendiente.") +
      `<div class="ml-schedule-toolbar"><span>${state.matches.filter(match => match.status === "played").length} disputados · ${state.matches.filter(match => match.status !== "played").length} pendientes</span><button type="button" data-action="toggle-lock">${state.league.scheduleLocked ? "🔒 DESBLOQUEAR CALENDARIO" : "🔓 FIJAR CALENDARIO"}</button><button type="button" class="ml-primary" data-action="generate" ${state.league.scheduleLocked || !state.matches.some(match => match.status !== "played") ? "disabled" : ""}>${state.matches.some(match => match.status === "played") ? "REORGANIZAR PENDIENTES" : "GENERAR NUEVO ROL"}</button><button type="button" data-action="clear-schedule" ${state.league.scheduleLocked || state.matches.some(match => match.status === "played") ? "disabled" : ""}>BORRAR ROL PENDIENTE</button></div>` +
      rounds;
  }

  function renderMatches(state) {
    const match = state.matches.find(item => item.id === selectedMatchId);
    if (match) return renderMatchDetail(state, match);
    const sorted = [...state.matches].sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
    const played = sorted.filter(item => item.status === "played");
    const pending = sorted.filter(item => item.status !== "played");
    return pageTitle("Partidos y resultados", "Registra marcadores, goleadores, asistencias y tarjetas; corregir un resultado recalcula todo.") +
      (pending.length ? `<section class="ml-card"><h3>PRÓXIMOS Y PENDIENTES</h3><div class="ml-match-list">${pending.map(item => matchCard(state, item)).join("")}</div></section>` : "") +
      (played.length ? `<section class="ml-card"><h3>HISTORIAL DE RESULTADOS</h3><div class="ml-match-list">${played.map(item => matchCard(state, item)).join("")}</div></section>` : "") +
      (!sorted.length ? '<section class="ml-card ml-empty-state"><span>⚽</span><h3>No hay partidos registrados</h3><p>Genera primero un rol de juegos para comenzar.</p><button type="button" data-view="calendar">IR AL CALENDARIO</button></section>' : "");
  }

  function renderMatchDetail(state, match) {
    const home = getTeam(state, match.homeId);
    const away = getTeam(state, match.awayId);
    const ownerTeam = owner(state);
    const ownerParticipates = match.homeId === ownerTeam?.id || match.awayId === ownerTeam?.id;
    const currentEvents = new Map(match.events.map(event => [event.playerId, event]));
    const playerEvents = ownerParticipates && state.players.length
      ? '<h3>ESTADÍSTICAS DE ' + escapeHtml(ownerTeam.name) + '</h3><p class="ml-help">Marca quién jugó y registra sus goles, asistencias y tarjetas. Los totales individuales no pueden superar el marcador del equipo.</p><div class="ml-event-table"><div class="ml-event-head"><span>Jugador</span><span>Jugó</span><span>Goles</span><span>Asist.</span><span>🟨</span><span>🟥</span></div>' + state.players.map(player => {
        const event = currentEvents.get(player.id) || { played: false, goals: 0, assists: 0, yellow: 0, red: 0 };
        return `<div class="ml-event-row" data-player-row="${player.id}"><b>#${player.number} ${escapeHtml(player.name)}</b><label class="ml-participated"><input aria-label="Participó: ${escapeHtml(player.name)}" type="checkbox" name="played" ${event.played ? "checked" : ""}></label><input aria-label="Goles de ${escapeHtml(player.name)}" name="goals" type="number" min="0" max="20" value="${event.goals}"><input aria-label="Asistencias de ${escapeHtml(player.name)}" name="assists" type="number" min="0" max="20" value="${event.assists}"><input aria-label="Tarjetas amarillas de ${escapeHtml(player.name)}" name="yellow" type="number" min="0" max="20" value="${event.yellow}"><input aria-label="Tarjetas rojas de ${escapeHtml(player.name)}" name="red" type="number" min="0" max="20" value="${event.red}"></div>`;
      }).join("") + '</div>'
      : ownerParticipates
        ? '<p class="ml-empty">Agrega jugadores a tu plantilla para capturar estadísticas individuales. El marcador se puede registrar igualmente.</p>'
        : '<p class="ml-help">Partido entre rivales. Registra el marcador para actualizar la tabla; las estadísticas individuales se capturan en los encuentros de tu equipo.</p>';
    return pageTitle("Registro del partido", `${escapeHtml(home?.name)} vs. ${escapeHtml(away?.name)} · Jornada ${match.round}`) +
      `<section class="ml-card"><p class="ml-help">${formatDate(match.date)} · ${formatTime(match.time)}</p><form data-form="result" class="ml-result-form"><input type="hidden" name="id" value="${match.id}">` +
      `<div class="ml-score-input"><label>${escapeHtml(home?.name)}<input name="homeScore" type="number" min="0" max="99" required value="${match.status === "played" ? match.homeScore : 0}"></label><strong>–</strong><label>${escapeHtml(away?.name)}<input name="awayScore" type="number" min="0" max="99" required value="${match.status === "played" ? match.awayScore : 0}"></label></div>` +
      playerEvents +
      '<div class="ml-form-actions"><button type="submit" class="ml-primary">' + (match.status === "played" ? "GUARDAR CORRECCIÓN" : "GUARDAR RESULTADO") + '</button><button type="button" data-action="back-matches">VOLVER A PARTIDOS</button></div></form></section>';
  }

  function renderTable(state) {
    const standings = stats.getStandings(state);
    return pageTitle("Tabla local", "Los puntos y las estadísticas se calculan a partir de los partidos disputados.") +
      '<section class="ml-card"><div class="ml-scoring-rules"><b>VICTORIA · 3 PTS</b><b>EMPATE · 1 PTS</b><b>DERROTA · 0 PTS</b></div><div class="ml-table-scroll"><table class="ml-standings"><thead><tr><th>POS</th><th>EQUIPO</th><th>PJ</th><th>PG</th><th>PE</th><th>PP</th><th>GF</th><th>GC</th><th>DG</th><th>PTS</th></tr></thead><tbody>' +
      standings.map((row, index) => `<tr class="${row.team.isOwner ? "is-owner" : ""}"><td>${index + 1}</td><th scope="row"><span class="ml-table-crest" style="--team-color:${escapeHtml(row.team.color)}">${escapeHtml(row.team.crest)}</span>${escapeHtml(row.team.name)}</th><td>${row.played}</td><td>${row.wins}</td><td>${row.draws}</td><td>${row.losses}</td><td>${row.goalsFor}</td><td>${row.goalsAgainst}</td><td>${row.goalDifference > 0 ? "+" : ""}${row.goalDifference}</td><td><b>${row.points}</b></td></tr>`).join("") +
      '</tbody></table></div><p class="ml-help">Orden: puntos, diferencia de goles, goles a favor y desempate manual.</p></section>';
  }

  function renderStats(state) {
    const rows = stats.getPlayerStats(state);
    const scorers = [...rows].sort((a, b) => b.goals - a.goals || b.appearances - a.appearances);
    const assists = [...rows].sort((a, b) => b.assists - a.assists || b.appearances - a.appearances);
    const keepers = rows.filter(row => row.player.position === "portero").sort((a, b) => b.cleanSheets - a.cleanSheets);
    const mostActive = [...rows].sort((a, b) => b.appearances - a.appearances)[0];
    const ranking = (items, field, suffix) => items.length ? items.map((row, index) =>
      `<li><b>${index + 1}. #${row.player.number} ${escapeHtml(row.player.name)}</b><span>${row[field]} ${suffix} · ${row.appearances} PJ</span></li>`
    ).join("") : '<li class="ml-empty">Se completará al registrar partidos.</li>';
    return pageTitle("Estadísticas", "Rankings individuales calculados desde los eventos de los partidos.") +
      `<section class="ml-stat-rankings"><article class="ml-card"><h3>⚽ MÁXIMOS GOLEADORES</h3><ol>${ranking(scorers.filter(row => row.goals), "goals", "goles")}</ol></article>` +
      `<article class="ml-card"><h3>🎯 MÁXIMOS ASISTENTES</h3><ol>${ranking(assists.filter(row => row.assists), "assists", "asistencias")}</ol></article>` +
      `<article class="ml-card"><h3>🧤 PORTERÍAS EN CERO</h3><ol>${ranking(keepers.filter(row => row.cleanSheets), "cleanSheets", "porterías")}</ol></article>` +
      `<article class="ml-card"><h3>🟨 DISCIPLINA</h3><div class="ml-discipline-list">${rows.map(row =>
        `<p><b>#${row.player.number} ${escapeHtml(row.player.name)}</b><span>${row.yellowCards} 🟨 · ${row.redCards} 🟥 · ${escapeHtml(row.player.status)}</span></p>`
      ).join("") || '<p class="ml-empty">Agrega jugadores a tu plantilla para ver el historial disciplinario.</p>'}</div></article>` +
      `<article class="ml-card"><h3>⏱️ MÁS PARTICIPACIONES</h3>${mostActive?.appearances ? `<p class="ml-featured-player">#${mostActive.player.number} ${escapeHtml(mostActive.player.name)} · ${mostActive.appearances} partidos</p>` : '<p class="ml-empty">Aún no hay participaciones registradas.</p>'}</article></section>` +
      `<section class="ml-card"><h3>HISTORIAL INDIVIDUAL</h3><div class="ml-player-histories">${state.players.map(player => {
        const history = state.matches.filter(match => match.status === "played" && match.events.some(event => event.playerId === player.id && event.played))
          .sort((a, b) => b.date.localeCompare(a.date));
        return `<details><summary>#${player.number} ${escapeHtml(player.name)} · ${history.length} partidos</summary>${history.length ? `<ul>${history.map(match => {
          const event = match.events.find(item => item.playerId === player.id);
          const home = getTeam(state, match.homeId);
          const away = getTeam(state, match.awayId);
          return `<li>${formatDate(match.date)} · ${escapeHtml(home?.name)} ${match.homeScore}–${match.awayScore} ${escapeHtml(away?.name)} · ${event.goals} G · ${event.assists} A · ${event.yellow} 🟨 · ${event.red} 🟥</li>`;
        }).join("")}</ul>` : '<p class="ml-empty">Sin participaciones registradas.</p>'}</details>`;
      }).join("") || '<p class="ml-empty">Agrega jugadores para crear historiales individuales.</p>'}</div></section>` +
      '<p class="ml-help">Las porterías en cero se cuentan para el portero titular registrado que participó en un partido sin goles en contra.</p>';
  }

  function renderBackup() {
    return pageTitle("Respaldos y datos", "Exporta una copia de tu liga o recupérala desde un archivo JSON.") +
      '<section class="ml-card ml-backup-card"><span>💾</span><h3>TUS DATOS SE GUARDAN AUTOMÁTICAMENTE</h3><p>El respaldo incluye equipos, jugadores, calendario, resultados, alineaciones y estadísticas.</p><button type="button" class="ml-primary" data-action="export">DESCARGAR RESPALDO JSON</button>' +
      '<label class="ml-import-label">Importar respaldo<input type="file" accept="application/json,.json" data-action="import"></label></section>' +
      '<section class="ml-card ml-danger-zone"><h3>REINICIAR MI LIGA</h3><p>Elimina la información local de Mi Liga y vuelve al estado inicial. Esta acción requiere confirmación.</p><button type="button" data-action="reset">REINICIAR MI LIGA</button></section>';
  }

  function renderMatchList(state) {
    return state.matches.filter(match => match.status !== "played")
      .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time));
  }

  function saveState(mutator, successMessage) {
    return change(mutator, successMessage);
  }

  function generateRole() {
    const state = model.getState();
    if (state.league.scheduleLocked) {
      notice = "Desbloquea el calendario antes de generar otro rol.";
      render();
      return;
    }
    if (state.matches.length && !global.confirm(state.matches.some(match => match.status === "played")
      ? "Se reorganizarán solo los partidos pendientes. Los partidos disputados y sus estadísticas se conservarán. ¿Continuar?"
      : "Se reemplazará el rol pendiente por uno nuevo. ¿Continuar?")) return;
    change(draft => { draft.matches = calendar.generateSchedule(draft); }, "Rol de juegos actualizado.");
  }

  function downloadBackup() {
    try {
      const blob = new Blob([model.exportData()], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `mi-liga-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
      link.click();
      URL.revokeObjectURL(url);
      notice = "Respaldo descargado.";
      render();
    } catch (error) {
      notice = `No se pudo exportar el respaldo: ${error.message}`;
      render();
    }
  }

  async function importBackup(file) {
    if (!file) return;
    try {
      const raw = await file.text();
      if (!global.confirm("Importar este respaldo reemplazará los datos actuales de Mi Liga. ¿Continuar?")) return;
      model.importData(raw);
      currentView = "home";
      notice = "Respaldo importado correctamente.";
    } catch (error) {
      notice = error.message || "No se pudo importar el respaldo.";
    }
    render();
  }

  function eventRows(form) {
    return [...form.querySelectorAll("[data-player-row]")].map(row => ({
      playerId: row.dataset.playerRow,
      played: row.querySelector('[name="played"]').checked,
      goals: Number(row.querySelector('[name="goals"]').value || 0),
      assists: Number(row.querySelector('[name="assists"]').value || 0),
      yellow: Number(row.querySelector('[name="yellow"]').value || 0),
      red: Number(row.querySelector('[name="red"]').value || 0)
    }));
  }

  function handleForm(form) {
    const data = new FormData(form);
    const value = name => data.get(name);
    if (form.dataset.form === "league-team") {
      return saveState(state => {
        state.league.name = String(value("leagueName")).trim();
        const team = owner(state);
        const name = String(value("ownerName")).trim();
        if (state.teams.some(item => !item.isOwner && item.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) {
          throw new Error("Ya existe un equipo rival con ese nombre.");
        }
        team.name = name;
        team.crest = String(value("ownerCrest"));
        team.color = String(value("ownerColor"));
      }, "Perfil de liga y equipo guardado.");
    }
    if (form.dataset.form === "add-team") {
      const isNewOwner = value("teamType") === "owner";
      if (isNewOwner && !global.confirm("El nuevo club será Mi equipo, el actual pasará a ser rival y conservarás la plantilla en el nuevo. ¿Continuar?")) return false;
      return saveState(state => {
        if (state.matches.length) throw new Error("No se pueden agregar equipos después de crear el calendario. Reinícialo primero.");
        if (state.teams.length >= model.maxTeams) throw new Error(`La liga permite un máximo de ${model.maxTeams - 1} equipos rivales.`);
        const name = String(value("name")).trim();
        if (state.teams.some(team => team.name.trim().toLocaleLowerCase() === name.toLocaleLowerCase())) throw new Error("Ya existe un equipo con ese nombre.");
        const team = { id: model.createId("team"), name, crest: String(value("crest")), color: String(value("color")), isOwner: false };
        state.teams.push(team);
        if (isNewOwner) model.setOwner(state, team.id);
        syncManualTieBreak(state);
      }, isNewOwner ? "Nuevo Mi equipo asignado; tu plantilla se conserva." : "Equipo rival agregado a la liga.");
    }
    if (form.dataset.form === "player") {
      const id = String(value("id") || "");
      return saveState(state => {
        const name = String(value("name")).trim();
        const number = Number(value("number"));
        if (state.players.some(player => player.number === number && player.id !== id)) throw new Error("Ese número de camiseta ya está asignado.");
        const player = {
          id: id || model.createId("player"),
          name,
          number,
          position: String(value("position")),
          age: value("age") === "" ? null : Number(value("age")),
          avatar: String(value("avatar")),
          status: String(value("status"))
        };
        if (id) {
          const index = state.players.findIndex(item => item.id === id);
          if (index < 0) throw new Error("No se encontró el jugador que quieres editar.");
          state.players[index] = player;
        } else state.players.push(player);
        if (player.status !== "disponible") {
          state.lineup.starters = state.lineup.starters.filter(playerId => playerId !== player.id);
          state.lineup.positions = state.lineup.positions.filter(position => position.playerId !== player.id);
        }
        state.lineup.bench = state.players.map(item => item.id).filter(playerId => !state.lineup.starters.includes(playerId));
        editingPlayerId = "";
      }, id ? "Datos del jugador actualizados." : "Jugador agregado a la plantilla.");
    }
    if (form.dataset.form === "schedule-settings") {
      return saveState(state => {
        const startDate = String(value("startDate"));
        const endDate = String(value("endDate"));
        if (!calendar.parseDate(startDate) || !calendar.parseDate(endDate) || startDate > endDate) {
          throw new Error("Elige fechas de inicio y finalización válidas y en orden.");
        }
        state.league.name = String(value("name")).trim();
        state.league.startDate = startDate;
        state.league.endDate = endDate;
        state.league.matchDuration = Number(value("matchDuration"));
        state.league.format = String(value("format"));
      }, "Configuración de la competición guardada.");
    }
    if (form.dataset.form === "availability") {
      return saveState(state => {
        const slot = { day: Number(value("day")), start: String(value("start")), end: String(value("end")) };
        if (!model.validTime(slot.start) || !model.validTime(slot.end) || model.toMinutes(slot.end) <= model.toMinutes(slot.start)) {
          throw new Error("La hora de término debe ser posterior al inicio.");
        }
        if (state.league.availability.some(item => item.day === slot.day && item.start === slot.start && item.end === slot.end)) {
          throw new Error("Ese horario ya está agregado.");
        }
        state.league.availability.push(slot);
        state.league.availability.sort((a, b) => a.day - b.day || a.start.localeCompare(b.start));
      }, "Horario disponible agregado.");
    }
    if (form.dataset.form === "kickoff") {
      const id = String(value("id"));
      return saveState(state => calendar.moveMatch(state, id, String(value("date")), String(value("time"))), "Partido reprogramado.");
    }
    if (form.dataset.form === "result") {
      const id = String(value("id"));
      const currentMatch = model.getState().matches.find(match => match.id === id);
      if (currentMatch?.status === "played" && !global.confirm("Este resultado ya está registrado. ¿Quieres corregirlo?")) return false;
      const saved = saveState(state => {
        matches.recordResult(state, id, value("homeScore"), value("awayScore"), eventRows(form));
      }, "Resultado y estadísticas guardados.");
      if (saved) {
        selectedMatchId = "";
        currentView = "matches";
        render();
      }
      return saved;
    }
  }

  overlay.addEventListener("submit", event => {
    const form = event.target.closest("form[data-form]");
    if (!form) return;
    event.preventDefault();
    handleForm(form);
  });

  overlay.addEventListener("change", event => {
    const target = event.target;
    if (target.matches('[data-action="formation"]')) {
      change(state => applyFormation(state, target.value), "Formación guardada.");
    } else if (target.matches('[data-action="import"]')) {
      importBackup(target.files?.[0]);
    } else if (target.matches("[data-color-select]")) {
      target.closest(".ml-color-control").querySelector("[data-color-preview]")
        .style.setProperty("--color-preview", target.value);
    } else if (target.matches('[data-action="team-type"]')) {
      const help = target.form.querySelector("[data-team-type-help]");
      help.textContent = target.value === "owner"
        ? "El equipo actual pasará a rival; tu plantilla se conservará con este nuevo club."
        : "Se agregará como rival de la liga.";
    }
  });

  overlay.addEventListener("click", event => {
    if (event.target.closest(".ml-pitch-player") && suppressMarkerClick) {
      suppressMarkerClick = false;
      event.preventDefault();
      return;
    }
    const viewButton = event.target.closest("[data-view]");
    if (viewButton) {
      currentView = viewButton.dataset.view;
      navigationOpen = true;
      selectedMatchId = "";
      editingMatchId = "";
      editingPlayerId = "";
      notice = "";
      render();
      return;
    }
    const button = event.target.closest("[data-action]");
    if (!button || button.disabled) return;
    const { action, id } = button.dataset;
    const state = model.getState();
    if (action === "close") {
      notice = "";
      global.showTitleScreen("team");
    } else if (action === "open-match") {
      selectedMatchId = id;
      currentView = "matches";
      render();
    } else if (action === "back-matches") {
      selectedMatchId = "";
      render();
    } else if (action === "edit-kickoff") {
      editingMatchId = id;
      render();
    } else if (action === "cancel-kickoff") {
      editingMatchId = "";
      render();
    } else if (action === "toggle-lock") {
      change(draft => { draft.league.scheduleLocked = !draft.league.scheduleLocked; },
        state.league.scheduleLocked ? "Calendario desbloqueado." : "Calendario fijado; los horarios quedan protegidos.");
    } else if (action === "generate") {
      generateRole();
    } else if (action === "clear-schedule") {
      if (!global.confirm("Se borrará el calendario pendiente, pero se conservarán los equipos y la disponibilidad. ¿Continuar?")) return;
      change(draft => {
        if (draft.league.scheduleLocked) throw new Error("Desbloquea el calendario antes de borrarlo.");
        if (draft.matches.some(match => match.status === "played")) throw new Error("No se puede borrar un calendario que ya tiene resultados.");
        draft.matches = [];
      }, "Calendario pendiente borrado.");
    } else if (action === "remove-slot") {
      change(draft => {
        draft.league.availability = draft.league.availability.filter(slot =>
          !(slot.day === Number(button.dataset.day) && slot.start === button.dataset.start && slot.end === button.dataset.end)
        );
      }, "Horario eliminado.");
    } else if (action === "remove-team") {
      if (!global.confirm("¿Eliminar este equipo de la liga?")) return;
      change(draft => {
        if (draft.matches.length) throw new Error("No se puede quitar un equipo mientras existe un calendario.");
        draft.teams = draft.teams.filter(team => team.id !== id);
        syncManualTieBreak(draft);
      }, "Equipo eliminado.");
    } else if (action === "team-order") {
      change(draft => {
        const index = Number(button.dataset.index);
        const other = index + Number(button.dataset.delta);
        if (other < 0 || other >= draft.teams.length) return;
        [draft.teams[index], draft.teams[other]] = [draft.teams[other], draft.teams[index]];
        syncManualTieBreak(draft);
      }, "Orden de desempate actualizado.");
    } else if (action === "edit-player") {
      editingPlayerId = id;
      render();
    } else if (action === "cancel-player-edit") {
      editingPlayerId = "";
      render();
    } else if (action === "remove-player") {
      if (!global.confirm("¿Eliminar este jugador de la plantilla?")) return;
      change(draft => {
        matches.removePlayerFromEvents(draft, id);
        draft.players = draft.players.filter(player => player.id !== id);
        draft.lineup.starters = draft.lineup.starters.filter(playerId => playerId !== id);
        draft.lineup.bench = draft.lineup.bench.filter(playerId => playerId !== id);
        draft.lineup.positions = draft.lineup.positions.filter(position => position.playerId !== id);
      }, "Jugador eliminado.");
    } else if (action === "add-starter") {
      change(draft => {
        if (draft.lineup.starters.length >= 11) throw new Error("La alineación ya tiene once titulares.");
        if (draft.lineup.starters.includes(id)) return;
        const player = draft.players.find(item => item.id === id);
        if (!player || player.status !== "disponible") throw new Error("Solo puedes alinear jugadores disponibles.");
        draft.lineup.starters.push(id);
        draft.lineup.bench = draft.players.map(item => item.id).filter(playerId => !draft.lineup.starters.includes(playerId));
        applyFormation(draft, draft.lineup.formation);
      }, "Jugador añadido al once.");
    } else if (action === "remove-starter") {
      change(draft => {
        draft.lineup.starters = draft.lineup.starters.filter(playerId => playerId !== id);
        draft.lineup.positions = draft.lineup.positions.filter(position => position.playerId !== id);
        draft.lineup.bench = draft.players.map(item => item.id).filter(playerId => !draft.lineup.starters.includes(playerId));
        applyFormation(draft, draft.lineup.formation);
      }, "Jugador enviado a suplentes.");
    } else if (action === "export") {
      downloadBackup();
    } else if (action === "reset") {
      if (!global.confirm("Se eliminarán todos los equipos, resultados y estadísticas de Mi Liga. ¿Reiniciar?")) return;
      try {
        model.reset();
        notice = "Mi Liga se reinició.";
        currentView = "home";
        render();
      } catch (error) {
        notice = error.message;
        render();
      }
    }
  });

  overlay.addEventListener("pointerdown", event => {
    const marker = event.target.closest(".ml-pitch-player");
    if (!marker) return;
    const pitch = marker.closest(".ml-pitch");
    dragging = { playerId: marker.dataset.playerId, pitch, marker, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, moved: false };
    marker.setPointerCapture(event.pointerId);
  });

  overlay.addEventListener("pointermove", event => {
    if (!dragging || dragging.pointerId !== event.pointerId) return;
    if (!dragging.moved && Math.hypot(event.clientX - dragging.startX, event.clientY - dragging.startY) < 5) return;
    dragging.moved = true;
    const rect = dragging.pitch.getBoundingClientRect();
    const x = Math.max(4, Math.min(96, (event.clientX - rect.left) / rect.width * 100));
    const y = Math.max(4, Math.min(96, (event.clientY - rect.top) / rect.height * 100));
    dragging.marker.style.left = `${x}%`;
    dragging.marker.style.top = `${y}%`;
    dragging.point = { x, y };
    event.preventDefault();
  });

  overlay.addEventListener("pointerup", () => {
    if (!dragging?.moved || !dragging.point) {
      dragging = null;
      return;
    }
    const { playerId, point } = dragging;
    dragging = null;
    suppressMarkerClick = true;
    setTimeout(() => { suppressMarkerClick = false; }, 0);
    change(state => {
      const existing = state.lineup.positions.find(position => position.playerId === playerId);
      if (existing) Object.assign(existing, point);
      else state.lineup.positions.push({ playerId, ...point });
      state.lineup.formation = "free";
    }, "Posición de cancha guardada.");
  });

  overlay.addEventListener("pointercancel", () => { dragging = null; });

  overlay.addEventListener("keydown", event => {
    const marker = event.target.closest(".ml-pitch-player");
    const delta = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[event.key];
    if (!marker || !delta) return;
    event.preventDefault();
    const playerId = marker.dataset.playerId;
    change(state => {
      let point = state.lineup.positions.find(position => position.playerId === playerId);
      if (!point) {
        point = { playerId, x: 50, y: 80 };
        state.lineup.positions.push(point);
      }
      point.x = Math.max(4, Math.min(96, point.x + delta[0]));
      point.y = Math.max(4, Math.min(96, point.y + delta[1]));
      state.lineup.formation = "free";
    }, "Posición de cancha guardada.");
    [...overlay.querySelectorAll(".ml-pitch-player")].find(button => button.dataset.playerId === playerId)?.focus({ preventScroll: true });
  });

  global.MiLiga = Object.freeze({
    open() {
      currentView = "home";
      navigationOpen = true;
      selectedMatchId = "";
      editingMatchId = "";
      editingPlayerId = "";
      notice = "";
      render();
    }
  });
})(window);
