  // ---------- 1. CONFIGURACIÓN ----------
  const lienzo = document.getElementById("lienzo");
  const ctx = lienzo.getContext("2d");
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
      texto: "Sales por un lado y apareces por el otro. Evita los hongos 🍄: restan 3 puntos.",
      escena: "Las hadas del bosque han doblado el espacio. Aquí, el borde del mapa es solo una ilusión." },
    { nombre: "Ruinas Antiguas", tono: 220, paso: 140, portales: [[{ x: 2, y: 9 }, { x: 17, y: 10 }]],
      bloques: [...rect(4, 4, 4, 1), ...rect(12, 4, 4, 1), ...rect(4, 15, 4, 1), ...rect(12, 15, 4, 1)],
      texto: "Hay muros caídos y portales 🌀: entras por uno y sales por el otro.",
      escena: "Entre columnas rotas, Nila encuentra un fuerte en ruinas. Las piedras no se mueven, pero tampoco perdonan." },
    { nombre: "Lago Helado", tono: 200, paso: 115, hielo: true,
      texto: "El hielo resbala: Nila solo puede girar cada 3 pasos. ¡Planea tus curvas!",
      escena: "Nila cruza un lago congelado. El hielo no la deja girar de golpe." },
    { nombre: "Zarzal Espinoso", tono: 285, paso: 130, aparecen: true,
      texto: "Cada 7 puntos brota una zarza nueva.",
      escena: "Un hechizo hace crecer espinas a cada paso. El zarzal se vuelve más denso mientras avanzas." },
    { nombre: "Espejo Hechizado", tono: 330, paso: 150, invertido: true,
      texto: "Controles invertidos: arriba es abajo, izquierda es derecha.",
      escena: "Nila cruza un lago embrujado. Todo lo que ve se refleja al revés, incluso sus propias órdenes." },
    { nombre: "Pantano de Niebla", tono: 160, paso: 140, niebla: 4,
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
  let nivel = 1, cfg, serpiente, direccion, siguienteDireccion, comida, puntosNivel, jugando;
  let temporizador, avisoTimer, tick, ticksComida, bloques, moviles, colorSerpiente;
  let premio, premioPendiente, premioObjetivo, premioTicks;   // premio dorado (vale 7 puntos)
  let poder, poderPendiente, poderObjetivo, poderTicks, premioTomado;   // objeto mágico y estrellas
  let efectos = { lento: 0, fantasma: 0, escudo: false };
  let particulas = [], pausado = false;
  let prevSerp = null, ultimoPaso = 0, pasoMs = 150;   // para el movimiento suave
  let jefe = null, venenos = [], intentos = 0;           // jefe final, hongos y caídas del nivel
  let dificultad = 1;                                    // 0 fácil, 1 normal, 2 difícil
  let progreso = { estrellas: {}, tiempos: {}, logros: [], runas: 0, hongos: 0, mus: true, vib: true };
  try {
    progreso = { ...progreso, ...JSON.parse(localStorage.getItem("snake-progreso")) };
    const d = localStorage.getItem("snake-dif");
    dificultad = d === null ? 1 : Number(d);
  } catch (e) {}
  let cola = [], duelo = false, llaves = 0, sacS = 0, flashS = 0, flashC = "255,255,255", textos = [];   // duelo con el guardián y efectos
  let desbloqueado = 1, record = 0;
  try {
    desbloqueado = Number(localStorage.getItem("snake-desbloqueado")) || 1;
    record = Number(localStorage.getItem("snake-record")) || 0;
  } catch (e) {}

  const DIRS = { arriba: { x: 0, y: -1 }, abajo: { x: 0, y: 1 }, izq: { x: -1, y: 0 }, der: { x: 1, y: 0 } };
  const INVERSO = { arriba: "abajo", abajo: "arriba", izq: "der", der: "izq" };

  function iniciar(n) {
    if (n) nivel = n;
    cfg = NIVELES[nivel - 1];
    serpiente = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direccion = null; siguienteDireccion = null;
    cola = []; resaltar(null); duelo = false; llaves = 0; puntosNivel = 0; tick = 0; jugando = true;
    premio = null; premioPendiente = true; premioTomado = false;
    poder = null; poderPendiente = true; poderObjetivo = 8 + Math.floor(Math.random() * 8);
    efectos = { lento: 0, fantasma: 0, escudo: false };
    particulas = []; pausado = false; prevSerp = null;
    jefe = cfg.jefe ? nuevoGuardian(2, 2) : null; venenos = [];
    document.getElementById("pausa").textContent = "⏸ Pausa";
    premioObjetivo = 4 + Math.floor(Math.random() * 10);   // aparece entre los 4 y 13 puntos
    bloques = (cfg.bloques || []).map(b => ({ ...b }));
    moviles = (cfg.moviles || []).map(m => ({ ...m }));
    colorSerpiente = "hsl(" + cfg.tono + ", 60%, 48%)";
    lienzo.style.borderStyle = cfg.abiertas ? "dashed" : "solid";  // punteado = paredes abiertas
    siguiente.hidden = true;
    clearTimeout(avisoTimer);
    colocarComida();
    for (let i = 0; i < (cfg.veneno || 0); i++) venenos.push(casillaLibre(4));
    programarPaso();
    mensaje.textContent = "Nivel " + nivel + ": " + cfg.nombre + ". " + cfg.texto;
    actualizarMarcador(); pintarSelector(); dibujar();
  }

  function ocupada(x, y) {
    return serpiente.some(s => s.x === x && s.y === y) ||
           bloques.some(b => b.x === x && b.y === y) ||
           moviles.some(m => m.x === x && m.y === y) ||
           venenos.some(v => v.x === x && v.y === y) ||
           (cfg.portales || []).flat().some(c => c.x === x && c.y === y) ||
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
    const paso = Math.max(50, cfg.paso - puntosNivel * 1.5) * (efectos.lento > 0 ? 1.7 : 1) * [1.1, 0.85, 0.68][dificultad];
    pasoMs = paso;
    clearInterval(temporizador);
    temporizador = setInterval(avanzar, paso);
  }

  // ---------- 4. CADA PASO DEL JUEGO ----------
  function avanzar() {
    if (!jugando || pausado || !siguienteDireccion) return;
    if (!cfg.hielo || !direccion || (tick + 1) % 3 === 0) { if (cola.length) siguienteDireccion = cola.shift(); direccion = siguienteDireccion; }   // hielo: gira cada 3 pasos
    tick++; ticksComida++;
    if (efectos.lento > 0 && --efectos.lento === 0) programarPaso();   // termina la poción
    if (efectos.fantasma > 0) efectos.fantasma--;

    const cabeza = { x: serpiente[0].x + direccion.x, y: serpiente[0].y + direccion.y };
    if (cfg.abiertas) {                       // paredes abiertas: aparece del otro lado
      cabeza.x = (cabeza.x + CASILLAS) % CASILLAS;
      cabeza.y = (cabeza.y + CASILLAS) % CASILLAS;
    }
    (cfg.portales || []).forEach(([a, b]) => {   // portal: entras por uno y sales por el otro
      if (cabeza.x === a.x && cabeza.y === a.y) { cabeza.x = b.x; cabeza.y = b.y; sonido("poder"); }
      else if (cabeza.x === b.x && cabeza.y === b.y) { cabeza.x = a.x; cabeza.y = a.y; sonido("poder"); }
    });
    const fuera = cabeza.x < 0 || cabeza.y < 0 || cabeza.x >= CASILLAS || cabeza.y >= CASILLAS;
    const choqueCuerpo = serpiente.some(s => s.x === cabeza.x && s.y === cabeza.y);
    const choqueJefe = jefe && jefe.x === cabeza.x && jefe.y === cabeza.y;
    const choqueBloque = !efectos.fantasma && (bloques.some(b => b.x === cabeza.x && b.y === cabeza.y) ||
                                               moviles.some(m => m.x === cabeza.x && m.y === cabeza.y));
    if (fuera || choqueCuerpo || choqueBloque || choqueJefe) {
      if (efectos.escudo) {                   // el escudo absorbe un choque: te detienes y eliges otro camino
        efectos.escudo = false; siguienteDireccion = null;
        avisar("¡El escudo te salvó! Elige otro camino.");
        logro("escudo");
        return;
      }
      return terminar();
    }

    prevSerp = serpiente.map(q => ({ ...q })); ultimoPaso = performance.now();   // para deslizarse suave
    serpiente.unshift(cabeza);
    if (premio && cabeza.x === premio.x && cabeza.y === premio.y) {   // ¡atrapó el premio!
      puntosNivel += 7;
      premio = null;
      avisar("¡Runa dorada! +7 puntos");
      sonido("premio"); explotar(cabeza.x, cabeza.y, "#f2b705"); premioTomado = true;
      flotante(cabeza.x, cabeza.y, "+7", "#f2b705"); flashC = "242,183,5"; flashS = 0.25;
      progreso.runas++; guardarProgreso(); if (progreso.runas >= 3) logro("runas");
      if (puntosNivel >= PUNTOS_NIVEL) { puntosNivel = PUNTOS_NIVEL; if (!duelo) iniciarDuelo(); }
      programarPaso();
    }
    const iv = venenos.findIndex(v => v.x === cabeza.x && v.y === cabeza.y);
    if (iv >= 0) {                            // hongo venenoso: resta 3 puntos
      venenos.splice(iv, 1);
      venenos.push(casillaLibre(4));
      puntosNivel = Math.max(0, puntosNivel - 3);
      progreso.hongos++; guardarProgreso(); if (progreso.hongos >= 3) logro("hongos");
      sonido("veneno"); explotar(cabeza.x, cabeza.y, "#8e44ff"); flotante(cabeza.x, cabeza.y, "−3", "#8e44ff"); sacS = 0.6;
      avisar("¡Hongo venenoso! −3 puntos");
      programarPaso();
    }
    if (poder && cabeza.x === poder.x && cabeza.y === poder.y) {      // objeto mágico
      sonido("poder");
      if (poder.tipo === "lento") { efectos.lento = 45; programarPaso(); }
      if (poder.tipo === "escudo") efectos.escudo = true;
      if (poder.tipo === "fantasma") efectos.fantasma = 45;
      avisar("¡" + NOMBRES[poder.tipo] + "!");
      poder = null;
    }
    if (cabeza.x === comida.x && cabeza.y === comida.y) {
      if (duelo) llaves++; else puntosNivel++;
      sonido("comer"); explotar(cabeza.x, cabeza.y, "#c8432b");
      flotante(cabeza.x, cabeza.y, duelo ? "🔑 " + llaves + "/3" : "+1", "#f2b705");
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
    if (jefe && moverGuardian()) {            // el guardián alcanzó a Nila
      if (efectos.escudo) {
        efectos.escudo = false; const p = casillaLibre(8); jefe.x = p.x; jefe.y = p.y;
        avisar("¡El escudo te salvó del guardián!"); logro("escudo");
      } else return terminar();
    }
    if (!poder && poderPendiente && puntosNivel >= poderObjetivo) {   // aparece un objeto mágico
      poder = { ...casillaLibre(3), tipo: TIPOS[Math.floor(Math.random() * TIPOS.length)] };
      poderPendiente = false; poderTicks = 0;
      avisar("¡Apareció un objeto mágico!");
    }
    if (poder && ++poderTicks > 70) poder = null;
    if (moviles.length && tick % 2 === 0) {   // los centinelas se mueven cada 2 pasos
      moverMoviles();
      if (!efectos.fantasma && moviles.some(m => serpiente.some(s => s.x === m.x && s.y === m.y))) return terminar();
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
    try {
      localStorage.setItem("snake-desbloqueado", desbloqueado);
      localStorage.setItem("snake-record", record);
    } catch (e) {}
  }

  function terminar() {
    jugando = false;
    clearInterval(temporizador); clearTimeout(avisoTimer);
    guardar(); actualizarMarcador(); dibujar();
    intentos++; sonido("perder");
    flashC = "255,23,68"; flashS = 0.5; sacS = 1; serpiente.forEach(q => explotar(q.x, q.y, colorSerpiente));   // Nila se deshace en chispas
    mensaje.textContent = "Nila ha caído.";
    setTimeout(() => mostrarHistoria("Nila ha caído", ["No te rindas: cada intento te acerca a la torre."], "Reintentar", () => iniciar()), 900);
  }

  function subirNivel() {
    jugando = false;
    clearInterval(temporizador); clearTimeout(avisoTimer);
    sonido("nivel");
    flashC = "242,183,5"; flashS = 0.5; sacS = 0.4;                // confeti dorado
    for (let i = 0; i < 24; i++) explotar(Math.random() * CASILLAS | 0, Math.random() * CASILLAS | 0, ["#f2b705", "#ff6f4d", "#8fd694", "#4fc3f7"][i % 4]);
    const estrellas = 1 + (premioTomado ? 1 : 0) + (tick < 420 ? 1 : 0);   // runa dorada + rapidez
    progreso.estrellas[nivel] = Math.max(progreso.estrellas[nivel] || 0, estrellas);
    progreso.tiempos[nivel] = Math.min(progreso.tiempos[nivel] || 9999, tick);
    if (nivel === 1) logro("primeros");
    if (nivel === 7) logro("niebla");
    if (nivel === 10) logro("heroina");
    if (intentos === 0) logro("intacta");
    if (estrellas === 3) logro("perfecta");
    guardarProgreso();
    if (nivel === NIVELES.length) {
      guardar(); actualizarMarcador(); dibujar();
      mensaje.textContent = "¡Ganaste! Completaste los 10 niveles.";
      setTimeout(() => mostrarHistoria("El hechizo roto",
        FINAL.concat(["Tu récord: " + record + " puntos."]), "Jugar de nuevo", () => empezarNivel(1), IMG_FINAL), 1500);
      return;
    }
    desbloqueado = Math.max(desbloqueado, nivel + 1);
    guardar(); actualizarMarcador(); pintarSelector(); dibujar();
    mensaje.textContent = "¡Región superada! " + "★".repeat(estrellas) + "☆".repeat(3 - estrellas) +
      " Se desbloqueó la región " + (nivel + 1) + ".";
    setTimeout(() => mostrarHistoria("¡Región superada!", ["★".repeat(estrellas) + "☆".repeat(3 - estrellas),
      "Se desbloqueó la región " + (nivel + 1) + "."], "Siguiente región", () => empezarNivel(nivel + 1)), 900);
  }

  function avisar(texto) {
    mensaje.textContent = texto;
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(() => { mensaje.textContent = ""; }, 2500);
  }

  function actualizarMarcador() {
    marcador.textContent = "Nivel " + nivel + ": " + cfg.nombre + " · " + (duelo ? "🔑 " + llaves + "/3 · " + (jefe ? jefe.nom : "") : puntosNivel + "/" + PUNTOS_NIVEL) + " · Récord: " + record + (efectos.escudo ? " · 🛡️" : "") +
      (efectos.lento > 0 ? " · 🧪" : "") + (efectos.fantasma > 0 ? " · 👻" : "") +
      (progreso.estrellas[nivel] ? " · Mejor: " + "★".repeat(progreso.estrellas[nivel]) +
        " (" + progreso.tiempos[nivel] + " pasos)" : "");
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
      b.addEventListener("click", () => { b.blur(); empezarNivel(i + 1); });
      cont.appendChild(b);
    });
  }

  // ---------- 5. DIBUJO ----------
  function color(nombre) { return getComputedStyle(document.documentElement).getPropertyValue(nombre); }

  function dibujar() {
    if (sacS > 0) { sacS -= 0.03; lienzo.style.transform = "translate(" + ((Math.random() - 0.5) * 8 * sacS).toFixed(1) + "px," + ((Math.random() - 0.5) * 8 * sacS).toFixed(1) + "px)"; }
    else lienzo.style.transform = "";
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    const hue = cfg.tono, tn = performance.now() / 1000;          // tablero a cuadros con el color de la región
    ctx.fillStyle = `hsla(${hue},55%,50%,.07)`;
    for (let x = 0; x < CASILLAS; x++) for (let y = 0; y < CASILLAS; y++) if ((x + y) % 2) ctx.fillRect(x * TAM, y * TAM, TAM, TAM);
    for (let i = 0; i < 16; i++) {              // motas de luz flotando
      const mx = ((i * 97 + tn * (8 + i % 5 * 3)) % 420) - 10, my = (i * 53 + Math.sin(tn + i) * 18 + 400) % 400;
      ctx.fillStyle = `hsla(${hue},80%,65%,${0.25 + 0.2 * Math.sin(tn * 2 + i)})`;
      ctx.beginPath(); ctx.arc(mx, my, 1.6 + i % 3 * 0.6, 0, 7); ctx.fill();
    }
    ctx.fillStyle = duelo ? "#f2b705" : color("--comida"); ctx.shadowColor = duelo ? "#f2b705" : "#ff6f4d"; ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(comida.x * TAM + TAM / 2, comida.y * TAM + TAM / 2,
            TAM / 2.4 * (1 + 0.12 * Math.sin(Date.now() / 150)), 0, Math.PI * 2);   // la baya palpita
    ctx.fill(); ctx.shadowBlur = 0;
    if (duelo) { ctx.font = "16px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff"; ctx.fillText("🔑", comida.x * TAM + TAM / 2, comida.y * TAM + TAM / 2 + 1); }
    if (premio && !(premioTicks > 55 && tick % 2)) {   // parpadea antes de desaparecer
      ctx.fillStyle = "#f2b705";
      ctx.beginPath();
      ctx.shadowColor = "#f2b705"; ctx.shadowBlur = 14;                       // brillo dorado
      ctx.arc(premio.x * TAM + TAM / 2, premio.y * TAM + TAM / 2,
              TAM / 2.1 * (1 + 0.1 * Math.sin(Date.now() / 120)), 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#9a6b00"; ctx.stroke(); ctx.shadowBlur = 0;
    }
    ctx.font = "17px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    venenos.forEach(v => ctx.fillText("🍄", v.x * TAM + TAM / 2, v.y * TAM + TAM / 2 + 1));
    (cfg.portales || []).flat().forEach(c => {
      ctx.strokeStyle = "#8e44ff"; ctx.lineWidth = 3; ctx.beginPath();
      ctx.arc(c.x * TAM + TAM / 2, c.y * TAM + TAM / 2, TAM / 2.3 + Math.sin(Date.now() / 200) * 1.5, 0, 7);
      ctx.stroke();
    });
    if (jefe) { ctx.font = "26px serif"; ctx.shadowColor = "#ff1744"; ctx.shadowBlur = 14; ctx.fillText(jefe.ic, jefe.x * TAM + TAM / 2, jefe.y * TAM + TAM / 2 + 1); ctx.shadowBlur = 0; }
    if (poder) {
      ctx.font = "17px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(ICONOS[poder.tipo], poder.x * TAM + TAM / 2, poder.y * TAM + TAM / 2 + 1);
    }
    ctx.fillStyle = color("--texto");         // bloques fijos: oscuros
    bloques.forEach(b => ctx.fillRect(b.x * TAM + 1, b.y * TAM + 1, TAM - 2, TAM - 2));
    ctx.globalAlpha = 0.5;                    // centinelas: más claros
    moviles.forEach(m => ctx.fillRect(m.x * TAM + 1, m.y * TAM + 1, TAM - 2, TAM - 2));
    ctx.fillStyle = colorSerpiente;
    serpiente.forEach((s, i) => {
      ctx.globalAlpha = i === 0 ? 1 : 0.8;
      const q = posSerp(i);
      ctx.fillRect(q.x * TAM + 1, q.y * TAM + 1, TAM - 2, TAM - 2);
    });
    ctx.globalAlpha = 1;
    const cab = serpiente[0], dir = direccion || siguienteDireccion || { x: 1, y: 0 };
    const hp = posSerp(0), cx = hp.x * TAM + TAM / 2, cy = hp.y * TAM + TAM / 2;
    [-1, 1].forEach(lado => {                 // ojos de Nila
      const ox = cx + dir.x * 4 - dir.y * 5 * lado, oy = cy + dir.y * 4 + dir.x * 5 * lado;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ox, oy, 3.2, 0, 7); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(ox + dir.x, oy + dir.y, 1.5, 0, 7); ctx.fill();
    });
    if (efectos.escudo) {
      ctx.strokeStyle = "#4fb3d9"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, TAM * 0.75, 0, 7); ctx.stroke();
    }
    particulas.forEach(q => {                 // chispas al comer
      q.x += q.vx; q.y += q.vy; q.vida--;
      ctx.globalAlpha = Math.max(0, q.vida / 25); ctx.fillStyle = q.color;
      ctx.fillRect(q.x - 2, q.y - 2, 4, 4);
    });
    particulas = particulas.filter(q => q.vida > 0);
    ctx.globalAlpha = 1;
    if (pausado) {
      ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(0, 0, lienzo.width, lienzo.height);
      ctx.fillStyle = "#fff"; ctx.font = "bold 34px Georgia, serif";
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("Pausa", 200, 200);
    }
    textos.forEach(t => {                       // números flotantes
      t.y -= 0.6; t.v--; ctx.globalAlpha = Math.max(0, t.v / 30); ctx.fillStyle = t.c;
      ctx.font = "bold 16px Georgia, serif"; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.fillText(t.t, t.x, t.y);
    });
    ctx.globalAlpha = 1; textos = textos.filter(t => t.v > 0);
    if (flashS > 0) { ctx.fillStyle = `rgba(${flashC},${flashS})`; ctx.fillRect(0, 0, lienzo.width, lienzo.height); flashS = Math.max(0, flashS - 0.04); }
    if (cfg.niebla) {                         // niebla: tapamos lo que está lejos de la cabeza
      ctx.fillStyle = color("--fondo");
      const h = serpiente[0];
      for (let x = 0; x < CASILLAS; x++)
        for (let y = 0; y < CASILLAS; y++)
          if ((x - h.x) ** 2 + (y - h.y) ** 2 > cfg.niebla ** 2) ctx.fillRect(x * TAM, y * TAM, TAM, TAM);
    }
  }

  // ---------- 6. CONTROLES ----------
  function cambiarDireccion(nombre) {
    if (historiaVisible) return;               // mientras se lee la historia, no se juega
    const original = nombre;
    if (cfg.invertido) nombre = INVERSO[nombre];   // nivel Espejo
    const nueva = DIRS[nombre];
    if (!direccion) {                           // todavía no empezó a moverse
      if (nueva === DIRS.izq || siguienteDireccion === nueva) return;   // de inicio mira a la derecha
      siguienteDireccion = nueva; mensaje.textContent = ""; resaltar(original); return;
    }
    const ultima = cola.length ? cola[cola.length - 1] : direccion;
    if (nueva === ultima || (nueva.x === -ultima.x && nueva.y === -ultima.y)) return;   // misma dirección o media vuelta
    if (cola.length >= 2) return;               // se guardan hasta 2 giros seguidos para no perder ninguno
    cola.push(nueva); resaltar(original); vibrar(6);
    if (cola.length === 1 && jugando && !pausado && performance.now() - ultimoPaso > pasoMs * 0.25) {   // reacción inmediata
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
  siguiente.addEventListener("click", () => empezarNivel(nivel + 1));

  // ---------- 7. HISTORIA ----------
  const INTRO = [
    "En el reino de Eldoria, donde los castillos tocaban las nubes, vivía Nila, una joven serpiente de escamas verdes que cuidaba el huerto del rey.",
    "Una noche, el Archimago Gris lanzó una maldición: el Pozo de Cristal, que daba agua a todo el reino, se secó. Los sabios dijeron que solo las runas doradas de su torre podían romper el hechizo. Pero la Torre del Archimago estaba al otro lado de diez regiones, y cada una guardaba un peligro nuevo.",
    "Nila hizo una reverencia al rey y partió. Para cruzar cada región necesitaba reunir 28 puntos de fuerza, y cada runa dorada que hallara valdría por siete.",
    "Al reunir 28 puntos en cada región aparecerá un guardián: tendrás que reunir 3 llaves 🔑 sin que te atrape. ¿La ayudas a llegar?"
  ];
  const FINAL = [
    "Después de cruzar prados, bosques, ruinas y pantanos, Nila llegó por fin a la Torre del Archimago al amanecer.",
    "Subió hasta lo más alto y colocó las runas doradas sobre el altar. La torre tembló, y el hechizo del Archimago Gris se rompió en mil chispas.",
    "A lo lejos, el Pozo de Cristal volvió a llenarse. El rey hizo sonar las campanas y todo Eldoria salió a celebrar.",
    "Nila ya no era una simple cuidadora de huerto: era la heroína del reino. Fin. ¡Gracias por jugar!"
  ];
  // Ilustraciones dibujadas con SVG (formas vectoriales dentro del propio código)
  const IMG_INTRO = `<svg viewBox='0 0 320 160' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Nila, una serpiente verde, camina hacia el castillo de Eldoria. A lo lejos se ve la oscura Torre del Archimago.'>
    <rect width='320' height='160' fill='#f0d9a5'/>
    <circle cx='262' cy='36' r='18' fill='#f2b705'/>
    <path d='M0 118 Q90 90 180 110 T320 102 V160 H0Z' fill='#8bbf6a'/>
    <rect x='292' y='58' width='12' height='50' fill='#4b3b6b'/><path d='M289 58 l9 -18 l9 18Z' fill='#2f2450'/>
    <rect x='40' y='62' width='70' height='46' fill='#8a8f9c'/>
    <rect x='30' y='46' width='22' height='62' fill='#9ba0ad'/><rect x='98' y='46' width='22' height='62' fill='#9ba0ad'/>
    <path d='M26 46 l15 -22 l15 22Z M94 46 l15 -22 l15 22Z' fill='#a63a2b'/>
    <rect x='68' y='84' width='14' height='24' rx='7' fill='#4a3322'/>
    <path d='M0 140 Q110 116 220 136 T320 128 V160 H0Z' fill='#5f9f4f'/>
    <ellipse cx='248' cy='146' rx='28' ry='8' fill='#6b5a49'/><ellipse cx='248' cy='144' rx='19' ry='4' fill='#b98a5a'/>
    <path d='M44 142 C66 110 92 156 116 128 S160 114 176 134' fill='none' stroke='#2f7d3a' stroke-width='14' stroke-linecap='round'/>
    <circle cx='178' cy='133' r='9' fill='#2f7d3a'/>
    <circle cx='181' cy='130' r='2.5' fill='#fff'/><circle cx='182' cy='130' r='1.2' fill='#111'/>
    <path d='M187 136 l9 2' stroke='#c8432b' stroke-width='2' stroke-linecap='round'/>
  </svg>`;
  const IMG_FINAL = `<svg viewBox='0 0 320 160' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Nila frente a la Torre del Archimago, que brilla con las runas doradas mientras el hechizo se rompe en chispas.'>
    <defs><linearGradient id='cielo' x1='0' y1='0' x2='0' y2='1'>
      <stop offset='0' stop-color='#2b2a5c'/><stop offset='1' stop-color='#f0a66b'/></linearGradient></defs>
    <rect width='320' height='160' fill='url(#cielo)'/>
    <circle cx='40' cy='24' r='1.6' fill='#fff'/><circle cx='86' cy='40' r='1.3' fill='#fff'/><circle cx='270' cy='28' r='1.6' fill='#fff'/><circle cx='232' cy='50' r='1.2' fill='#fff'/>
    <path d='M0 128 Q90 108 180 126 T320 120 V160 H0Z' fill='#3f7a46'/>
    <rect x='140' y='44' width='40' height='88' fill='#6b6580'/>
    <path d='M134 44 l26 -34 l26 34Z' fill='#4b3b6b'/>
    <circle cx='160' cy='24' r='16' fill='#f2b705' opacity='.3'/><circle cx='160' cy='24' r='5' fill='#f2b705'/>
    <rect x='154' y='70' width='12' height='20' rx='6' fill='#f2b705'/>
    <g fill='#f2b705'><circle cx='122' cy='50' r='2.5'/><circle cx='200' cy='38' r='2.5'/><circle cx='214' cy='72' r='2'/><circle cx='108' cy='84' r='2'/><circle cx='192' cy='96' r='2.5'/></g>
    <path d='M26 142 C46 120 70 158 92 136 S118 126 124 136' fill='none' stroke='#2f7d3a' stroke-width='12' stroke-linecap='round'/>
    <circle cx='126' cy='134' r='8' fill='#2f7d3a'/>
    <circle cx='129' cy='131' r='2.3' fill='#fff'/><circle cx='130' cy='131' r='1.1' fill='#111'/>
    <path d='M120 139 Q126 143 132 139' fill='none' stroke='#fff' stroke-width='1.5' stroke-linecap='round'/>
  </svg>`;
  let historiaVisible = false;

  function mostrarHistoria(titulo, parrafos, textoBoton, alTerminar, imagen) {
    const caja = document.getElementById("historia");
    const texto = document.getElementById("historia-texto");
    const boton = document.getElementById("historia-boton");
    document.getElementById("historia-titulo").textContent = titulo;
    document.getElementById("historia-imagen").innerHTML = imagen || "";
    texto.innerHTML = "";
    parrafos.forEach(t => {
      const p = document.createElement("p");
      p.textContent = t;
      texto.appendChild(p);
    });
    boton.textContent = textoBoton;
    boton.onclick = () => { caja.hidden = true; historiaVisible = false; alTerminar(); };
    historiaVisible = true;
    caja.hidden = false;
    boton.focus();
  }

  // ---------- 8. SONIDO, PODERES, PAUSA Y ESCENAS ----------
  let audioCtx = null, silencio = false;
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
  const ICONOS = { lento: "🧪", escudo: "🛡️", fantasma: "👻" };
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
    document.getElementById("pausa").textContent = pausado ? "▶ Seguir" : "⏸ Pausa";
    mensaje.textContent = pausado ? "Pausa. Pulsa P, espacio o Seguir para continuar." : "";
  }

  function empezarNivel(n) {                  // inicia el nivel y muestra su mini escena
    intentos = 0;
    iniciar(n);
    mostrarHistoria("Región " + n + ": " + NIVELES[n - 1].nombre,
      [NIVELES[n - 1].escena, "Reto: " + NIVELES[n - 1].texto,
       "Guardián: " + NIVELES[n - 1].guardian.n + " " + NIVELES[n - 1].guardian.ic + ". Al llegar a 28 puntos aparece: reúne 3 llaves 🔑 sin que te atrape."],
      "Adelante", () => {}, ilusRegion(n));
  }

  document.getElementById("pausa").addEventListener("click", (e) => { e.currentTarget.blur(); alternarPausa(); });
  document.getElementById("sonido").addEventListener("click", (e) => {
    silencio = !silencio; e.currentTarget.textContent = silencio ? "🔇" : "🔊"; e.currentTarget.blur();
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
  function guardarProgreso() { try { localStorage.setItem("snake-progreso", JSON.stringify(progreso)); } catch (e) {} }
  function logro(id) {
    if (progreso.logros.includes(id)) return;
    progreso.logros.push(id); guardarProgreso();
    toast("🏆 Logro: " + LOGROS[id][0]);
  }
  document.getElementById("logros").addEventListener("click", (e) => {
    e.currentTarget.blur();
    if (jugando && !pausado) alternarPausa();
    const lineas = Object.keys(LOGROS).map(id =>
      (progreso.logros.includes(id) ? "🏆 " : "🔒 ") + LOGROS[id][0] + ": " + LOGROS[id][1]);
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
    try { localStorage.setItem("snake-dif", dificultad); } catch (er) {}
    iniciar();
    toast("Dificultad: " + NOMBRES_DIF[dificultad]);
  });

  // Vibración en el celular (si el dispositivo la permite)
  function vibrar(patron) { if (progreso.vib && patron && navigator.vibrate) { try { navigator.vibrate(patron); } catch (e) {} } }

  // Control táctil: el pad responde al instante (también arrastrando el dedo) y se puede deslizar en cualquier parte
  const pad = document.getElementById("pad");
  let rT;
  function resaltar(n) {                        // ilumina la flecha pulsada un instante
    document.querySelectorAll(".p-arr").forEach(b => b.classList.toggle("on", b.dataset.dir === n));
    clearTimeout(rT); if (n) rT = setTimeout(() => resaltar(null), 220);
  }
  function dirDesde(dx, dy, umbral) {
    if (Math.max(Math.abs(dx), Math.abs(dy)) < umbral) return null;
    return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : (dy > 0 ? "abajo" : "arriba");
  }
  function padMover(e) {
    const r = pad.getBoundingClientRect();
    const d = dirDesde(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2), r.width * 0.12);
    if (d) cambiarDireccion(d);
  }
  pad.addEventListener("pointerdown", e => { e.preventDefault(); try { pad.setPointerCapture(e.pointerId); } catch (er) {} padMover(e); });
  pad.addEventListener("pointermove", e => { if (e.buttons) padMover(e); });
  let toque = null;
  document.addEventListener("pointerdown", e => {
    if (e.target.closest && e.target.closest("button, #menu, #historia, #pad, #toast")) return;
    toque = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  document.addEventListener("pointermove", e => {
    if (!toque || e.pointerId !== toque.id) return;
    const d = dirDesde(e.clientX - toque.x, e.clientY - toque.y, 16);
    if (d) { cambiarDireccion(d); toque = { x: e.clientX, y: e.clientY, id: e.pointerId }; }   // permite encadenar giros sin levantar el dedo
  });
  ["pointerup", "pointercancel"].forEach(ev => document.addEventListener(ev, () => { toque = null; }));

  // Botón Guardar: nivel actual, niveles desbloqueados, récord, estrellas, logros y dificultad
  document.getElementById("guardar").addEventListener("click", (e) => {
    e.currentTarget.blur();
    let ok = true;
    try {
      guardar(); guardarProgreso();
      localStorage.setItem("snake-nivel", nivel);
      localStorage.setItem("snake-dif", dificultad);
      ok = localStorage.getItem("snake-nivel") === String(nivel);
    } catch (er) { ok = false; }
    toast(ok ? "💾 Progreso guardado" : "No se pudo guardar en este navegador");
  });

  // ---------- GUARDIANES (enemigo final de cada región) ----------
  const GUARD = [
    { n: "Espantapájaros", ic: "🎃", pat: "persigue", k: 3 }, { n: "Hada Traviesa", ic: "🧚", pat: "errante", k: 2 },
    { n: "Gólem de Piedra", ic: "🗿", pat: "persigue", k: 3 }, { n: "Jinete de Hielo", ic: "🐎", pat: "patrulla", k: 2 },
    { n: "Rey de las Zarzas", ic: "🥀", pat: "errante", k: 2 }, { n: "Reflejo Maldito", ic: "🪞", pat: "salta", k: 14 },
    { n: "Fantasma del Pantano", ic: "👻", pat: "salta", k: 12 }, { n: "Enjambre de Luciérnagas", ic: "🐝", pat: "patrulla", k: 2 },
    { n: "Capitán de la Guardia", ic: "💂", pat: "persigue", k: 2 }, { n: "Archimago Gris", ic: "🧙", pat: "persigue", k: 2 }
  ];
  NIVELES.forEach((n, i) => { n.guardian = GUARD[i]; });
  function nuevoGuardian(x, y) { const g = cfg.guardian; return { x, y, pat: g.pat, k: g.k, ic: g.ic, nom: g.n, t: 0, vx: 1 }; }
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
    avisar("¡Llegó " + jefe.nom + "! Reúne 3 llaves 🔑 sin que te atrape.");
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
    const c = NIVELES[n - 1], h = c.tono, g = c.guardian;
    const em = c.veneno ? "🍄" : c.portales ? "🌀" : c.hielo ? "❄️" : c.aparecen ? "🌿" : c.invertido ? "🪞" : c.niebla ? "🌫️" : c.comidaTicks ? "✨" : c.moviles ? "💂" : c.abiertas ? "🌲" : "🌾";
    let arb = ""; for (let i = 0; i < 7; i++) { const x = 20 + i * 46 + (i * 17 % 13), a = 24 + (i * 29 % 22); arb += `<path d='M${x} 112 l8 -${a} l8 ${a}Z' fill='hsl(${h},30%,16%)'/>`; }
    return `<svg viewBox='0 0 320 150' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='Escena de la región ${n}: ${c.nombre}'>
      <defs><linearGradient id='r${n}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='hsl(${h},50%,26%)'/><stop offset='1' stop-color='hsl(${h},55%,60%)'/></linearGradient></defs>
      <rect width='320' height='150' fill='url(#r${n})'/><circle cx='270' cy='30' r='16' fill='#fff3c4' opacity='.85'/>${arb}
      <path d='M0 118 Q80 100 160 116 T320 110 V150 H0Z' fill='hsl(${h},28%,18%)'/><rect y='132' width='320' height='18' fill='hsl(${h},30%,12%)'/>
      <path d='M30 138 C52 108 78 150 102 126 S146 114 162 132' fill='none' stroke='#2f7d3a' stroke-width='14' stroke-linecap='round'/>
      <circle cx='164' cy='131' r='9' fill='#2f7d3a'/><circle cx='167' cy='128' r='2.5' fill='#fff'/><circle cx='168' cy='128' r='1.2' fill='#111'/>
      <circle cx='262' cy='100' r='30' fill='#ff1744' opacity='.18'/><text x='262' y='114' font-size='46' text-anchor='middle'>${g.ic}</text>
      <text x='16' y='34' font-size='24'>${em}</text></svg>`;
  }

  // ---------- MENÚ CENTRAL ----------
  const mn = document.getElementById("menu"), mcont = document.getElementById("mcont");
  const MB = (a, t, c) => `<button data-a="${a}" class="${c || ""}">${t}</button>`;
  const mpar = a => a.map(t => `<p>${t}</p>`).join("");
  function menuVista(v) {
    mn.hidden = false; let h = "";
    if (v === "principal") h = "<h2>Nila, serpiente de Eldoria</h2>" + MB("seguir", "▶ Seguir", "pri") + MB("reiniciar", "↻ Reiniciar región") + MB("reg", "Regiones") + MB("opc", "Opciones") + MB("log", "Logros") + MB("hist", "Historia") + MB("guardar", "💾 Guardar");
    else if (v === "reg") h = "<h2>Regiones</h2><div class='mgr'>" + NIVELES.map((n, i) => `<button data-a="n${i + 1}" title="${n.nombre}" ${i + 1 > desbloqueado ? "disabled" : ""}>${i + 1}<small>${progreso.estrellas[i + 1] ? "★".repeat(progreso.estrellas[i + 1]) : "&nbsp;"}</small></button>`).join("") + "</div>" + MB("volver", "← Volver");
    else if (v === "opc") h = "<h2>Opciones</h2>" + MB("dif", "Dificultad: " + NOMBRES_DIF[dificultad]) + MB("son", "Sonido: " + (silencio ? "no" : "sí")) + MB("mus", "Música: " + (progreso.mus ? "sí" : "no")) + MB("vib", "Vibración: " + (progreso.vib ? "sí" : "no")) + MB("guardar", "💾 Guardar progreso") + MB("volver", "← Volver");
    else if (v === "log") h = `<h2>Logros ${progreso.logros.length}/${Object.keys(LOGROS).length}</h2>` + mpar(Object.keys(LOGROS).map(id => (progreso.logros.includes(id) ? "🏆 " : "🔒 ") + LOGROS[id][0] + ": " + LOGROS[id][1])) + MB("volver", "← Volver");
    else if (v === "hist") h = IMG_INTRO + "<h2>Nila y la Torre del Archimago</h2>" + mpar(INTRO) + MB("volver", "← Volver");
    mcont.innerHTML = h;
  }
  function abrirMenu() {
    if (historiaVisible) return;
    if (jugando && !pausado) alternarPausa();
    historiaVisible = true;                     // mientras el menú está abierto no se juega
    menuVista("principal");
  }
  function cerrarMenu() { mn.hidden = true; historiaVisible = false; if (pausado) alternarPausa(); }
  mcont.addEventListener("click", e => {
    const b = e.target.closest("[data-a]"); if (!b || b.disabled) return;
    b.blur(); const a = b.dataset.a;
    if (a === "seguir") cerrarMenu();
    else if (a === "reiniciar") { cerrarMenu(); iniciar(); }
    else if (a === "reg" || a === "opc" || a === "log" || a === "hist") menuVista(a);
    else if (a === "volver") menuVista("principal");
    else if (/^n\d+$/.test(a)) { const n = +a.slice(1); if (n <= desbloqueado) { mn.hidden = true; historiaVisible = false; empezarNivel(n); } }
    else if (a === "dif") { document.getElementById("dificultad").click(); menuVista("opc"); }
    else if (a === "son") { document.getElementById("sonido").click(); menuVista("opc"); }
    else if (a === "mus") { progreso.mus = !progreso.mus; guardarProgreso(); menuVista("opc"); }
    else if (a === "vib") { progreso.vib = !progreso.vib; guardarProgreso(); menuVista("opc"); }
    else if (a === "guardar") document.getElementById("guardar").click();
  });
  document.getElementById("menuBtn").addEventListener("click", abrirMenu);
  document.addEventListener("keydown", e => { if (e.key === "Escape") { if (mn.hidden) abrirMenu(); else cerrarMenu(); } });

  function bucle() { dibujar(); requestAnimationFrame(bucle); }   // redibuja todo el tiempo para animar

  iniciar(1);
  let nivelGuardado = 1;                      // la historia ofrece continuar donde lo dejaste
  try { nivelGuardado = Math.min(desbloqueado, Number(localStorage.getItem("snake-nivel")) || 1); } catch (e) {}
  mostrarHistoria("Nila y la Torre del Archimago", INTRO,
    nivelGuardado > 1 ? "Continuar en la región " + nivelGuardado : "Comenzar la aventura",
    () => empezarNivel(nivelGuardado), IMG_INTRO);
  bucle();
