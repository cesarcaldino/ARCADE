  // ---------- 1. CONFIGURACIÓN ----------
  const lienzo = document.getElementById("lienzo");
  const ctx = lienzo.getContext("2d");
  const pixelArt = window.NilaPixelArt;
  const rpg = window.NilaRPG;
  const CASILLAS = 20;
  const TAM = lienzo.width / CASILLAS;
  const PUNTOS_NIVEL = 28;                    // puntos necesarios para pasar cada nivel
  const marcador = document.getElementById("marcador");
  const mensaje = document.getElementById("mensaje");
  const siguiente = document.getElementById("siguiente");

  // Ayuda para dibujar bloques: un rectángulo de casillas
  function rect(x, y, w, h) {
    const r = [];
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) r.push({ x: x + i, y: y + j });
    return r;
  }

  // ---------- 2. LOS 10 NIVELES ----------
  // paso = milisegundos entre movimientos (menos = más rápido)
  const NIVELES = [
    { nombre: "Prado Real", tono: 130, paso: 170, texto: "Sin trucos. Reúne 28 puntos para cruzar la región.",
      escena: "Nila deja atrás las murallas del castillo y pisa el Prado Real. El camino es tranquilo... por ahora." },
    { nombre: "Bosque Encantado", tono: 190, paso: 150, abiertas: true, veneno: 3,
      texto: "Sales por un lado y apareces por el otro. Evita los hongos: restan 3 puntos.",
      escena: "Las hadas del bosque han doblado el espacio. Aquí, el borde del mapa es solo una ilusión." },
    { nombre: "Jardín Lunar", tono: 275, paso: 140,
      flores: [
        { x: 4, y: 4, desfase: 0 }, { x: 15, y: 4, desfase: 60 },
        { x: 4, y: 15, desfase: 45 }, { x: 15, y: 15, desfase: 30 },
        { x: 10, y: 5, desfase: 15 }
      ],
      texto: "Las flores brillan antes de cerrarse: esquiva sus casillas cuando se activen. Reúne 28 puntos.",
      escena: "Bajo la luna, las flores del jardín se abren y se cierran con una luz peligrosa. Nila deberá seguir su ritmo para cruzar." },
    { nombre: "Lago Helado", tono: 200, paso: 115, hielo: true,
      texto: "El hielo resbala: Nila solo puede girar cada 3 pasos. ¡Planea tus curvas!",
      escena: "Nila cruza un lago congelado. El hielo no la deja girar de golpe." },
    { nombre: "Zarzal Espinoso", tono: 285, paso: 130, aparecen: true,
      texto: "Cada 7 puntos brota una zarza nueva.",
      escena: "Un hechizo hace crecer espinas a cada paso. El zarzal se vuelve más denso mientras avanzas." },
    { nombre: "Espejo Hechizado", tono: 330, paso: 150, invertido: true,
      texto: "Controles invertidos: arriba es abajo, izquierda es derecha.",
      escena: "Nila cruza un lago embrujado. Todo lo que ve se refleja al revés, incluso sus propias órdenes." },
    { nombre: "Pantano de Niebla", tono: 160, paso: 140, niebla: 4, veneno: 4,
      texto: "Solo ves lo que está cerca de tu cabeza.",
      escena: "Una niebla espesa cubre el pantano. Apenas se ven unos pasos adelante." },
    { nombre: "Luciérnagas", tono: 45, paso: 120, comidaTicks: 32,
      texto: "Si tardas, la comida se va a otro lugar.",
      escena: "Luciérnagas traviesas se llevan las bayas del camino. Hay que ser rápida." },
    { nombre: "Guardias del Castillo", tono: 0, paso: 130,
      moviles: [{ x: 2, y: 5, dx: 1, dy: 0 }, { x: 15, y: 14, dx: -1, dy: 0 }, { x: 8, y: 17, dx: 1, dy: 0 }],
      texto: "Los guardias patrullan el tablero. Cronometra tus cruces.",
      escena: "Las murallas del castillo del hechicero están vigiladas. Los guardias van y vienen sin descanso." },
    { nombre: "Torre del Archimago", tono: 260, paso: 105, niebla: 6,
      bloques: [...rect(6, 6, 1, 3), ...rect(13, 11, 1, 3), ...rect(6, 14, 3, 1)],
      jefe: true,
      texto: "El Archimago te persigue entre la niebla. ¡Llega a 28 puntos antes de que te atrape!",
      escena: "Al pie de la torre, el Archimago Gris sale a su encuentro. Es el momento final." }
  ];

  // ---------- 3. ESTADO ----------
  const savedProfile = rpg.getProfile();
  let apariencia = savedProfile.cosmetics.active;
  let nivel = savedProfile.currentRegion, cfg, serpiente, direccion, siguienteDireccion, comida, puntosNivel, jugando;
  let temporizador, avisoTimer, tick, ticksComida, bloques, moviles, colorSerpiente;
  let premio, premioPendiente, premioObjetivo, premioTicks;   // premio dorado (vale 7 puntos)
  let poder, poderPendiente, poderObjetivo, poderTicks, premioTomado;   // objeto mágico y estrellas
  let efectos = { lento: 0, rapido: 0, fantasma: 0, escudo: false };
  let particulas = [], pausado = false;
  let prevSerp = null, ultimoPaso = 0, pasoMs = 150;   // para el movimiento suave
  let jefe = null, venenos = [], flores = [], intentos = 0, vidas = 3;
  let golpeProcesando = false, invulnerableHasta = 0, runaVidaUsada = false, partidaId = 0;   // partidaId invalida avisos diferidos de un intento anterior
  let moneda = null, monedasIntento = 0, frutasDesdeMoneda = 0, ticksMoneda = 0;
  let perfilRegion = { food: 0, coins: 0, relics: 0, livesLost: 0, powers: 0, poisons: 0 };
  let seleccionadaRegion = nivel, resultadoRegion = null;
  let dificultad = savedProfile.settings.difficulty;
  let progreso = {
    estrellas: savedProfile.stars,
    tiempos: savedProfile.legacy.times,
    logros: savedProfile.legacy.achievements,
    runas: savedProfile.legacy.runes,
    hongos: savedProfile.legacy.mushrooms,
    mus: savedProfile.settings.music,
    vib: savedProfile.settings.vibration
  };
  let cola = [], duelo = false, llaves = 0, sacS = 0, flashS = 0, flashC = "255,255,255", textos = [];   // duelo con el guardián y efectos
  let desbloqueado = savedProfile.unlockedRegion, record = savedProfile.record;

  function perfilIntentoVacio() {
    return { food: 0, coins: 0, relics: 0, livesLost: 0, powers: 0, poisons: 0, ticks: 0 };
  }

  const DIRS = { arriba: { x: 0, y: -1 }, abajo: { x: 0, y: 1 }, izq: { x: -1, y: 0 }, der: { x: 1, y: 0 } };
  const INVERSO = { arriba: "abajo", abajo: "arriba", izq: "der", der: "izq" };

  function iniciar(n) {
    if (n) nivel = n;
    cfg = NIVELES[nivel - 1]; partidaId++;
    vidas = 3; golpeProcesando = false; invulnerableHasta = 0; runaVidaUsada = false;
    moneda = null; monedasIntento = 0; frutasDesdeMoneda = 0; ticksMoneda = 0;
    perfilRegion = perfilIntentoVacio();
    serpiente = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direccion = null; siguienteDireccion = null;
    cola = []; duelo = false; llaves = 0; puntosNivel = 0; tick = 0; jugando = true;
    premio = null; premioPendiente = true; premioTomado = false;
    poder = null; poderPendiente = true; poderObjetivo = 8 + Math.floor(Math.random() * 8);
    efectos = { lento: 0, rapido: 0, fantasma: 0, escudo: rpg.isRuneEquipped("protection") };
    particulas = []; pausado = false; prevSerp = null;
    jefe = cfg.jefe ? nuevoGuardian(2, 2) : null; venenos = [];
    document.getElementById("pausa").textContent = "Pausa";
    premioObjetivo = 4 + Math.floor(Math.random() * 10);   // aparece entre los 4 y 13 puntos
    bloques = (cfg.bloques || []).map(b => ({ ...b }));
    flores = (cfg.flores || []).map(f => ({ ...f }));
    document.body.dataset.region = String(nivel);
    moviles = (cfg.moviles || []).map(m => ({ ...m }));
    colorSerpiente = "hsl(" + cfg.tono + ", 60%, 48%)";
    siguiente.hidden = true;
    clearTimeout(avisoTimer);
    colocarComida();
    for (let i = 0; i < (cfg.veneno || 0); i++) venenos.push(casillaLibre(4));
    rpg.setCurrentRegion(nivel);
    programarPaso();
    mensaje.textContent = "Nivel " + nivel + ": " + cfg.nombre + ". " + cfg.texto;
    actualizarMarcador(); pintarSelector(); dibujar();
  }

  function estadoFlor(flor) {
    const fase = (tick + flor.desfase) % 75;
    if (fase < 10) return "aviso";
    if (fase < 18) return "cerrada";
    return "reposo";
  }

  function ocupada(x, y) {
    return serpiente.some(s => s.x === x && s.y === y) ||
           bloques.some(b => b.x === x && b.y === y) ||
           moviles.some(m => m.x === x && m.y === y) ||
           venenos.some(v => v.x === x && v.y === y) ||
           flores.some(f => f.x === x && f.y === y) ||
           (moneda && moneda.x === x && moneda.y === y) ||
           (jefe && jefe.x === x && jefe.y === y);
  }

  function casillaLibre(minDist) {
    let p;
    do {
      p = { x: Math.floor(Math.random() * CASILLAS), y: Math.floor(Math.random() * CASILLAS) };
    } while (ocupada(p.x, p.y) || (comida && p.x === comida.x && p.y === comida.y) ||
             (premio && p.x === premio.x && p.y === premio.y) ||
             (poder && p.x === poder.x && p.y === poder.y) ||
             Math.abs(p.x - serpiente[0].x) + Math.abs(p.y - serpiente[0].y) < minDist);
    return p;
  }

  function colocarComida() { comida = null; comida = casillaLibre(0); ticksComida = 0; }

  function programarPaso() {
    // Dentro de cada nivel también acelera un poquito con cada punto
    const mejoras = rpg.getProfile().upgrades;
    const paso = Math.max(50, cfg.paso - puntosNivel * 1.5) *
      (efectos.lento > 0 ? 1.7 : 1) * (efectos.rapido > 0 ? 0.82 : 1) *
      (1 - mejoras.speed * 0.025) * [1.1, 0.85, 0.68][dificultad];
    pasoMs = paso;
    clearInterval(temporizador);
    temporizador = setInterval(avanzar, paso);
  }

  // ---------- 4. CADA PASO DEL JUEGO ----------
  function avanzar() {
    if (!jugando || pausado || !siguienteDireccion) return;
    if (!cfg.hielo || !direccion || (tick + 1) % 3 === 0) { if (cola.length) siguienteDireccion = cola.shift(); direccion = siguienteDireccion; }   // hielo: gira cada 3 pasos
    tick++; perfilRegion.ticks = tick; ticksComida++;
    if (efectos.lento > 0 && --efectos.lento === 0) programarPaso();   // termina la poción
    if (efectos.fantasma > 0) efectos.fantasma--;
    if (efectos.rapido > 0) {
      efectos.rapido = Math.max(0, efectos.rapido - pasoMs);
      if (efectos.rapido === 0) programarPaso();
    }

    const cabeza = { x: serpiente[0].x + direccion.x, y: serpiente[0].y + direccion.y };
    if (cfg.abiertas) {                       // paredes abiertas: aparece del otro lado
      cabeza.x = (cabeza.x + CASILLAS) % CASILLAS;
      cabeza.y = (cabeza.y + CASILLAS) % CASILLAS;
    }
    const fuera = cabeza.x < 0 || cabeza.y < 0 || cabeza.x >= CASILLAS || cabeza.y >= CASILLAS;
    const cabezaComida = cabeza.x === comida.x && cabeza.y === comida.y;
    const segmentosQuePermanecen = cabezaComida ? serpiente : serpiente.slice(0, -1);
    const choqueCuerpo = segmentosQuePermanecen.some(s => s.x === cabeza.x && s.y === cabeza.y);
    const choqueJefe = jefe && jefe.x === cabeza.x && jefe.y === cabeza.y;
    const florActiva = flores.some(f => f.x === cabeza.x && f.y === cabeza.y && estadoFlor(f) === "cerrada");
    const choqueBloque = !efectos.fantasma && (bloques.some(b => b.x === cabeza.x && b.y === cabeza.y) ||
                                               moviles.some(m => m.x === cabeza.x && m.y === cabeza.y));
    if (fuera || choqueCuerpo || choqueBloque || choqueJefe || florActiva)
      return terminar(florActiva ? "flor lunar" : "choque");

    prevSerp = serpiente.map(q => ({ ...q })); ultimoPaso = performance.now();   // para deslizarse suave
    serpiente.unshift(cabeza);
    if (moneda) {
      const profile = rpg.getProfile();
      const rango = Math.min(2, (profile.items.amulet ? 1 : 0) + Math.floor((profile.upgrades.gathering + 1) / 2));
      const distanciaMoneda = Math.abs(cabeza.x - moneda.x) + Math.abs(cabeza.y - moneda.y);
      if (distanciaMoneda <= rango) {
        const ganancia = rpg.earnCoins(5, "moneda de región");
        monedasIntento += ganancia.earned; perfilRegion.coins += ganancia.earned;
        moneda = null; ticksMoneda = 0;
        if (ganancia.earned) {
          explotar(cabeza.x, cabeza.y, "#f5d274");
          flotante(cabeza.x, cabeza.y, "+" + ganancia.earned + " monedas", "#f5d274");
          avisar("Monedas de Eldoria: +" + ganancia.earned);
        } else avisar("Límite diario de monedas alcanzado.");
      }
    }
    if (premio && cabeza.x === premio.x && cabeza.y === premio.y) {   // ¡atrapó el premio!
      puntosNivel += 7;
      premio = null;
      avisar("¡Runa dorada! +7 puntos");
      sonido("premio"); explotar(cabeza.x, cabeza.y, "#f2b705"); premioTomado = true;
      flotante(cabeza.x, cabeza.y, "+7", "#f2b705"); flashC = "242,183,5"; flashS = 0.25;
      progreso.runas++; guardarProgreso(); if (progreso.runas >= 3) logro("runas");
      perfilRegion.relics++; rpg.recordEvent("relic", 1, { region: nivel });
      const runa = rpg.unlockNextRune();
      if (runa.ok) avisar("Reliquia encontrada: " + runa.rune);
      else rpg.earnCoins(10, "reliquia repetida");
      if (rpg.isRuneEquipped("time")) { efectos.lento = 35; programarPaso(); }
      if (puntosNivel >= PUNTOS_NIVEL) { puntosNivel = PUNTOS_NIVEL; if (!duelo) iniciarDuelo(); }
      programarPaso();
    }
    const iv = venenos.findIndex(v => v.x === cabeza.x && v.y === cabeza.y);
    if (iv >= 0) {                            // hongo venenoso: resta 3 puntos
      venenos.splice(iv, 1);
      venenos.push(casillaLibre(4));
      perfilRegion.poisons++;
      const penalizacion = rpg.isRuneEquipped("forest") ? 1 : 3;
      puntosNivel = Math.max(0, puntosNivel - penalizacion);
      progreso.hongos++; guardarProgreso(); if (progreso.hongos >= 3) logro("hongos");
      sonido("veneno"); explotar(cabeza.x, cabeza.y, "#8e44ff"); flotante(cabeza.x, cabeza.y, "−" + penalizacion, "#8e44ff"); sacS = 0.6;
      avisar("¡Hongo venenoso! −" + penalizacion + " puntos");
      programarPaso();
    }
    if (poder && cabeza.x === poder.x && cabeza.y === poder.y) {      // objeto mágico
      sonido("poder");
      if (poder.tipo === "lento") { efectos.lento = 45; programarPaso(); }
      if (poder.tipo === "escudo") efectos.escudo = true;
      if (poder.tipo === "fantasma") efectos.fantasma = 45;
      perfilRegion.powers++; rpg.recordEvent("power", 1, { region: nivel });
      avisar("¡" + NOMBRES[poder.tipo] + "!");
      poder = null;
    }
    if (cabezaComida) {
      if (duelo) llaves++;
      else {
        puntosNivel++; perfilRegion.food++; frutasDesdeMoneda++;
        rpg.recordEvent("food", 1, { region: nivel });
        if (!moneda && frutasDesdeMoneda >= 4) {
          moneda = casillaLibre(4); frutasDesdeMoneda = 0; ticksMoneda = 0;
          avisar("Una moneda de Eldoria apareció en la región.");
        }
      }
      sonido("comer"); explotar(cabeza.x, cabeza.y, "#c8432b");
      flotante(cabeza.x, cabeza.y, duelo ? "Llave " + llaves + "/3" : "+1", "#f2b705");
      if (duelo && llaves >= 3) return subirNivel();
      if (!duelo && puntosNivel >= PUNTOS_NIVEL) iniciarDuelo();
      colocarComida();
      if (!duelo && cfg.aparecen && puntosNivel % 7 === 0) {
        bloques.push(casillaLibre(5));
        avisar("¡Apareció un obstáculo!");
      }
      programarPaso();
    } else {
      serpiente.pop();
    }

    if (moneda && ++ticksMoneda > 100) {
      moneda = null; ticksMoneda = 0;
    }
    if (cfg.comidaTicks && ticksComida > cfg.comidaTicks) {
      colocarComida();
      avisar("¡La comida se movió!");
    }
    // Premio dorado: aparece una vez por nivel; si lo dejas ir, vuelve a aparecer más tarde
    if (!duelo && !premio && premioPendiente && puntosNivel >= premioObjetivo) {
      premio = casillaLibre(3);
      premioPendiente = false; premioTicks = 0;
      avisar("¡Apareció un premio dorado! Vale 7 puntos.");
    }
    if (premio && ++premioTicks > 70) {          // dura unos segundos y desaparece
      premio = null;
      premioPendiente = true;
      premioObjetivo = puntosNivel + 3 + Math.floor(Math.random() * 5);
    }
    if (jefe && moverGuardian()) return terminar("guardián");
    if (!poder && poderPendiente && puntosNivel >= poderObjetivo) {   // aparece un objeto mágico
      poder = { ...casillaLibre(3), tipo: TIPOS[Math.floor(Math.random() * TIPOS.length)] };
      poderPendiente = false; poderTicks = 0;
      avisar("¡Apareció un objeto mágico!");
    }
    if (poder && ++poderTicks > 70) poder = null;
    if (moviles.length && tick % 2 === 0) {   // los centinelas se mueven cada 2 pasos
      moverMoviles();
      if (!efectos.fantasma && moviles.some(m => serpiente.some(s => s.x === m.x && s.y === m.y))) return terminar("centinela");
    }
    actualizarMarcador(); dibujar();
  }

  function moverMoviles() {
    moviles.forEach(m => {                    // avanzan y rebotan en los bordes
      if (m.x + m.dx < 0 || m.x + m.dx >= CASILLAS) m.dx *= -1;
      if (m.y + m.dy < 0 || m.y + m.dy >= CASILLAS) m.dy *= -1;
      m.x += m.dx; m.y += m.dy;
    });
  }

  function guardar() {
    const total = (nivel - 1) * PUNTOS_NIVEL + puntosNivel;
    if (total > record) record = total;
    rpg.setGameProgress({ unlockedRegion: desbloqueado, currentRegion: nivel, record });
  }

  function posicionSegura() {
    const bloqueadas = (x, y) => bloques.some(p => p.x === x && p.y === y) ||
      moviles.some(p => p.x === x && p.y === y) || venenos.some(p => p.x === x && p.y === y) ||
      flores.some(p => p.x === x && p.y === y) ||
      (jefe && jefe.x === x && jefe.y === y) ||
      [comida, moneda, premio, poder].some(p => p && p.x === x && p.y === y);
    const celdas = [];
    for (let y = 1; y < CASILLAS - 1; y++) for (let x = 2; x < CASILLAS; x++) {
      celdas.push({ x, y, d: Math.abs(x - 10) + Math.abs(y - 10) });
    }
    celdas.sort((a, b) => a.d - b.d);
    const inicio = celdas.find(({ x, y }) =>
      [0, 1, 2].every(offset => !bloqueadas(x - offset, y)));
    if (!inicio) return null;
    return [{ x: inicio.x, y: inicio.y }, { x: inicio.x - 1, y: inicio.y }, { x: inicio.x - 2, y: inicio.y }];
  }

  function terminar(causa) {
    if (!jugando || golpeProcesando) return;
    if (Date.now() < invulnerableHasta) {
      direccion = null; siguienteDireccion = null; cola = [];
      avisar("La protección rúnica te da un instante para elegir otro camino.");
      return;
    }
    golpeProcesando = true; jugando = false;
    clearInterval(temporizador); clearTimeout(avisoTimer);
    const profile = rpg.getProfile();
    let protegido = false;
    if (efectos.escudo) {
      efectos.escudo = false; protegido = true;
      logro("escudo");
    } else if (rpg.isRuneEquipped("life") && !runaVidaUsada) {
      runaVidaUsada = true; protegido = true;
    }
    if (!protegido) {
      vidas = Math.max(0, vidas - 1);
      intentos++; perfilRegion.livesLost++;
      rpg.recordLifeLost();
    }
    invulnerableHasta = Date.now() + 1000 + profile.upgrades.resistance * 300;
    sonido("perder");
    flashC = "255,23,68"; flashS = 0.5; sacS = 0.7;
    serpiente.forEach(q => explotar(q.x, q.y, colorSerpiente));
    if (causa === "flor lunar") avisar("¡Una flor lunar se cerró sobre Nila!");
    else if (protegido) avisar("La protección te salvó. Vidas: " + vidas + "/3.");
    else avisar("Nila perdió una vida. Quedan " + vidas + " de 3.");
    actualizarMarcador(); dibujar();
    const idActual = partidaId;
    setTimeout(() => {
      if (idActual !== partidaId) return;
      if (vidas <= 0) {
        golpeProcesando = false;
        guardar();
        resultadoRegion = {
          won: false, region: nivel, stars: 0, coins: monedasIntento, xp: 0,
          lives: 0, rewards: [], missions: [], reason: causa
        };
        menuVista("resultado");
        return;
      }
      const safeSnake = posicionSegura();
      if (!safeSnake) {
        golpeProcesando = false;
        resultadoRegion = {
          won: false, region: nivel, stars: 0, coins: monedasIntento, xp: 0,
          lives: vidas, rewards: [], missions: [], reason: "sin casilla segura"
        };
        menuVista("resultado");
        return;
      }
      serpiente = safeSnake; direccion = null; siguienteDireccion = null;
      cola = []; prevSerp = null; pausado = false;
      golpeProcesando = false; jugando = true;
      programarPaso(); actualizarMarcador(); dibujar();
    }, 500);
  }

  function subirNivel() {
    jugando = false;
    clearInterval(temporizador); clearTimeout(avisoTimer);
    sonido("nivel");
    flashC = "242,183,5"; flashS = 0.5; sacS = 0.4;                // confeti dorado
    for (let i = 0; i < 24; i++) explotar(Math.random() * CASILLAS | 0, Math.random() * CASILLAS | 0, ["#f2b705", "#ff6f4d", "#8fd694", "#4fc3f7"][i % 4]);
    const xpAntes = rpg.getProfile().xp;
    const evaluacion = rpg.completeRegion(nivel, { ...perfilRegion, ticks: tick });
    const estrellas = evaluacion.stars;
    progreso.estrellas[nivel] = evaluacion.bestStars;
    progreso.tiempos[nivel] = Math.min(progreso.tiempos[nivel] || 9999, tick);
    if (nivel === 1) logro("primeros");
    if (nivel === 7) logro("niebla");
    if (nivel === 10) logro("heroina");
    if (intentos === 0) logro("intacta");
    if (estrellas === 3) logro("perfecta");
    guardarProgreso();
    desbloqueado = evaluacion.unlockedRegion;
    if (nivel === NIVELES.length) {
      guardar(); actualizarMarcador(); dibujar();
      mensaje.textContent = "¡Ganaste! Completaste los 10 niveles.";
    } else {
      desbloqueado = Math.max(desbloqueado, nivel + 1);
      guardar(); actualizarMarcador(); pintarSelector(); dibujar();
      mensaje.textContent = "¡Región superada! " + "★".repeat(estrellas) + "☆".repeat(3 - estrellas) +
        " Se desbloqueó la región " + (nivel + 1) + ".";
    }
    const profile = rpg.getProfile();
    const mission = rpg.getRegionMission(nivel);
    resultadoRegion = {
      won: true, region: nivel, stars: estrellas, bestStars: evaluacion.bestStars,
      coins: monedasIntento, xp: Math.max(0, profile.xp - xpAntes),
      lives: vidas, rewards: evaluacion.rewards,
      missions: [
        { label: "Completar la región.", done: true },
        { label: mission.secondary.label, done: evaluacion.secondary },
        { label: mission.special.label, done: evaluacion.special }
      ],
      campaignComplete: nivel === NIVELES.length
    };
    const idVictoria = partidaId;
    setTimeout(() => { if (idVictoria === partidaId) menuVista("resultado"); }, 900);
  }

  function avisar(texto) {
    mensaje.textContent = texto;
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { mensaje.textContent = ""; }, 2500);
  }

  function actualizarMarcador() {
    const profile = rpg.getProfile();
    const xp = rpg.getXPProgress();
    const activeRunes = profile.equippedRunes.filter(Boolean).map(id => rpg.config.runes[id].name);
    const status = "Nivel " + profile.level + " · " + rpg.getRank(profile.level) + " · " +
      (xp.maxed ? "XP al máximo" : xp.current + "/" + xp.required + " XP") +
      "\n" + cfg.nombre + " · " + (duelo ? "Llaves " + llaves + "/3" : puntosNivel + "/" + PUNTOS_NIVEL) +
      " · Vidas " + vidas + "/3 · " + profile.coins + " monedas · Récord " + record +
      (efectos.escudo ? " · Escudo" : "") + (efectos.rapido > 0 ? " · Rapidez" : "") +
      (efectos.lento > 0 ? " · Lentitud" : "") + (efectos.fantasma > 0 ? " · Capa" : "") +
      (activeRunes.length ? "\nRunas: " + activeRunes.join(", ") : "") +
      (progreso.estrellas[nivel] ? " · Mejor: " + "★".repeat(progreso.estrellas[nivel]) +
        " (" + progreso.tiempos[nivel] + " pasos)" : "");
    marcador.textContent = status;
  }

  function pintarSelector() {
    const cont = document.getElementById("selector");
    cont.innerHTML = "";
    NIVELES.forEach((n, i) => {
      const b = document.createElement("button");
      b.textContent = i + 1;
      b.title = n.nombre + (progreso.estrellas[i + 1] ? " " + "★".repeat(progreso.estrellas[i + 1]) : "");
      b.disabled = i + 1 > desbloqueado;      // nivel bloqueado hasta superar el anterior
      if (i + 1 === nivel) b.className = "actual";
      b.addEventListener("click", () => { b.blur(); empezarNivel(i + 1, true); });
      cont.appendChild(b);
    });
  }

  // ---------- 5. DIBUJO ----------
  function dibujar() {
    if (sacS > 0) { sacS -= 0.03; lienzo.style.transform = "translate(" + ((Math.random() - 0.5) * 8 * sacS).toFixed(1) + "px," + ((Math.random() - 0.5) * 8 * sacS).toFixed(1) + "px)"; }
    else lienzo.style.transform = "";
    const tn = performance.now() / 1000, frame = Math.floor(tn * 4);
    ctx.imageSmoothingEnabled = false;
    pixelArt.drawBackground(ctx, nivel - 1, tn);

    flores.forEach(f => pixelArt.drawMoonFlower(ctx, f.x * TAM, f.y * TAM, TAM, estadoFlor(f), frame));
    bloques.forEach(b => pixelArt.drawBlock(ctx, b.x * TAM, b.y * TAM, TAM, b.puerta ? "mobile" : "stone", nivel - 1));
    moviles.forEach(m => pixelArt.drawBlock(ctx, m.x * TAM, m.y * TAM, TAM, "mobile", nivel - 1));

    venenos.forEach(v => pixelArt.drawItem(ctx, "mushroom", v.x * TAM, v.y * TAM, TAM, frame));
    if (comida) pixelArt.drawItem(ctx, duelo ? "key" : "berry", comida.x * TAM, comida.y * TAM, TAM, frame);
    if (moneda) pixelArt.drawItem(ctx, "coin", moneda.x * TAM, moneda.y * TAM, TAM, frame);
    if (premio && !(premioTicks > 55 && tick % 2))
      pixelArt.drawItem(ctx, "rune", premio.x * TAM, premio.y * TAM, TAM, frame);
    if (poder)
      pixelArt.drawItem(ctx, poder.tipo, poder.x * TAM, poder.y * TAM, TAM, frame);
    if (jefe)
      pixelArt.drawGuardian(ctx, nivel - 1, jefe.x * TAM, jefe.y * TAM, TAM, frame);

    serpiente.forEach((s, i) => {
      const q = posSerp(i);
      if (i === 0) {
        const dir = direccion || siguienteDireccion || { x: 1, y: 0 };
        pixelArt.drawNilaHead(ctx, q.x * TAM, q.y * TAM, TAM, dir.x, dir.y, frame, apariencia);
      } else {
        pixelArt.drawNilaBody(ctx, q.x * TAM, q.y * TAM, TAM, frame, apariencia);
      }
    });

    const head = posSerp(0);
    if (efectos.escudo)
      pixelArt.drawShield(ctx, head.x * TAM + TAM / 2, head.y * TAM + TAM / 2, TAM * 0.75, frame);

    particulas.forEach(q => {
      q.x += q.vx; q.y += q.vy; q.vida--;
      ctx.globalAlpha = Math.max(0, q.vida / 25); ctx.fillStyle = q.color;
      ctx.fillRect(Math.round(q.x - 2), Math.round(q.y - 2), 4, 4);
    });
    particulas = particulas.filter(q => q.vida > 0);
    ctx.globalAlpha = 1;
    textos.forEach(t => {
      t.y -= 0.6; t.v--; ctx.globalAlpha = Math.max(0, t.v / 30); ctx.fillStyle = t.c;
      ctx.font = "bold 16px Courier New, monospace"; ctx.textAlign = "center";
      ctx.textBaseline = "alphabetic"; ctx.fillText(t.t, t.x, t.y);
    });
    ctx.globalAlpha = 1; textos = textos.filter(t => t.v > 0);

    if (pausado) {
      ctx.fillStyle = "#101820"; ctx.fillRect(76, 171, 248, 58);
      ctx.fillStyle = "#d4b768"; ctx.fillRect(76, 171, 248, 4);
      ctx.fillRect(76, 225, 248, 4);
      ctx.fillStyle = "#f2d785"; ctx.font = "bold 28px Courier New, monospace";
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("PAUSA", 200, 200);
    }
    if (flashS > 0) {
      ctx.fillStyle = `rgba(${flashC},${flashS})`;
      ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      flashS = Math.max(0, flashS - 0.04);
    }
    if (cfg.niebla) {
      const h = serpiente[0];
      const radioVision = cfg.niebla + (rpg.isRuneEquipped("vision") ? 2 : 0);
      for (let x = 0; x < CASILLAS; x++)
        for (let y = 0; y < CASILLAS; y++)
          if ((x - h.x) ** 2 + (y - h.y) ** 2 > radioVision ** 2)
            pixelArt.drawFog(ctx, x * TAM, y * TAM, TAM, nivel - 1);
    }
  }

  // ---------- 6. CONTROLES ----------
  function cambiarDireccion(nombre) {
    if (historiaVisible) return;               // mientras se lee la historia, no se juega
    ocultarAyudaControles();
    if (cfg.invertido) nombre = INVERSO[nombre];   // nivel Espejo
    const nueva = DIRS[nombre];
    if (!direccion) {                           // todavía no empezó a moverse
      if (nueva === DIRS.izq || siguienteDireccion === nueva) return;   // de inicio mira a la derecha
      siguienteDireccion = nueva; mensaje.textContent = ""; return;
    }
    const ultima = cola.length ? cola[cola.length - 1] : direccion;
    if (nueva === ultima || (nueva.x === -ultima.x && nueva.y === -ultima.y)) return;   // misma dirección o media vuelta
    if (cola.length >= 2) return;               // se guardan hasta 2 giros seguidos para no perder ninguno
    cola.push(nueva); vibrar(6);
    if (!cfg.hielo && cola.length === 1 && jugando && !pausado && performance.now() - ultimoPaso > pasoMs * 0.25) {   // reacción inmediata
      avanzar();
      if (jugando) programarPaso();             // reinicia el reloj para mantener el ritmo
    }
  }

  document.addEventListener("keydown", (e) => {
    const mapa = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izq", ArrowRight: "der",
                   w: "arriba", s: "abajo", a: "izq", d: "der" };
    if (mapa[e.key]) { e.preventDefault(); cambiarDireccion(mapa[e.key]); }
  });
  document.querySelectorAll("[data-dir]").forEach(b =>
    b.addEventListener("click", () => cambiarDireccion(b.dataset.dir)));
  document.getElementById("reiniciar").addEventListener("click", (e) => { e.currentTarget.blur(); iniciar(); });
  siguiente.addEventListener("click", () => empezarNivel(nivel + 1, true));

  // ---------- 7. HISTORIA ----------
  const INTRO = [
    "En el reino de Eldoria, donde los castillos tocaban las nubes, vivía Nila, una joven serpiente de escamas verdes que cuidaba el huerto del rey.",
    "Una noche, el Archimago Gris lanzó una maldición: el Pozo de Cristal, que daba agua a todo el reino, se secó. Los sabios dijeron que solo las runas doradas de su torre podían romper el hechizo. Pero la Torre del Archimago estaba al otro lado de diez regiones, y cada una guardaba un peligro nuevo.",
    "Nila hizo una reverencia al rey y partió. Para cruzar cada región necesitaba reunir 28 puntos de fuerza, y cada runa dorada que hallara valdría por siete.",
    "Al reunir 28 puntos en cada región aparecerá un guardián: tendrás que reunir 3 llaves sin que te atrape. ¿La ayudas a llegar?"
  ];
  const FINAL = [
    "Después de cruzar prados, bosques, jardines lunares y pantanos, Nila llegó por fin a la Torre del Archimago al amanecer.",
    "Subió hasta lo más alto y colocó las runas doradas sobre el altar. La torre tembló, y el hechizo del Archimago Gris se rompió en mil chispas.",
    "A lo lejos, el Pozo de Cristal volvió a llenarse. El rey hizo sonar las campanas y todo Eldoria salió a celebrar.",
    "Nila ya no era una simple cuidadora de huerto: era la heroína del reino. Fin. ¡Gracias por jugar!"
  ];
  let historiaVisible = false;

  function crearEscena(descripcion) {
    const canvas = document.createElement("canvas");
    canvas.width = 320; canvas.height = 160;
    canvas.className = "pixel-scene";
    canvas.setAttribute("role", "img");
    canvas.setAttribute("aria-label", descripcion.label);
    pixelArt.drawStoryScene(canvas, descripcion.scene, descripcion.region, descripcion.guardianIndex);
    return canvas;
  }

  function mostrarHistoria(titulo, parrafos, textoBoton, alTerminar, imagen) {
    const caja = document.getElementById("historia");
    const texto = document.getElementById("historia-texto");
    const boton = document.getElementById("historia-boton");
    const tituloElem = document.getElementById("historia-titulo");
    if (tituloElem) tituloElem.textContent = titulo;
    const imagenContenedor = document.getElementById("historia-imagen");
    if (imagenContenedor) {
      imagenContenedor.textContent = "";
      if (imagen) imagenContenedor.appendChild(crearEscena(imagen));
    }
    if (texto) {
      texto.innerHTML = "";
      parrafos.forEach(t => {
        const p = document.createElement("p");
        p.textContent = t;
        texto.appendChild(p);
      });
    }
    if (boton) {
      boton.textContent = textoBoton;
      boton.onclick = () => { caja.hidden = true; historiaVisible = false; alTerminar(); };
    }
    historiaVisible = true;
    if (caja) caja.hidden = false;
    if (boton) boton.focus();
  }

  let cargaTimer = null;
  function mostrarCarga(titulo, detalle, escena, alTerminar, duracion = 1250) {
    clearTimeout(cargaTimer);
    document.getElementById("carga-titulo").textContent = titulo;
    document.getElementById("carga-detalle").textContent = detalle;
    const canvas = document.getElementById("carga-escena");
    pixelArt.drawStoryScene(canvas, escena.scene, escena.region, escena.guardianIndex);
    document.getElementById("pantalla-carga").hidden = false;
    historiaVisible = true;
    cargaTimer = setTimeout(() => {
      document.getElementById("pantalla-carga").hidden = true;
      historiaVisible = false;
      alTerminar();
    }, duracion);
  }

  // ---------- 8. SONIDO, PODERES, PAUSA Y ESCENAS ----------
  let audioCtx = null, silencio = !savedProfile.settings.sound;
  const SONIDOS = {   // cada nota: [frecuencia, duración, tipo de onda]
    comer: [[520, .06, "square"], [700, .07, "square"]],
    premio: [[880, .08], [1175, .08], [1568, .14]],
    poder: [[600, .07], [900, .07], [1200, .1]],
    perder: [[330, .18, "sawtooth"], [247, .18, "sawtooth"], [165, .35, "sawtooth"]],
    nivel: [[523, .12], [659, .12], [784, .12], [1047, .3]],
    veneno: [[200, .12, "sawtooth"], [150, .2, "sawtooth"]]
  };
  function sonido(nombre) {
    vibrar({ comer: 15, premio: [20, 40, 20], poder: 30, perder: [80, 40, 120], nivel: [30, 40, 30, 40, 60], veneno: 60 }[nombre]);
    if (silencio) return;
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      let t = audioCtx.currentTime;
      SONIDOS[nombre].forEach(([freq, dur, tipo]) => {
        const osc = audioCtx.createOscillator(), vol = audioCtx.createGain();
        osc.type = tipo || "triangle"; osc.frequency.value = freq;
        vol.gain.setValueAtTime(0.12, t);
        vol.gain.exponentialRampToValueAtTime(0.001, t + dur);
        osc.connect(vol); vol.connect(audioCtx.destination);
        osc.start(t); osc.stop(t + dur); t += dur;
      });
    } catch (e) {}
  }

  const TIPOS = ["lento", "escudo", "fantasma"];
  const NOMBRES = { lento: "Poción de lentitud", escudo: "Escudo mágico", fantasma: "Capa fantasma" };

  function explotar(cx, cy, col) {
    for (let i = 0; i < 12; i++) {
      const a = Math.random() * Math.PI * 2, v = 1 + Math.random() * 2.5;
      particulas.push({ x: cx * TAM + TAM / 2, y: cy * TAM + TAM / 2,
                        vx: Math.cos(a) * v, vy: Math.sin(a) * v, vida: 25, color: col });
    }
  }

  function alternarPausa() {
    if (!jugando || historiaVisible) return;
    pausado = !pausado;
    const pausaBtn = document.getElementById("pausa");
    if (pausaBtn) pausaBtn.textContent = pausado ? "Seguir" : "Pausa";
    else console.warn("Element #pausa not found – cannot update pause text");
    const msgEl = mensaje;
    if (msgEl) msgEl.textContent = pausado ? "Pausa. Pulsa P, espacio o Seguir para continuar." : "";
    else console.warn("mensaje element not found – cannot update message text");
  }

  function empezarNivel(n, conCarga = false) {
    if (n < 1 || n > NIVELES.length) {
      console.warn(`Nivel ${n} fuera de rango. No se iniciará el nivel.`);
      return;
    }
    const lvl = NIVELES[n - 1];
    const iniciarRegion = () => {
      intentos = 0;
      iniciar(n);
      const guardianInfo = lvl.guardian
        ? `Guardián: ${lvl.guardian.n}. Al llegar a 28 puntos aparece: reúne 3 llaves sin que te atrape.`
        : "";
      mostrarHistoria("Región " + n + ": " + lvl.nombre,
        [lvl.escena, "Reto: " + lvl.texto, guardianInfo],
        "Adelante", () => {}, ilusRegion(n));
    };
    if (conCarga) {
      mostrarCarga("Viajando a la región " + n, "Preparando " + lvl.nombre + "...",
        { scene: "region", region: n - 1, guardianIndex: n - 1 }, iniciarRegion);
    } else iniciarRegion();
  }

  document.getElementById("pausa").addEventListener("click", (e) => { e.currentTarget.blur(); alternarPausa(); });
  document.getElementById("sonido").addEventListener("click", (e) => {
    silencio = !silencio;
    rpg.setSettings({ sound: !silencio });
    e.currentTarget.textContent = silencio ? "Sonido: no" : "Sonido: sí"; e.currentTarget.blur();
  });
  document.addEventListener("keydown", (e) => {
    if ((e.key === "p" || e.key === "P" || e.key === " ") && !historiaVisible) { e.preventDefault(); alternarPausa(); }
  });
  document.addEventListener("keyup", (e) => { if (e.key === " " && !historiaVisible) e.preventDefault(); });

  function posSerp(i) {                       // posición suave: entre el paso anterior y el actual
    const a = serpiente[i], b = prevSerp && prevSerp[i];
    if (!b || Math.abs(b.x - a.x) + Math.abs(b.y - a.y) !== 1) return { x: a.x, y: a.y };
    const t = Math.min(1, (performance.now() - ultimoPaso) / (pasoMs * 0.75));   // llega un poco antes: se ve más ágil
    return { x: b.x + (a.x - b.x) * t, y: b.y + (a.y - b.y) * t };
  }

  // Logros
  const LOGROS = {
    primeros: ["Primeros pasos", "Supera la primera región."],
    intacta: ["Intocable", "Supera una región sin caer ni una vez."],
    perfecta: ["Perfección", "Consigue 3 estrellas en una región."],
    niebla: ["Entre la niebla", "Supera el Pantano de Niebla."],
    runas: ["Cazadora de runas", "Atrapa 3 runas doradas en total."],
    escudo: ["Salvada por un pelo", "Sobrevive gracias a un escudo mágico."],
    hongos: ["Mala digestión", "Come 3 hongos venenosos."],
    heroina: ["Heroína de Eldoria", "Derrota al Archimago."]
  };
  let toastTimer;
  function toast(texto) {
    const t = document.getElementById("toast");
    t.textContent = texto; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
  }
  window.addEventListener("nila:storage-error", e => toast(e.detail.message));
  if (rpg.getStorageError()) setTimeout(() => toast(rpg.getStorageError()), 0);
  function guardarProgreso() { rpg.setLegacyProgress(progreso); }
  function logro(id) {
    if (progreso.logros.includes(id)) return;
    progreso.logros.push(id); guardarProgreso();
    toast("Logro: " + LOGROS[id][0]);
  }
  document.getElementById("logros").addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (jugando && !pausado) alternarPausa();
    const lineas = Object.keys(LOGROS).map(id =>
      (progreso.logros.includes(id) ? "Conseguido: " : "Pendiente: ") + LOGROS[id][0] + ": " + LOGROS[id][1]);
    mostrarHistoria("Logros " + progreso.logros.length + "/" + lineas.length, lineas, "Cerrar", () => {});
  });

  // Dificultad: cambia la velocidad (fácil más lento, difícil más rápido)
  const NOMBRES_DIF = ["Fácil", "Normal", "Difícil"];
  const btnDif = document.getElementById("dificultad");
  btnDif.textContent = NOMBRES_DIF[dificultad];
  btnDif.addEventListener("click", (e) => {
    e.currentTarget.blur();
    dificultad = (dificultad + 1) % 3;
    btnDif.textContent = NOMBRES_DIF[dificultad];
    rpg.setSettings({ difficulty: dificultad });
    if (jugando) programarPaso();
    actualizarMarcador();
    toast("Dificultad: " + NOMBRES_DIF[dificultad]);
  });

  // Vibración en el celular (si el dispositivo la permite)
  function vibrar(patron) { if (progreso.vib && patron && navigator.vibrate) { try { navigator.vibrate(patron); } catch (e) {} } }

  // Control táctil: joystick flotante en cualquier parte de la pantalla
  const controlHint = document.getElementById("control-hint");
  function ocultarAyudaControles() {
    controlHint.classList.add("oculta");
    controlHint.setAttribute("aria-hidden", "true");
    controlHint.disabled = true;
  }
  controlHint.addEventListener("click", ocultarAyudaControles);
  function dirDesde(dx, dy, umbral) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < umbral) return null;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : (dy > 0 ? "abajo" : "arriba");
  }
  // Joystick flotante: aparece donde toca el dedo y la dirección sigue el arrastre
  const joy = document.getElementById("joystick"), knob = document.getElementById("joy-knob");
  let toque = null;
  function joyOcultar(e) {
    if (e && (!toque || e.pointerId !== toque.id)) return;
    toque = null; joy.hidden = true;
  }
  document.addEventListener("pointerdown", e => {
    if (historiaVisible || !mn.hidden || !pantallaInicio.hidden) return;
    if (e.target.closest && e.target.closest("button, #toast")) return;
    toque = { x: e.clientX, y: e.clientY, ox: e.clientX, oy: e.clientY, id: e.pointerId };
    ocultarAyudaControles();
    if (e.pointerType === "mouse") return;      // con mouse se usa el teclado; no se dibuja el joystick
    joy.style.left = e.clientX + "px"; joy.style.top = e.clientY + "px";
    knob.style.transform = "translate(-50%, -50%)"; joy.hidden = false;
  });
  document.addEventListener("pointermove", e => {
    if (!toque || e.pointerId !== toque.id) return;
    if (historiaVisible) return joyOcultar();
    const vx = e.clientX - toque.ox, vy = e.clientY - toque.oy;
    const k = Math.min(1, 34 / (Math.hypot(vx, vy) || 1));
    knob.style.transform = `translate(calc(-50% + ${vx * k}px), calc(-50% + ${vy * k}px))`;
    const d = dirDesde(e.clientX - toque.x, e.clientY - toque.y, 16);
    if (d) { cambiarDireccion(d); toque.x = e.clientX; toque.y = e.clientY; }   // permite encadenar giros sin levantar el dedo
  });
  ["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, joyOcultar));

  // Botón Guardar: nivel actual, niveles desbloqueados, récord, estrellas, logros y dificultad
  document.getElementById("guardar").addEventListener("click", (e) => {
    e.currentTarget.blur();
    guardar(); guardarProgreso();
    const ok = rpg.save();
    toast(ok ? "Progreso guardado" : "No se pudo guardar en este navegador");
  });

  // ---------- GUARDIANES (enemigo final de cada región) ----------
  const GUARD = [
    { n: "Espantapájaros", pat: "persigue", k: 3 }, { n: "Hada Traviesa", pat: "errante", k: 2 },
    { n: "Gólem de Piedra", pat: "persigue", k: 3 }, { n: "Jinete de Hielo", pat: "patrulla", k: 2 },
    { n: "Rey de las Zarzas", pat: "errante", k: 2 }, { n: "Reflejo Maldito", pat: "salta", k: 14 },
    { n: "Fantasma del Pantano", pat: "salta", k: 12 }, { n: "Enjambre de Luciérnagas", pat: "patrulla", k: 2 },
    { n: "Capitán de la Guardia", pat: "persigue", k: 2 }, { n: "Archimago Gris", pat: "persigue", k: 2 }
  ];
  NIVELES.forEach((n, i) => { n.guardian = GUARD[i]; });
  function nuevoGuardian(x, y) { const g = cfg.guardian; return { x, y, pat: g.pat, k: g.k, nom: g.n, t: 0, vx: 1 }; }
  function moverGuardian() {                    // cada guardián se mueve a su manera; devuelve true si toca a Nila
    const g = jefe, h = serpiente[0], dx = h.x - g.x, dy = h.y - g.y; g.t++;
    const sigue = () => { if (Math.abs(dx) >= Math.abs(dy)) g.x += Math.sign(dx); else g.y += Math.sign(dy); };
    if (g.pat === "persigue") { if (g.t % g.k === 0) sigue(); }
    else if (g.pat === "errante") {
      if (g.t % g.k === 0) { if (Math.random() < 0.45) sigue(); else { const d = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.random() * 4 | 0]; g.x += d[0]; g.y += d[1]; } }
    } else if (g.pat === "patrulla") {          // recorre el tablero de lado a lado y cambia de fila al rebotar
      if (g.t % g.k === 0) { g.x += g.vx; if (g.x <= 0 || g.x >= CASILLAS - 1) { g.vx *= -1; g.y = Math.random() * CASILLAS | 0; } }
    } else if (g.t % g.k === 0) { const p = casillaLibre(6); g.x = p.x; g.y = p.y; }   // salta: se teletransporta
    g.x = Math.max(0, Math.min(CASILLAS - 1, g.x)); g.y = Math.max(0, Math.min(CASILLAS - 1, g.y));
    return serpiente.some(q => q.x === g.x && q.y === g.y);
  }
  function iniciarDuelo() {                     // al llegar a 28 puntos: llega el guardián y hay que reunir 3 llaves
    duelo = true; llaves = 0; puntosNivel = PUNTOS_NIVEL; premio = null;
    if (!jefe) { const p = casillaLibre(9); jefe = nuevoGuardian(p.x, p.y); }
    colocarComida();
    sonido("poder"); flashC = "255,213,79"; flashS = 0.4; sacS = 0.5;
    avisar("¡Llegó " + jefe.nom + "! Reúne 3 llaves sin que te atrape.");
  }
  function flotante(cx, cy, t, c) { textos.push({ x: cx * TAM + TAM / 2, y: cy * TAM, t, c, v: 30 }); }

  // ---------- MÚSICA DE FONDO (generada en vivo; cambia con cada región) ----------
  let mp = 0;
  const ESC = [0, 2, 3, 5, 7, 8, 10, 12];
  function nota() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const raiz = 82 * Math.pow(2, ((nivel * 3) % 12) / 12), t = audioCtx.currentTime, i = mp++;
      const tono = (f, d, tipo, v) => {
        const o = audioCtx.createOscillator(), g2 = audioCtx.createGain(); o.type = tipo; o.frequency.value = f;
        g2.gain.setValueAtTime(v, t); g2.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g2); g2.connect(audioCtx.destination); o.start(t); o.stop(t + d);
      };
      if (i % 4 === 0) tono(raiz * Math.pow(2, [0, 0, 5, 3][(i >> 2) % 4] / 12), 0.6, "triangle", 0.06);
      if (i % 2 === 0 && Math.random() < 0.7) tono(raiz * 4 * Math.pow(2, ESC[Math.random() * ESC.length | 0] / 12), 0.35, "sine", 0.035);
      if (duelo && i % 2 === 1) tono(raiz * 0.5, 0.15, "sawtooth", 0.04);    // el duelo suena más tenso
    } catch (e) {}
  }
  setInterval(() => { if (jugando && !pausado && progreso.mus && !silencio && !historiaVisible) nota(); }, 260);

  // ---------- ILUSTRACIÓN DE CADA REGIÓN ----------
  function ilusRegion(n) {
    const region = NIVELES[n - 1];
    return {
      scene: "region",
      region: n - 1,
      guardianIndex: n - 1,
      label: "Escena de la región " + n + ": " + region.nombre
    };
  }

  // ---------- MENÚ CENTRAL ----------
  const mn = document.getElementById("menu"), mcont = document.getElementById("mcont");
  let menuDesdeInicio = false;
  const MB = (a, t, c) => `<button data-a="${a}" class="${c || ""}">${t}</button>`;
  const mpar = a => a.map(t => `<p>${t}</p>`).join("");
  function dibujarIconosMenu() {
    mcont.querySelectorAll("canvas[data-icon]").forEach(canvas => {
      canvas.width = 32; canvas.height = 32;
      pixelArt.drawItem(canvas.getContext("2d"), canvas.dataset.icon, 0, 0, 32, Math.floor(performance.now() / 250));
    });
    mcont.querySelectorAll("canvas[data-skin]").forEach(canvas => {
      canvas.width = 32; canvas.height = 32;
      pixelArt.drawNilaHead(canvas.getContext("2d"), 0, 0, 32, 1, 0, 0, canvas.dataset.skin);
    });
  }
  function renderizarProgreso(region, metrics) {
    const mission = rpg.getRegionMission(region);
    const done = mission.result || {};
    const m = metrics || perfilRegion;
    const progress = (objective) => {
      if (objective.type === "food") return Math.min(m.food, objective.target) + "/" + objective.target;
      if (objective.type === "relic") return Math.min(m.relics, objective.target) + "/" + objective.target;
      if (objective.type === "power") return Math.min(m.powers, objective.target) + "/" + objective.target;
      if (objective.type === "fast") return m.ticks < 600 ? m.ticks + "/600 pasos" :
        m.ticks === 600 ? "600 pasos; el objetivo requiere menos" : "Más de 600 pasos";
      if (objective.type === "noDamage") return m.livesLost === 0 ? "Sin perder vidas" : "Vidas perdidas: " + m.livesLost;
      if (objective.type === "noPoison") return m.poisons === 0 ? "Sin tocar hongos" : "Hongos: " + m.poisons;
      return "Pendiente";
    };
    const satisfied = objective => {
      if (objective.type === "food") return m.food >= objective.target;
      if (objective.type === "relic") return m.relics >= objective.target;
      if (objective.type === "power") return m.powers >= objective.target;
      if (objective.type === "fast") return m.ticks < 600;
      if (objective.type === "noDamage") return m.livesLost === 0;
      if (objective.type === "noPoison") return m.poisons === 0;
      return false;
    };
    const status = (objective, key) => done[key] ? "Recompensa obtenida" :
      satisfied(objective) ? "Condición lista" : progress(objective);
    return `<article class="mission-card"><h3>Objetivo secundario</h3><p>${mission.secondary.label}</p><small>${status(mission.secondary, "secondary")}</small></article>` +
      `<article class="mission-card"><h3>Objetivo especial</h3><p>${mission.special.label}</p><small>${status(mission.special, "special")}</small></article>`;
  }
  function menuVista(v) {
    mn.hidden = false; historiaVisible = true; let h = "";
    const profile = rpg.getProfile();
    const xp = rpg.getXPProgress();
    if (v === "principal") {
      h = `<h2>Nila, serpiente de Eldoria</h2><p class="menu-summary">Nivel ${profile.level} · ${rpg.getRank(profile.level)}<br>${profile.coins} monedas · ${vidas}/3 vidas</p>` +
        (jugando ? MB("seguir", "Seguir") : resultadoRegion ? MB("view-result", "Ver resultados") : "") +
        MB("map", "Mapa de Eldoria") + MB("perfil", "Perfil de Nila") +
        MB("preparar", "Preparar región") + MB("shop", "Tienda de Eldoria") + MB("upgrades", "Mejoras permanentes") +
        MB("runes", "Runas y equipamiento") + MB("items", "Inventario") + MB("cosmetics", "Apariencias") +
        MB("missions", "Misiones regionales") +
        MB("daily", "Desafío diario") + MB("opc", "Configuración") + MB("log", "Logros") +
        MB("hist", "Historia") + MB("reiniciar", "Reiniciar intento") + MB("guardar", "Guardar progreso");
    } else if (v === "map" || v === "reg") {
      h = "<h2>Mapa de Eldoria</h2><p>Región actual: " + NIVELES[nivel - 1].nombre + "</p><div class='mgr map-grid'>" +
        NIVELES.map((n, i) => {
          const region = i + 1, unlocked = region <= profile.unlockedRegion;
          const stars = profile.stars[region] || 0;
          return `<button data-a="n${region}" class="region-card ${region === nivel ? "actual" : ""}" title="${n.nombre}" ${unlocked ? "" : "disabled"}>` +
            `<span>${region}. ${n.nombre}</span><small>${unlocked ? stars ? "★".repeat(stars) + "☆".repeat(3 - stars) : "Sin completar" : "Bloqueada"}</small></button>`;
        }).join("") + "</div>" + MB("preparar", "Preparar región actual") + MB("volver", "Volver");
    } else if (v === "preparar") {
      const region = Math.min(profile.unlockedRegion, Math.max(1, seleccionadaRegion));
      seleccionadaRegion = region;
      const mission = rpg.getRegionMission(region);
      h = `<h2>Preparación: ${NIVELES[region - 1].nombre}</h2><p>${NIVELES[region - 1].escena}</p>` +
        `<p>Vidas por intento: 3 · Récord de la región: ${profile.stars[region] ? "★".repeat(profile.stars[region]) : "Sin estrellas"}</p>` +
        `<div class="mission-list"><article class="mission-card"><h3>Objetivo principal</h3><p>Completa la región y supera a su guardián.</p></article>` +
        `<article class="mission-card"><h3>Objetivo secundario</h3><p>${mission.secondary.label}</p></article>` +
        `<article class="mission-card"><h3>Objetivo especial</h3><p>${mission.special.label}</p></article></div>` +
        (region === nivel && jugando ? `<h3>Progreso de esta partida</h3><div class="mission-list">${renderizarProgreso(region, { ...perfilRegion, ticks: tick })}</div>` : "") +
        MB("runes", "Seleccionar runas") + MB("start-region", "Entrar a la región") + MB("map", "Volver al mapa");
    } else if (v === "perfil") {
      h = `<h2>Perfil de Nila</h2><p class="stat-line">Nivel ${profile.level} · ${rpg.getRank(profile.level)}</p>` +
        `<div class="xp-track"><span style="width:${xp.percent}%"></span></div>` +
        `<p>${profile.xp} XP totales · ${xp.maxed ? "Nivel máximo" : xp.current + " / " + xp.required + " XP para el siguiente nivel"}</p>` +
        `<div class="stat-grid"><span>Monedas<strong>${profile.coins}</strong></span><span>Regiones<strong>${profile.completedRegions.length}/10</strong></span>` +
        `<span>Runas<strong>${profile.runes.length}</strong></span><span>Récord<strong>${profile.record}</strong></span></div>` +
        `<p>Mejor resultado: ${Object.values(profile.stars).reduce((sum, value) => sum + value, 0)} estrellas.</p>` +
        MB("upgrades", "Ver mejoras") + MB("runes", "Ver runas") + MB("cosmetics", "Ver apariencias") + MB("volver", "Volver");
    } else if (v === "shop") {
      h = `<h2>Tienda de Eldoria</h2><p>Saldo: ${profile.coins} monedas · Límite diario de monedas de partida: ${rpg.config.dailyCoinCap}.</p><div class="rpg-grid">` +
        Object.entries(rpg.config.shop).map(([id, item]) => {
          const owned = profile.items[id];
          return `<article class="rpg-card"><canvas class="item-icon" data-icon="${item.icon}" aria-hidden="true"></canvas><h3>${item.name}</h3>` +
            `<p>${item.description}</p><small>${item.unique && owned ? "Ya adquirido" : "Precio: " + item.price + " monedas"}</small>` +
            `<p>En inventario: ${owned}</p><button data-a="buy-${id}" ${item.unique && owned ? "disabled" : ""}>${item.unique && owned ? "Adquirido" : "Comprar"}</button></article>`;
        }).join("") + "</div>" + MB("volver", "Volver");
    } else if (v === "upgrades") {
      h = `<h2>Mejoras permanentes</h2><p>Las mejoras se conservan al perder vidas o reiniciar una región. Saldo: ${profile.coins} monedas.</p><div class="rpg-grid">` +
        Object.entries(rpg.config.upgrades).map(([id, upgrade]) => {
          const level = profile.upgrades[id], maxed = level >= upgrade.max;
          return `<article class="rpg-card"><h3>${upgrade.name}</h3><p>${upgrade.description}</p><small>Nivel ${level}/${upgrade.max} · ${maxed ? "Máxima" : "Precio: " + upgrade.prices[level] + " monedas"}</small>` +
            `<button data-a="upgrade-${id}" ${maxed ? "disabled" : ""}>${maxed ? "Máxima" : "Mejorar"}</button></article>`;
        }).join("") + "</div>" + MB("volver", "Volver");
    } else if (v === "runes") {
      h = `<h2>Runas y equipamiento</h2><p>Ranuras: ${profile.runeSlots} · Equipadas: ${profile.equippedRunes.filter(Boolean).length}/${profile.runeSlots}</p><div class="rpg-grid">` +
        Object.entries(rpg.config.runes).map(([id, rune]) => {
          const owned = profile.runes.includes(id), equipped = profile.equippedRunes.includes(id);
          return `<article class="rpg-card"><canvas class="item-icon" data-icon="${rune.icon}" aria-hidden="true"></canvas><h3>${rune.name}</h3><p>${rune.description}</p>` +
            `<small>${equipped ? "Equipada" : owned ? "En inventario" : "Aún por descubrir"}</small>` +
            `<button data-a="rune-${id}" ${owned ? "" : "disabled"}>${equipped ? "Desequipar" : "Equipar"}</button></article>`;
        }).join("") + "</div>" + MB("volver", "Volver");
    } else if (v === "cosmetics") {
      const names = { classic: "Clásica", moonlit: "Luz de luna", golden: "Dorada" };
      h = `<h2>Apariencias de Nila</h2><p>Las apariencias cambian los colores del sprite pixel art y no afectan las reglas del juego.</p><div class="rpg-grid">` +
        profile.cosmetics.owned.map(id =>
          `<article class="rpg-card cosmetic-card"><canvas class="skin-icon" data-skin="${id}" aria-hidden="true"></canvas><h3>${names[id]}</h3>` +
          `<small>${profile.cosmetics.active === id ? "Activa" : "Desbloqueada"}</small>` +
          `<button data-a="skin-${id}" ${profile.cosmetics.active === id ? "disabled" : ""}>${profile.cosmetics.active === id ? "Activa" : "Usar"}</button></article>`
        ).join("") + "</div>" + MB("volver", "Volver");
    } else if (v === "items") {
      h = `<h2>Inventario de Nila</h2><p>Vidas actuales: ${vidas}/3. Los consumibles se conservan entre intentos.</p><div class="rpg-grid">` +
        ["vitality", "haste", "shield"].map(id => {
          const item = rpg.config.shop[id], owned = profile.items[id];
          const usable = owned > 0 && (id !== "vitality" || vidas < 3) && (id !== "shield" || !efectos.escudo) && (id !== "haste" || efectos.rapido <= 0);
          return `<article class="rpg-card"><canvas class="item-icon" data-icon="${item.icon}" aria-hidden="true"></canvas><h3>${item.name}</h3><p>${item.description}</p>` +
            `<small>Cantidad: ${owned}</small><button data-a="use-${id}" ${usable ? "" : "disabled"}>Usar</button></article>`;
        }).join("") +
        `<article class="rpg-card"><canvas class="item-icon" data-icon="amulet" aria-hidden="true"></canvas><h3>Amuleto recolector</h3><p>Las monedas se atraen desde una casilla adicional.</p><small>${profile.items.amulet ? "Activo" : "No adquirido"}</small></article></div>` +
        MB("volver", "Volver");
    } else if (v === "missions" || v === "daily") {
      const challenge = rpg.getDailyChallenge();
      const regions = v === "daily" ? "" : NIVELES.map((n, i) => {
        const region = i + 1, mission = rpg.getRegionMission(region);
        const results = mission.result || {};
        return `<article class="mission-card"><h3>${region}. ${n.nombre}</h3><p>Principal: Completa la región.</p>` +
          `<p>${mission.secondary.label} <small>${results.secondary ? "Completado" : "Pendiente"}</small></p>` +
          `<p>${mission.special.label} <small>${results.special ? "Completado" : "Pendiente"}</small></p>` +
          `<small>Mejor resultado: ${profile.stars[region] ? "★".repeat(profile.stars[region]) : "Sin estrellas"}</small></article>`;
      }).join("");
      h = `<h2>${v === "daily" ? "Desafío diario" : "Misiones y desafíos"}</h2>` +
        `<article class="mission-card daily-card"><h3>${challenge.name}</h3><p>${challenge.description}</p>` +
        `<p>Progreso: ${Math.min(challenge.progress, challenge.target)}/${challenge.target} · Recompensa: ${challenge.coins} monedas y ${challenge.xp} XP</p>` +
        `<small>${challenge.claimed ? "Recompensa cobrada" : challenge.complete ? "Completado" : "Pendiente"} · Fecha local: ${challenge.date}</small>` +
        `<button data-a="claim-daily" ${challenge.complete && !challenge.claimed ? "" : "disabled"}>${challenge.claimed ? "Cobrado" : "Cobrar recompensa"}</button></article>` +
        (v === "missions" ? `<h3>Misiones por región</h3><div class="mission-list">${regions}</div>` : "") +
        MB("volver", "Volver");
    } else if (v === "resultado") {
      const result = resultadoRegion || { won: false, region: nivel, stars: 0, coins: monedasIntento, xp: 0, lives: vidas, rewards: [], missions: [] };
      const profileAfter = rpg.getProfile();
      h = `<h2>${result.won ? result.campaignComplete ? "El hechizo roto" : "Región completada" : "Intento terminado"}</h2>` +
        `<p>${NIVELES[result.region - 1].nombre} · ${result.won ? "Victoria" : "Derrota"}</p>` +
        `<div class="stat-grid"><span>Vidas restantes<strong>${result.lives}/3</strong></span><span>Monedas reunidas<strong>${result.coins}</strong></span>` +
        `<span>XP obtenida<strong>${result.xp}</strong></span><span>Estrellas<strong>${result.stars}/3</strong></span></div>` +
        (result.missions.length ? `<h3>Objetivos de la región</h3><div class="mission-list">${result.missions.map(m => `<article class="mission-card"><p>${m.done ? "Completado: " : "Pendiente: "}${m.label}</p></article>`).join("")}</div>` : "<p>Las monedas recogidas durante el intento se conservaron. No se entregan recompensas de objetivos incompletos.</p>") +
        `<h3>Recompensas</h3>${result.rewards.length ? mpar(result.rewards) : "<p>No hay recompensas nuevas en este intento.</p>"}` +
        `<p>Progreso guardado automáticamente · Nivel ${profileAfter.level} · ${profileAfter.coins} monedas.</p>`;
      if (result.campaignComplete) h += mpar(FINAL);
      h += MB("result-map", "Volver al mapa") + MB("retry-region", "Reintentar región") +
        MB("shop", "Visitar tienda");
      if (result.won && !result.campaignComplete && result.region < profileAfter.unlockedRegion)
        h += MB("continue-region", "Continuar a la siguiente región");
    } else if (v === "opc") {
      h = "<h2>Configuración</h2>" + MB("dif", "Dificultad: " + NOMBRES_DIF[dificultad]) +
        MB("son", "Sonido: " + (silencio ? "no" : "sí")) +
        MB("mus", "Música: " + (progreso.mus ? "sí" : "no")) +
        MB("vib", "Vibración: " + (progreso.vib ? "sí" : "no")) +
        MB("reset-all", "Borrar todos los datos guardados") + MB("volver", "Volver");
    } else if (v === "log") {
      h = `<h2>Logros ${progreso.logros.length}/${Object.keys(LOGROS).length}</h2>` +
        mpar(Object.keys(LOGROS).map(id => (progreso.logros.includes(id) ? "Conseguido: " : "Pendiente: ") + LOGROS[id][0] + ": " + LOGROS[id][1])) +
        MB("volver", "Volver");
    } else if (v === "hist") {
      h = "<h2>Nila y la Torre del Archimago</h2>" + mpar(INTRO) + MB("volver", "Volver");
    }
    mcont.innerHTML = h;
    if (v === "hist") mcont.prepend(crearEscena({
      scene: "intro", region: 0, guardianIndex: 0,
      label: "Nila parte hacia la Torre del Archimago"
    }));
    if (v === "resultado" && resultadoRegion && resultadoRegion.campaignComplete)
      mcont.prepend(crearEscena({
        scene: "final", region: 9, guardianIndex: 9,
        label: "Nila frente a la torre del Archimago derrotado"
      }));
    dibujarIconosMenu();
  }
  function abrirMenu() {
    if (historiaVisible) return;
    if (jugando && !pausado) alternarPausa();
    historiaVisible = true;                     // mientras el menú está abierto no se juega
    menuVista("principal");
  }
  function cerrarMenu() { mn.hidden = true; historiaVisible = false; if (pausado) alternarPausa(); }
  function usarConsumible(id) {
    const profile = rpg.getProfile();
    if (!profile.items[id]) { toast("No tienes ese objeto."); return; }
    if (id === "vitality") {
      if (vidas >= 3) { toast("Ya tienes el máximo de vidas."); return; }
      if (!rpg.consumeItem(id)) { toast("No se pudo consumir la poción."); return; }
      vidas = Math.min(3, vidas + 1 + profile.upgrades.recovery);
      avisar("Vitalidad restaurada. Vidas: " + vidas + "/3.");
    } else if (id === "haste") {
      if (efectos.rapido > 0) { toast("La esencia ya está activa."); return; }
      if (!rpg.consumeItem(id)) { toast("No se pudo consumir la esencia."); return; }
      efectos.rapido = 12000; programarPaso(); avisar("Esencia de rapidez activa por 12 segundos.");
    } else if (id === "shield") {
      if (efectos.escudo) { toast("Ya tienes un escudo activo."); return; }
      if (!rpg.consumeItem(id)) { toast("No se pudo consumir el escudo."); return; }
      efectos.escudo = true; avisar("Escudo rúnico preparado.");
    }
    actualizarMarcador(); menuVista("items");
  }
  mcont.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    b.blur(); const a = b.dataset.a;
    if (a === "seguir") cerrarMenu();
    else if (a === "view-result") menuVista("resultado");
    else if (a === "reiniciar") {
      if (confirm("¿Reiniciar el intento de esta región? Las monedas, experiencia y mejoras se conservarán.")) {
        cerrarMenu(); empezarNivel(nivel);
      }
    } else if (a === "map" || a === "reg") menuVista("map");
    else if (a === "preparar") { seleccionadaRegion = nivel; menuVista("preparar"); }
    else if (a === "perfil" || a === "shop" || a === "upgrades" || a === "runes" || a === "cosmetics" ||
             a === "items" || a === "missions" || a === "daily" ||
             a === "opc" || a === "log" || a === "hist") menuVista(a);
    else if (a === "volver") {
      if (menuDesdeInicio) volverAlInicio();
      else menuVista("principal");
    }
    else if (a === "start-region") {
      const region = Math.min(desbloqueado, Math.max(1, seleccionadaRegion));
      if (menuDesdeInicio) {
        cerrarPantallaInicio();
        menuDesdeInicio = false;
      }
      mn.hidden = true; historiaVisible = false; empezarNivel(region, true);
    } else if (/^n\d+$/.test(a)) {
      const region = +a.slice(1);
      if (region <= desbloqueado) { seleccionadaRegion = region; menuVista("preparar"); }
    } else if (a === "result-map") menuVista("map");
    else if (a === "retry-region") {
      mn.hidden = true; historiaVisible = false; empezarNivel(resultadoRegion ? resultadoRegion.region : nivel);
    } else if (a === "continue-region") {
      const next = resultadoRegion ? resultadoRegion.region + 1 : nivel + 1;
      if (next <= desbloqueado) { mn.hidden = true; historiaVisible = false; empezarNivel(next, true); }
    } else if (a.startsWith("buy-")) {
      const id = a.slice(4), item = rpg.config.shop[id];
      if (item && confirm("¿Comprar " + item.name + " por " + item.price + " monedas?")) {
        const result = rpg.buyItem(id);
        toast(result.ok ? "Compra realizada: " + item.name : result.reason === "funds" ? "No tienes monedas suficientes." : "Ese objeto ya está adquirido.");
      }
      menuVista("shop"); actualizarMarcador();
    } else if (a.startsWith("upgrade-")) {
      const id = a.slice(8), upgrade = rpg.config.upgrades[id];
      const profile = rpg.getProfile(), price = upgrade && upgrade.prices[profile.upgrades[id]];
      if (upgrade && price !== undefined && confirm("¿Mejorar " + upgrade.name + " por " + price + " monedas?")) {
        const result = rpg.buyUpgrade(id);
        toast(result.ok ? upgrade.name + " mejorada al nivel " + result.level + "." : result.reason === "funds" ? "No tienes monedas suficientes." : "La mejora ya está al máximo.");
        if (result.ok && id === "speed") programarPaso();
      }
      menuVista("upgrades"); actualizarMarcador();
    } else if (a.startsWith("rune-")) {
      const id = a.slice(5), result = rpg.toggleRune(id);
      if (!result.ok) toast(result.reason === "slots" ? "No tienes ranuras libres." : "No has encontrado esa runa.");
      else toast(result.equipped ? rpg.config.runes[id].name + " equipada." : rpg.config.runes[id].name + " desequipada.");
      if (id === "protection" && result.ok && result.equipped) efectos.escudo = true;
      menuVista("runes"); actualizarMarcador();
    } else if (a.startsWith("skin-")) {
      const id = a.slice(5);
      if (rpg.setCosmetic(id)) {
        apariencia = id;
        toast("Apariencia " + id + " activada.");
      } else toast("Esa apariencia no está desbloqueada.");
      menuVista("cosmetics"); dibujar();
    } else if (a.startsWith("use-")) usarConsumible(a.slice(4));
    else if (a === "claim-daily") {
      const result = rpg.claimDailyReward();
      toast(result.ok ? "Desafío cobrado: +" + result.coins + " monedas y +" + result.xp + " XP." : "El desafío aún no está listo o ya se cobró.");
      menuVista("daily"); actualizarMarcador();
    }
    else if (a === "dif") { document.getElementById("dificultad").click(); menuVista("opc"); }
    else if (a === "son") { document.getElementById("sonido").click(); menuVista("opc"); }
    else if (a === "mus") { progreso.mus = !progreso.mus; rpg.setSettings({ music: progreso.mus }); guardarProgreso(); menuVista("opc"); }
    else if (a === "vib") { progreso.vib = !progreso.vib; rpg.setSettings({ vibration: progreso.vib }); guardarProgreso(); menuVista("opc"); }
    else if (a === "reset-all") {
      if (confirm("¿Borrar todos los datos guardados de Nila? Esta acción no se puede deshacer.")) {
        if (rpg.resetAll()) location.reload();
        else toast("No se pudieron borrar todos los datos.");
      }
    }
    else if (a === "guardar") document.getElementById("guardar").click();
  });
  document.getElementById("menuBtn").addEventListener("click", abrirMenu);
  document.addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const historia = document.getElementById("historia");
    if (historia && !historia.hidden) {
      document.getElementById("historia-boton").click();
    } else if (!mn.hidden) {
      if (menuDesdeInicio) volverAlInicio();
      else cerrarMenu();
    } else if (pantallaInicio.hidden) abrirMenu();
  });

  function bucle() { dibujar(); requestAnimationFrame(bucle); }   // redibuja todo el tiempo para animar

  const nivelGuardado = Math.min(desbloqueado, Math.max(1, savedProfile.currentRegion));
  const pantallaInicio = document.getElementById("pantalla-inicio");
  const inicioEntrar = document.getElementById("inicio-entrar");
  const inicioAcciones = document.getElementById("inicio-acciones");
  const inicioJugar = document.getElementById("inicio-jugar");
  const inicioMapa = document.getElementById("inicio-mapa");
  const inicioOpciones = document.getElementById("inicio-opciones");
  const movimientoReducido = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let animacionInicio = 0;

  function animarInicio(time) {
    if (pantallaInicio.hidden) return;
    pixelArt.drawTitleScene(
      document.getElementById("inicio-escena"),
      movimientoReducido ? 0 : time / 1000,
      apariencia
    );
    animacionInicio = requestAnimationFrame(animarInicio);
  }

  function cerrarPantallaInicio() {
    pantallaInicio.hidden = true;
    cancelAnimationFrame(animacionInicio);
    historiaVisible = false;
  }

  function mostrarMenuInicio() {
    inicioEntrar.hidden = true;
    inicioEntrar.setAttribute("aria-expanded", "true");
    inicioAcciones.hidden = false;
  }

  function comenzarAventura() {
    cerrarPantallaInicio();
    mostrarCarga("Preparando Eldoria", "Cargando tu aventura...", {
      scene: "intro", region: 0, guardianIndex: 0
    }, () => mostrarHistoria("Nila y la Torre del Archimago", INTRO,
      nivelGuardado > 1 ? "Continuar en la región " + nivelGuardado : "Comenzar la aventura",
      () => empezarNivel(nivelGuardado),
      { scene: "intro", region: 0, guardianIndex: 0, label: "Nila parte hacia la Torre del Archimago" }), 1250);
  }

  function abrirMenuDesdeInicio(vista) {
    cancelAnimationFrame(animacionInicio);
    menuDesdeInicio = true;
    menuVista(vista);
  }

  function volverAlInicio() {
    mn.hidden = true;
    menuDesdeInicio = false;
    historiaVisible = true;
    pantallaInicio.hidden = false;
    mostrarMenuInicio();
    animacionInicio = requestAnimationFrame(animarInicio);
  }

  inicioEntrar.addEventListener("click", mostrarMenuInicio);
  inicioJugar.addEventListener("click", comenzarAventura);
  inicioMapa.addEventListener("click", () => abrirMenuDesdeInicio("map"));
  inicioOpciones.addEventListener("click", () => abrirMenuDesdeInicio("opc"));
  iniciar(nivelGuardado);
  bucle();
  historiaVisible = true;
  pantallaInicio.hidden = false;
  animacionInicio = requestAnimationFrame(animarInicio);
