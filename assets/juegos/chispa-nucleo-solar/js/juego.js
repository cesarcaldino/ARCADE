  // ---------- 1. DATOS: LAS 10 REGIONES ----------
  // v = velocidad, g = segundos entre obstáculos, t = tipos de enemigos, h = tono del cielo, gr = gravedad
  const NIV = [
    { n: "Calles Apagadas", v: 220, g: 2.2, t: ["pico", "barrera", "mina"], h: 225, e: "Las farolas de Lumen se han apagado. Chispa sale de su taller con su cañón de luz.", r: "Salta los pinchos y barreras; también puedes disparar a las minas." },
    { n: "Mercado Oscuro", v: 235, g: 2.0, t: ["pico", "bicho", "laser", "mina"], h: 265, osc: 300, e: "Los puestos están vacíos y unos bichos de metal merodean entre las sombras.", r: "Dispara a los bichos y minas. Agáchate bajo los láseres. En la oscuridad solo ves cerca." },
    { n: "Puente Roto", v: 245, g: 2.0, t: ["pico", "hueco", "bicho", "barrera"], h: 195, viento: 1, e: "El puente sobre el río quedó partido en pedazos.", r: "Salta los huecos y las barreras. El viento acelera y frena el paso." },
    { n: "Cielo de Drones", v: 255, g: 1.9, t: ["dron", "bicho", "pico", "portal"], h: 330, plat: 1, e: "Drones vigilantes patrullan a la altura de tu cabeza.", r: "Derriba los drones y evita los campos aéreos. Usa las plataformas flotantes. Algunos drones iluminan su casco antes de lanzarse en picada." },
    { n: "Almacén", v: 260, g: 1.9, t: ["caja", "pico", "bicho", "dron", "sierra"], h: 28, e: "Cajas apiladas bloquean el paso.", r: "Rompe las cajas con 2 disparos o sáltalas. Esquiva las sierras móviles." },
    { n: "Luna de Neón", v: 290, g: 1.9, gr: 1150, t: ["bicho", "dron", "hueco", "caja", "portal"], h: 285, e: "Una anomalía debilita la gravedad: cada salto es larguísimo.", r: "Controla tus saltos con poca gravedad y evita los campos aéreos." },
    { n: "Torres de Vigilancia", v: 270, g: 1.8, t: ["torreta", "pico", "dron", "laser"], h: 160, osc: 230, e: "Las torretas disparan a ras del suelo.", r: "Salta los disparos, destruye las torretas y agáchate bajo los láseres." },
    { n: "Fábrica", v: 290, g: 1.7, t: ["caja", "torreta", "bicho", "hueco", "sierra"], h: 18, lava: 1, e: "Las máquinas trabajan sin descanso y el ritmo se acelera.", r: "Combina saltos y disparos; esquiva las sierras y los charcos de lava." },
    { n: "Zona Roja", v: 315, g: 1.55, t: ["pico", "hueco", "bicho", "dron", "caja", "torreta", "laser", "sierra"], h: 0, viento: 1, lava: 1, e: "Todo el peligro de la ciudad junto, bajo un cielo rojo.", r: "Viento, lava, láseres y sierras. ¡Aguanta hasta la bandera!" },
    { n: "Núcleo Solar", v: 260, g: 1.7, jefe: true, t: ["dron", "bicho", "hueco", "portal", "mina"], h: 45, plat: 1, lava: 1, e: "En la cima de la torre, el Gran Apagón custodia el Núcleo Solar.", r: "Evita los campos aéreos y derrota al jefe. Hay plataformas y lava en el camino." }
  ];
  const OBSTACULOS_EXTRA = [
    ["bicho", "caja"], ["barrera", "caja", "dron"], ["mina", "caja", "dron"],
    ["mina", "barrera", "laser"], ["barrera", "mina", "laser"], ["pico", "mina", "barrera"],
    ["mina", "bicho", "barrera"], ["pico", "mina", "dron"], ["portal", "barrera", "mina"],
    ["pico", "barrera", "caja", "laser"]
  ];
  const TRAMOS = [
    { n: "calma", separacion: 1.35, pareja: 0.1 },
    { n: "normal", separacion: 1, pareja: 0.3 },
    { n: "intenso", separacion: 0.78, pareja: 0.5 }
  ];
  const RUTAS_ALTAS = [
    { alturas: [0, 1, 2, 3, 4], anchos: [110, 108, 106, 104, 102], huecos: [45, 50, 55, 60] },
    { alturas: [0, 1, 3, 2, 4], anchos: [112, 95, 120, 95, 112], huecos: [50, 60, 45, 55] },
    { alturas: [0, 2, 1, 3, 4], anchos: [100, 120, 95, 115, 100], huecos: [55, 45, 60, 50] },
    { alturas: [0, 2, 3, 1, 4], anchos: [120, 100, 95, 120, 95], huecos: [45, 55, 50, 60] },
    { alturas: [0, 1, 4, 2, 3], anchos: [95, 115, 100, 110, 120], huecos: [60, 45, 55, 50] },
    { alturas: [0, 3, 1, 2, 4], anchos: [115, 95, 115, 100, 120], huecos: [50, 55, 45, 60] },
    { alturas: [0, 2, 4, 3, 1], anchos: [105, 115, 95, 120, 100], huecos: [55, 50, 60, 45] },
    { alturas: [0, 3, 2, 4, 1], anchos: [120, 105, 110, 95, 115], huecos: [45, 60, 50, 55] },
    { alturas: [0, 1, 3, 4, 2], anchos: [100, 115, 120, 95, 105], huecos: [60, 50, 45, 55] },
    { alturas: [0, 2, 4, 1, 3], anchos: [115, 100, 110, 120, 95], huecos: [50, 45, 60, 55] }
  ];
  function disenoRuta(n, variante) {
    const base = RUTAS_ALTAS[n - 1];
    if (variante === 0) return base;
    if (variante === 1) {
      const indices = [0, 1, 3, 4];
      return {
        alturas: indices.map(i => base.alturas[i]),
        anchos: indices.map(i => base.anchos[i]),
        huecos: [base.huecos[0], base.huecos[1], base.huecos[3]]
      };
    }
    return {
      alturas: [base.alturas[0], base.alturas[1], Math.floor((base.alturas[1] + base.alturas[2]) / 2), ...base.alturas.slice(2)],
      anchos: [base.anchos[0], base.anchos[1], 100, ...base.anchos.slice(2)],
      huecos: [base.huecos[0], 40, 40, ...base.huecos.slice(2)]
    };
  }
  const DIF = [{ n: "Fácil", l: 5, v: 0.88 }, { n: "Normal", l: 3, v: 1 }, { n: "Difícil", l: 2, v: 1.15 }];
  const INTRO = [
    "En la ciudad de Lumen, las luces nunca se apagaban… hasta la noche del Gran Apagón.",
    "Una máquina oscura robó el Núcleo Solar, el corazón de energía que iluminaba cada calle. Sin él, los drones patrullan y los bichos de metal reinan en las sombras.",
    "Chispa, un pequeño robot reparador con un cañón de luz, decidió recuperarlo. Tendrá que cruzar diez regiones hasta la cima de la torre.",
    "Usa ◀ y ▶ o las flechas izquierda / derecha y A / D para moverte. Salta con SALTAR, ↑, Z o espacio (dos toques: doble salto; mantén SALTAR mientras avanzas para correr) y usa DISPARAR o X para atacar hacia delante. Usa ARMA o C para cambiar entre el cañón básico y el arma especial que conserves. Puedes saltar un instante después de salir de un borde. Toca DISPARAR para un disparo, mantenlo para disparar continuamente o desliza enseguida hacia abajo para agacharte sin disparar (también puedes usar ↓ / S). Durante un mecanismo, agáchate y pulsa SALTAR para bajar de una plataforma. En cada región hay una ruta alta opcional con premios y una ruta baja más segura. Al final de cada región te espera un enemigo final: derrótalo y llega a la bandera. ¡Buena suerte!",
    "Cae sobre bichos, drones y torretas para derrotarlos y rebotar. Los saltos no dañan a los jefes ni destruyen los obstáculos. Recoge todos los orbes de la región, incluidos los de la ruta alta, para obtener la forma solar durante el combate final. El contador aumenta a medida que aparecen orbes. Es una transformación visual: no cambia el daño ni la resistencia."
  ];
  const FINAL = [
    "Chispa esquivó el último disparo y apuntó con todo su cañón. El Gran Apagón estalló en mil chispas.",
    "El Núcleo Solar flotó hasta sus manos y la torre entera se encendió.",
    "Una a una, las luces de Lumen volvieron: los puentes, los mercados, las calles. La ciudad estalló en vítores.",
    "Chispa ya no era solo un pequeño robot reparador: era la guardiana de la luz. Fin. ¡Gracias por jugar!"
  ];
  const LOG = {
    primeros: ["Primeros pasos", "Supera la región 1."],
    intocable: ["Intocable", "Supera una región sin recibir daño."],
    tirador: ["Buen tirador", "Destruye 50 enemigos."],
    monedas: ["Cazaluces", "Recoge 40 orbes de luz."],
    saltarin: ["Saltarina", "Salta 150 veces."],
    perfecta: ["Perfección", "Consigue 3 estrellas en una región."],
    heroe: ["Guardiana de la luz", "Derrota al Gran Apagón."],
    arsenal: ["Arsenal", "Recoge el arma de cada una de las 10 regiones."],
    alta: ["Cazadora de alturas", "Aterriza en la ruta alta de una bifurcación."]
  };

  // ---------- 2. PROGRESO GUARDADO ----------
  let S = { des: 1, est: {}, log: [], armas: [], orbes: 0, mej: [0, 0, 0], skins: [0], skin: 0, mus: true, dif: 1, son: true, vib: true, niv: 1, intro: 0, kills: 0, coins: 0, jumps: 0,
    secretos: [], misiones: [], desafios: [], companero: 0, ctlTam: 2, ctlPos: 2,
    jefesVencidos: [], accesorio: 0, estela: 0, recordSupervivencia: 0, // new property for tracking weapon usage
    weaponUsage: {} }; // stores count of times each weapon (by name) was fired
  let errorCarga = false;
  try {
    const guardado = localStorage.getItem("chispa");
    const previo = guardado === null ? {} : JSON.parse(guardado);
    if (!previo || typeof previo !== "object" || Array.isArray(previo)) throw new Error("Guardado inválido");
    const candidato = { ...S, ...previo };
    const objeto = valor => valor !== null && typeof valor === "object" && !Array.isArray(valor);
    if (!Array.isArray(candidato.armas) || !Array.isArray(candidato.log) || !Array.isArray(candidato.skins) ||
        !Array.isArray(candidato.mej) || candidato.mej.length !== 3 ||
        !candidato.mej.every((valor, i) => Number.isInteger(valor) && valor >= 0 && valor <= [3, 4, 3][i]) ||
        !Number.isInteger(candidato.dif) || candidato.dif < 0 || candidato.dif >= DIF.length ||
        !Number.isInteger(candidato.skin) || candidato.skin < 0 || candidato.skin > 5 ||
        !Number.isInteger(candidato.des) || candidato.des < 1 || candidato.des > 10 ||
        !Number.isInteger(candidato.niv) || candidato.niv < 1 || candidato.niv > 10 ||
        !["orbes", "kills", "coins", "jumps"].every(clave => Number.isSafeInteger(candidato[clave]) && candidato[clave] >= 0) ||
        !["son", "mus", "vib"].every(clave => typeof candidato[clave] === "boolean") ||
        ![0, 1, false, true].includes(candidato.intro) ||
        !objeto(candidato.est) || !Object.values(candidato.est).every(valor => Number.isInteger(valor) && valor >= 0 && valor <= 3) ||
        !objeto(candidato.weaponUsage) || !Object.values(candidato.weaponUsage).every(valor => Number.isSafeInteger(valor) && valor >= 0)) {
      throw new Error("Guardado inválido");
    }
    Object.assign(S, previo);
    if (previo && !Object.prototype.hasOwnProperty.call(previo, "jefesVencidos")) {
      S.jefesVencidos = NIV.map((_, i) => i + 1).filter(n => n < S.des || (n === 10 && Array.isArray(S.log) && S.log.includes("heroe")));
    }
  } catch (e) { errorCarga = true; }
  S.armas = (S.armas || []).filter(x => typeof x === "number");
  S.secretos = Array.isArray(S.secretos) ? [...new Set(S.secretos.filter(x => Number.isInteger(x) && x >= 1 && x <= 10))] : [];
  S.misiones = Array.isArray(S.misiones) ? [...new Set(S.misiones.filter(x => Number.isInteger(x) && x >= 1 && x <= 10))] : [];
  S.desafios = Array.isArray(S.desafios) ? [...new Set(S.desafios.filter(x => Number.isInteger(x) && x >= 1 && x <= 10))] : [];
  S.jefesVencidos = Array.isArray(S.jefesVencidos) ? [...new Set(S.jefesVencidos.filter(x => Number.isInteger(x) && x >= 1 && x <= 10))] : [];
  if (!Number.isInteger(S.accesorio) || S.accesorio < 0 || S.accesorio > 5) S.accesorio = 0;
  if (!Number.isInteger(S.estela) || S.estela < 0 || S.estela > 5) S.estela = 0;
  if (!Number.isFinite(S.recordSupervivencia) || S.recordSupervivencia < 0) S.recordSupervivencia = 0;
  if (!Number.isInteger(S.companero) || S.companero < 0 || S.companero > 2) S.companero = 0;
  if (!Number.isInteger(S.ctlTam) || S.ctlTam < 0 || S.ctlTam > 2) S.ctlTam = 2;
  if (!Number.isInteger(S.ctlPos) || S.ctlPos < 0 || S.ctlPos > 2) S.ctlPos = 2;
  function guardar() {
    if (errorCarga) return false;
    try { localStorage.setItem("chispa", JSON.stringify(S)); return localStorage.getItem("chispa") !== null; }
    catch (e) { return false; }
  }
  const $ = id => document.getElementById(id);
  let tmr;
  function toast(t) { const e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(tmr); tmr = setTimeout(() => { e.hidden = true; }, 2800); }
  function logro(id) {
    if (S.log.includes(id)) return;
    S.log.push(id);
    const nombre = "🏆 Logro: " + LOG[id][0];
    toast(guardar() ? nombre : nombre + " · No se pudo guardar el progreso");
  }

  // ---------- 3. SONIDO Y VIBRACIÓN ----------
  let ac;
  const SON = {
    salto: [[400, .07, "square"], [600, .07, "square"]], disp: [[900, .04, "square"]], doble: [[700, .05, "square"], [1000, .07, "square"]], poder: [[600, .07], [900, .07], [1200, .1]],
    boom: [[200, .06, "sawtooth"], [120, .1, "sawtooth"]], moneda: [[880, .06], [1320, .09]],
    dano: [[220, .12, "sawtooth"], [150, .2, "sawtooth"]], nivel: [[523, .12], [659, .12], [784, .12], [1047, .3]],
    perder: [[330, .18, "sawtooth"], [247, .18, "sawtooth"], [165, .35, "sawtooth"]],
    avisoJefe: [[310, .08, "triangle"], [390, .08, "triangle"]]
  };
  const VIB = { salto: 8, doble: 8, disp: 5, boom: 15, moneda: 10, dano: [60, 30, 60], nivel: [30, 40, 60], perder: [100, 50, 150], avisoJefe: 8 };
  function son(n) {
    if (S.vib && navigator.vibrate) { try { navigator.vibrate(VIB[n]); } catch (e) {} }
    if (!S.son) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      let t = ac.currentTime;
      SON[n].forEach(([f, d, tipo]) => {
        const o = ac.createOscillator(), v = ac.createGain();
        o.type = tipo || "triangle"; o.frequency.value = f;
        v.gain.setValueAtTime(0.1, t); v.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(v); v.connect(ac.destination); o.start(t); o.stop(t + d); t += d;
      });
    } catch (e) {}
  }

  // ---------- 4. ESTADO DEL JUEGO ----------
  const cv = $("c"), ctx = cv.getContext("2d"), W = 640, PW = 26, PH = 34;
  const IMPULSO_DOBLE = 560 * Math.sqrt(0.7); // La altura del salto depende del cuadrado del impulso.
  let px = 90;
  let H = 320, SUELO = 250, vertical = false, hudX = 10;   // se ajustan al tamaño de la pantalla (ver ajustar)
  let modo = "menu", nivel = 1, esc = 1, cfg = NIV[0], dist = 0, vel = 0, meta = 1, tt = 0, py = SUELO - PH, vy = 0, enS = true;
  let arma = null, armaGuardada = null, mun = 0, armas = [], proxArma = 0;
  let ef = { e: false, i: 0, l: 0, s: 0 }, poderes = [], proxPoder = 0, agacha = false;   // objetos mágicos y agacharse
  let plats = [], proxPl = 0, miniHecho = false, forkHecho = false, forkHasta = 0, cartel = null;                                         // plataformas y mini jefe
  let flash = 0, sac = 0, congelar = 0, mt = 0, mp = 0;                                    // golpes visuales y música   // arma actual, munición y armas tiradas en el suelo
  let saltos = 0, sp = 0, margenSalto = 0, disp = false, cd = 0, inv = 0, vidas = 3, obs = [], bal = [], balE = [], mon = [], part = [], prox = 0;
  let kills = 0, monSp = 0, monTom = 0, dano = false, jefe = null, bandera = null, sost = false, holdT = 0, corre = false;
  let combo = 0, orbesRecogidos = 0, especialUsada = false, reparacion = null, secreto = null, secretoCreado = false, tutorial = -1;
  let plataformasVisitadas = new Set();
  let bolsaObstaculos = [], ultimoObstaculo = null;
  let tramoActual = null, tandasTramo = 0;
  let supervivencia = false, tiempoSupervivencia = 0, poderJefe = 0, poderTiempo = 0, escudoJefe = false, dificultadPartida = 1;
  let evento = null, proximoEvento = 18, eventosHechos = 0;
  let encuentro = null, encuentroHecho = false;
  let izquierda = false, derecha = false, disparoPendiente = false;
  let expresion = "", tiempoExpresion = 0, derrotaJefe = null, formaSolar = false, inicioFormaSolar = 0;
  let t0 = performance.now();

  const HISTORIA_SECRETA = [
    "Las primeras farolas de Lumen fueron construidas por robots reparadores.",
    "El mercado compartía la energía solar con todos sus puestos.",
    "El puente llevaba suministros a los barrios alejados de la torre.",
    "Los drones fueron creados para repartir luz, no para vigilar.",
    "En el almacén todavía hay piezas del primer generador de Lumen.",
    "La Luna de Neón refleja la energía que escapa del Núcleo Solar.",
    "Las torres avisaban de tormentas antes de quedar bajo control del Apagón.",
    "La fábrica producía baterías para iluminar la ciudad de noche.",
    "La Zona Roja fue el último barrio en quedarse sin energía.",
    "El Núcleo Solar conserva una chispa de cada luz que encendió."
  ];
  const COMPANEROS = [
    { n: "Ninguno", desc: "Sin habilidad", requiere: 0 },
    { n: "Imán", desc: "Atrae orbes cercanos", requiere: 3 },
    { n: "Escudín", desc: "Bloquea un golpe por intento", requiere: 6 }
  ];
  const PODERES_JEFE = [
    "Escudo del Farolero", "Imán de la Reina", "Salto del Guardián", "Ráfaga del Dron",
    "Fuerza del Montacargas", "Gravedad Lunar", "Campo de la Torreta", "Prensa de choque",
    "Tiempo del Ojo", "Luz del Núcleo"
  ];
  const EFECTOS_JEFE = [
    "bloquea un golpe", "atrae orbes", "salta más alto", "dispara más rápido",
    "aumenta el daño", "reduce la gravedad", "elimina proyectiles cercanos", "destruye enemigos cercanos",
    "ralentiza el avance", "evita el daño"
  ];
  const ACCESORIOS = ["Ninguno", "Antena estrella", "Visor neón", "Corona solar", "Antena rayo", "Antena lunar"];
  const ESTELAS = ["Ninguna", "Cian", "Rosa", "Dorada", "Violeta", "Verde"];
  const REQUISITOS_PERSONALIZACION = [0, 3, 5, 8, 5, 9];
  const HISTORIA_AMBIENTE = [
    "RED DE FAROLAS: SIN ENERGÍA", "MERCADO: COMPARTIR ES LUZ",
    "PUENTE: SUMINISTROS PARA TODOS", "DRONES: ENTREGA DE LUZ",
    "ALMACÉN: GENERADOR ORIGINAL", "LUNA: REFLEJO DEL NÚCLEO",
    "TORRES: ALERTA DE TORMENTA", "FÁBRICA: BATERÍAS SOLARES",
    "ZONA ROJA: ÚLTIMA LUZ", "NÚCLEO: ENERGÍA DE LUMEN"
  ];
  const misionTexto = n => n % 2 ? "Completa la región con el cañón básico, salvo en el mecanismo regional." : "Completa la región recogiendo al menos 12 orbes.";
  const DESAFIOS = [
    { texto: "Completa la región tras aterrizar en 3 plataformas distintas de la ruta alta.", cumplido: () => plataformasVisitadas.size >= 3 },
    { texto: "Completa la región tras derrotar a 5 enemigos.", cumplido: () => kills >= 5 },
    { texto: "Completa la región tras activar la estación y recoger 6 orbes.", cumplido: () => reparacion && reparacion.hecha && orbesRecogidos >= 6 }
  ];
  const desafioRegion = n => DESAFIOS[(n - 1) % DESAFIOS.length];
  function aplicarControles() {
    const estilo = document.documentElement.style;
    estilo.setProperty("--ctl-tam", ["60%", "85%", "100%"][S.ctlTam]);
    estilo.setProperty("--ctl-pos", ["start", "center", "end"][S.ctlPos]);
  }

  function empezar(n, modoSupervivencia = false, modoPractica = false) {
    const falloSupervivencia = supervivencia && (modo === "jugando" || modo === "pausa") && !guardarSupervivencia();
    supervivencia = modoSupervivencia;
    nivel = n; cfg = { ...NIV[n - 1], t: supervivencia
      ? ["pico", "barrera", "mina", "bicho", "dron", "caja", "torreta", "laser", "sierra", "portal", "hueco"]
      : [...NIV[n - 1].t, ...OBSTACULOS_EXTRA[n - 1]] };
    dificultadPartida = S.dif;
    const d = DIF[dificultadPartida];
    vel = cfg.v * d.v; meta = cfg.v * (48 + 4 * n); vidas = d.l + S.mej[0];
    dist = 0; tt = 0; tiempoSupervivencia = 0; t0 = performance.now(); px = 90; py = SUELO - PH; vy = 0; enS = true; saltos = 0; sp = 0; margenSalto = 0; cd = 0; inv = 0; arma = null; armaGuardada = null; mun = 0; armas = []; proxArma = vel * 6;
    actualizarBotonArma();
    ef = { e: false, i: 0, l: 0, s: 0 }; poderes = []; proxPoder = vel * 12; agacha = false; flash = 0; sac = 0; congelar = 0; plats = []; proxPl = vel * 3; miniHecho = false; forkHecho = false; forkHasta = 0; cartel = null;
    obs = []; bal = []; balE = []; mon = []; part = []; prox = vel * 1.5;
    kills = 0; monSp = 0; monTom = 0; dano = false; jefe = null; bandera = null; holdT = 0; corre = false;
    combo = 0; orbesRecogidos = 0; especialUsada = false; reparacion = null; secreto = null; secretoCreado = false; tutorial = -1;
    plataformasVisitadas = new Set();
    bolsaObstaculos = []; ultimoObstaculo = null; tramoActual = null; tandasTramo = 0;
    evento = null; proximoEvento = 18; eventosHechos = 0;
    encuentro = null; encuentroHecho = false;
    expresion = ""; tiempoExpresion = 0; derrotaJefe = null; formaSolar = false; inicioFormaSolar = 0;
    const anterior = n === 1 ? 10 : n - 1;
    poderJefe = !supervivencia && !modoPractica && S.jefesVencidos.includes(anterior) ? anterior : 0;
    poderTiempo = poderJefe ? 20 : 0; escudoJefe = poderJefe === 1;
    if (supervivencia) { meta = Infinity; miniHecho = true; forkHecho = true; secretoCreado = true; }
    limpiarControles();
    if (S.companero === 2 && S.secretos.length >= COMPANEROS[2].requiere) ef.e = true;
    if (!supervivencia) S.niv = n;
    modo = "jugando"; $("menu").hidden = true;
    if (falloSupervivencia) toast("No se pudo guardar el récord ni los orbes de supervivencia");
    else if (poderJefe) toast("⚡ " + PODERES_JEFE[poderJefe - 1] + " · 20 segundos");
  }

  const rc = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  function impactoProyectil(p, anterior, b) {
    let inicio = 0, fin = 1;
    for (const [pos, delta, limite] of [
      [b.xAnterior - anterior[0], b.x - b.xAnterior - (p[0] - anterior[0]), p[2]],
      [b.yAnterior - anterior[1], b.y - b.yAnterior - (p[1] - anterior[1]), p[3]]
    ]) {
      if (delta === 0) { if (pos <= -5 || pos >= limite + 5) return false; }
      else {
        const a = (-5 - pos) / delta, z = (limite + 5 - pos) / delta;
        inicio = Math.max(inicio, Math.min(a, z)); fin = Math.min(fin, Math.max(a, z));
        if (inicio >= fin) return false;
      }
    }
    return true;
  }
  function chispas(x, y, c) {
    for (let i = 0; i < 8; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 140;
      part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: 0.45, c }); }
  }

  function elegirObstaculo() {
    if (!bolsaObstaculos.length) {
      bolsaObstaculos = cfg.t.slice();
      for (let i = bolsaObstaculos.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [bolsaObstaculos[i], bolsaObstaculos[j]] = [bolsaObstaculos[j], bolsaObstaculos[i]];
      }
      const ultimo = bolsaObstaculos.length - 1;
      if (ultimo > 0 && bolsaObstaculos[ultimo] === ultimoObstaculo) {
        [bolsaObstaculos[0], bolsaObstaculos[ultimo]] = [bolsaObstaculos[ultimo], bolsaObstaculos[0]];
      }
    }
    ultimoObstaculo = bolsaObstaculos.pop();
    return ultimoObstaculo;
  }

  function siguienteTramo() {
    if (tandasTramo === 0) {
      const opciones = tramoActual && tramoActual.n === "intenso" ? [TRAMOS[0]] : TRAMOS.filter(t => t !== tramoActual);
      tramoActual = opciones[Math.floor(Math.random() * opciones.length)];
      tandasTramo = 3 + Math.floor(Math.random() * 3);
    }
    tandasTramo--;
    return tramoActual;
  }

  function separacionSegura() {
    const velocidadMaxima = vel * 1.5 * (cfg.viento ? 1.3 : 1) * 1.12;
    // Reserva tiempo entre tandas al correr y contempla enemigos que se aproximan.
    return velocidadMaxima * 0.8 + 110 + PW + (W + 10) * 130 / (velocidadMaxima + 130);
  }

  function aparecer(dx, tipo) {
    const t = tipo || elegirObstaculo(), r = Math.random, x = W + 40 + (dx || 0);
    const o = { t, x, hp: 1, vx: 0, cd: 0.5 + r(), ph: r() * 6 };
    if (t === "pico") Object.assign(o, { y: SUELO - 24, w: 28, h: 24, hp: 99 });
    else if (t === "bicho") Object.assign(o, { y: SUELO - 22, w: 28, h: 22, vx: 20 + r() * 110, hop: r() < 0.35, base: SUELO - 22, t2: 0.5 + r(), vy2: 0 });
    else if (t === "dron") Object.assign(o, { y: SUELO - 130 + r() * 85, w: 34, h: 20, amp: 20 + r() * 55, fr: 2 + r() * 3, pica: r() < 0.3 });
    else if (t === "caja") Object.assign(o, { y: SUELO - 44, w: 30, h: 44, hp: 2 });
    else if (t === "torreta") Object.assign(o, { y: SUELO - 30, w: 28, h: 30, hp: 3 });
    else if (t === "barrera") Object.assign(o, { y: SUELO - 34, w: 38, h: 34, hp: 99 });
    else if (t === "mina") Object.assign(o, { y: SUELO - 22, w: 30, h: 22, hp: 2 });
    else if (t === "laser") Object.assign(o, { y: SUELO - 31, w: 65, h: 12, hp: 99 });
    else if (t === "sierra") Object.assign(o, { y: SUELO - 34, w: 34, h: 34, hp: 99, vx: 25 });
    else if (t === "portal") Object.assign(o, { y: SUELO - 112, w: 42, h: 48, hp: 99 });
    else if (t === "hueco") Object.assign(o, { y: SUELO, w: 110, h: 0, hp: 99, lava: !!cfg.lava });
    else throw new Error("Obstáculo desconocido: " + t);
    if ((t === "bicho" || t === "dron") && r() < 0.3) o.absorbe = true;
    obs.push(o);
    if (r() < 0.5) { mon.push({ x: x + 170, y: SUELO - 130 + r() * 90 }); monSp++; }
    return o;
  }

  function golpe() {
    if (inv > 0 || ef.s > 0 || (poderJefe === 10 && poderTiempo > 0)) return;
    if (escudoJefe && poderTiempo > 0) { escudoJefe = false; inv = 1; son("poder"); toast("🛡️ El escudo del Farolero te protegió"); return; }
    if (ef.e) { ef.e = false; inv = 1; flash = 0.15; son("poder"); toast("🛡️ ¡El escudo te protegió!"); return; }
    vidas--; combo = 0; inv = 1.3; dano = true; flash = 0.3; sac = 0.3; expresion = "dolor"; tiempoExpresion = 1; son("dano");
    if (vidas <= 0) fin(false);
  }

  function guardarSupervivencia() {
    S.recordSupervivencia = Math.max(S.recordSupervivencia, Math.floor(tiempoSupervivencia));
    return guardar();
  }

  function fin(gana) {
    modo = "fin"; formaSolar = false; limpiarControles(); let e = 0, desafioLogrado = false;
    if (supervivencia) {
      const tiempo = Math.floor(tiempoSupervivencia);
      son("perder");
      if (!guardarSupervivencia()) toast("No se pudo guardar el récord ni los orbes de supervivencia");
      setTimeout(() => { modo = "menu"; vista("supervivenciafin", { tiempo }); }, 700);
      return;
    }
    if (gana) {
      e = 1 + (dano ? 0 : 1) + (monSp === 0 || orbesRecogidos / monSp >= 0.7 ? 1 : 0);
      S.est[nivel] = Math.max(S.est[nivel] || 0, e);
      S.des = Math.max(S.des, Math.min(10, nivel + 1)); S.niv = Math.min(10, nivel + 1);
      if (nivel === 1) logro("primeros");
      if (!dano) logro("intocable");
      if (e === 3) logro("perfecta");
      if (nivel === 10) logro("heroe");
      if (!S.misiones.includes(nivel) && (nivel % 2 ? !especialUsada : orbesRecogidos >= 12)) {
        S.misiones.push(nivel); S.orbes += 15;
        toast("🎯 Misión completada: +15 orbes");
      }
      if (!S.desafios.includes(nivel) && desafioRegion(nivel).cumplido()) {
        S.desafios.push(nivel); S.orbes += 10; desafioLogrado = true;
      }
      son("nivel");
    } else son("perder");
    if (!guardar()) toast("No se pudo guardar el progreso en este navegador");
    setTimeout(() => { modo = "menu"; vista(gana && nivel === 10 ? "final" : "res", { gana, e, desafioLogrado }); }, 700);
  }

  // ---------- ARMAS: una distinta en cada región ----------
  const ARMAS = [
    { n: "Doble", ic: "✌️", mun: 40, cd: 0.26, f: (x, y) => [{ x, y: y - 5, vx: 640, dm: 1, c: "#ffe082" }, { x, y: y + 5, vx: 640, dm: 1, c: "#ffe082" }] },
    { n: "Triple", ic: "🔱", mun: 30, cd: 0.3, f: (x, y) => [-120, 0, 120].map(v => ({ x, y, vx: 640, vy: v, dm: 1, c: "#fff59d" })) },
    { n: "Ráfaga", ic: "⚡", mun: 70, cd: 0.09, f: (x, y) => [{ x, y: y + Math.random() * 6 - 3, vx: 700, dm: 1, c: "#b2ff59" }] },
    { n: "Perforante", ic: "🔷", mun: 24, cd: 0.32, f: (x, y) => [{ x, y, vx: 560, dm: 2, per: 1, hit: new Set(), w: 22, h: 6, c: "#ea80fc" }] },
    { n: "Cohete", ic: "🚀", mun: 12, cd: 0.55, f: (x, y) => [{ x, y, vx: 420, dm: 4, coh: 1, w: 14, h: 8, c: "#ff9100" }] },
    { n: "Orbe", ic: "🔮", mun: 14, cd: 0.5, f: (x, y) => [{ x, y, vx: 300, dm: 5, per: 1, hit: new Set(), w: 26, h: 26, c: "#b388ff" }] },
    { n: "Rayo", ic: "🌩️", mun: 16, cd: 0.45, f: (x, y) => [{ x: x + W / 2, y, vx: 0, dm: 2, per: 1, hit: new Set(), w: W, h: 6, life: 0.12, c: "#e1f5fe" }] },
    { n: "Escopeta", ic: "💢", mun: 18, cd: 0.5, f: (x, y) => Array.from({ length: 5 }, () => ({ x, y, vx: 560 + Math.random() * 120, vy: Math.random() * 200 - 100, dm: 1, life: 0.7, c: "#ffcc80" })) },
    { n: "Teledirigido", ic: "🎯", mun: 20, cd: 0.3, f: (x, y) => [{ x, y, vx: 420, dm: 2, hom: 1, w: 12, h: 6, c: "#69f0ae" }] },
    { n: "Cañón Solar", ic: "☀️", mun: 12, cd: 0.5, f: (x, y) => [{ x, y, vx: 480, dm: 3, per: 1, hit: new Set(), w: 46, h: 30, c: "#ffd740" }] }
  ];
  const ENCUENTROS = [
    { n: "Farolas en cortocircuito", color: "#ffe082", patron: "pulso", guardia: "bicho", puntos: [[0, 33], [38, 33]] },
    { n: "Persianas del mercado", color: "#ff9d87", patron: "alterno", guardia: "saltador", puntos: [[0, 33], [0, 73], [0, 113]] },
    { n: "Cerrojos del puente", color: "#b2ff59", patron: "fijo", guardia: "bicho", puntos: [[0, 33, 6], [36, 33, 6]] },
    { n: "Antenas de vigilancia", color: "#ea80fc", patron: "fijo", guardia: "picado", puntos: [[0, 33], [32, 33], [64, 33]] },
    { n: "Depósitos del almacén", color: "#ffb45c", patron: "fijo", guardia: "saltador", puntos: [[0, 33], [38, 33], [20, 72]] },
    { n: "Satélites lunares", color: "#ce9cff", patron: "movil", guardia: "dron", puntos: [[0, 42], [36, 42]] },
    { n: "Repetidores de la torre", color: "#b5faff", patron: "alterno", guardia: "torreta", puntos: [[0, 33], [36, 33]] },
    { n: "Válvulas de la fábrica", color: "#ffcc80", patron: "pulso", guardia: "bicho", puntos: [[0, 33], [24, 62], [48, 33]] },
    { n: "Sensores de la zona roja", color: "#ff7890", patron: "movil", guardia: "picado", puntos: [[0, 42], [30, 80], [60, 42]] },
    { n: "Sellos del Núcleo", color: "#ffd740", patron: "alterno", guardia: "torreta", puntos: [[0, 33], [32, 33], [64, 33]] }
  ];
  function crearEncuentro() {
    const config = ENCUENTROS[nivel - 1];
    encuentro = { ...config, x: W + 180, activo: false, resuelto: false, guardiaEn: 5,
      puntos: config.puntos.map(([dx, altura, hp = 1]) => ({ dx, altura, hp })) };
    encuentroHecho = true;
    prox = Math.max(prox, dist + W + 180 - 400 + separacionSegura());
  }
  function posicionPunto(p, i) {
    return { x: encuentro.x + p.dx, y: SUELO - p.altura +
      (encuentro.patron === "movil" ? Math.sin(tt * 2 + i * Math.PI) * 10 : 0), w: 26, h: 26 };
  }
  function plataformaDeApoyo() {
    return plats.find(q => Math.abs(py + PH - q.y) < 3 && px + PW - 4 > q.x && px + 4 < q.x + q.w);
  }
  function puntoAbierto(i) {
    if (encuentro.patron === "pulso") return Math.sin(tt * 2 + i * 0.8) > -0.5;
    if (encuentro.patron === "alterno") return Math.floor(tt / 1.5) % 2 === i % 2;
    return true;
  }
  function danarPunto(p, dm) {
    p.hp -= dm;
    if (p.hp <= 0 && encuentro.puntos.every(punto => punto.hp <= 0)) {
      encuentro.resuelto = true;
      armas = armas.filter(a => !a.recargaEncuentro);
      if (arma) { armaGuardada = arma; arma = null; actualizarBotonArma(); }
      son("poder"); toast(armaGuardada ? "Camino libre: cañón básico activo. Usa ARMA para recuperar el especial." : "Mecanismo desactivado: ¡camino libre!");
    }
  }
  function guardiaEncuentro() {
    const t = encuentro.guardia, dron = t === "dron" || t === "picado";
    const o = { t: dron ? "dron" : t === "torreta" ? "torreta" : "bicho",
      x: W - 40, hp: t === "torreta" ? 3 : 1, vx: t === "torreta" ? 0 : 65,
      cd: 1.5, ph: 0, guardiaEncuentro: true, ritmo: 0, disparosGuardia: 0 };
    if (dron) Object.assign(o, { y: SUELO - 90, w: 34, h: 20, amp: 20, fr: 2, pica: t === "picado" });
    else if (t === "torreta") Object.assign(o, { y: SUELO - 30, w: 28, h: 30 });
    else Object.assign(o, { y: SUELO - 22, w: 28, h: 22, hop: t === "saltador", base: SUELO - 22, t2: 1, vy2: 0 });
    obs.push(o);
  }
  function actualizarBotonArma() {
    const boton = $("bCambioArma");
    boton.disabled = !arma && !armaGuardada;
    boton.setAttribute("aria-pressed", arma ? "true" : "false");
  }
  function cambiarArma() {
    if (arma) { armaGuardada = arma; arma = null; toast("Cañón básico activo"); }
    else if (armaGuardada && mun > 0) {
      arma = armaGuardada; armaGuardada = null;
      const aviso = !supervivencia && nivel % 2 && !especialUsada && (!encuentro || encuentro.resuelto)
        ? " · Disparar fuera del mecanismo invalida la misión" : "";
      toast(arma.ic + " " + arma.n + ": " + mun + " disparos" + aviso);
    }
    actualizarBotonArma();
  }
function disparar() {
  const x = px + PW + 8, y = py + 15, primerDisparo = bal.length;
  const currentArma = arma; // capture weapon before potential nulling
  if (!arma) { bal.push({ x, y, vx: 640, dm: 1 }); cd = 0.26 * (1 - 0.1 * S.mej[2]); }
  else {
    if (!encuentro || !encuentro.activo) especialUsada = true;
    arma.f(x, y).forEach(b => { b.especial = true; bal.push(b); }); cd = arma.cd * (1 - 0.1 * S.mej[2]); mun--;
    if (mun <= 0) { arma = null; armaGuardada = null; actualizarBotonArma(); toast("Sin munición: vuelves al cañón básico"); }
  }
  if (poderTiempo > 0 && poderJefe === 4) cd *= 0.6;
  if (poderTiempo > 0 && poderJefe === 5) bal.slice(primerDisparo).forEach(b => { b.dm += 1; });
  son("disp");
  // --- TRACK WEAPON USAGE -------------------------------------------------
  registrarWeapon(currentArma);
}

/**
 * Increments the usage counter for the currently fired weapon.
 * Mirrors the logic in `disparar` to ensure consistency between
 * firing and counting. The counter is stored in {@link S.weaponUsage}
 * with weapon names as keys. The basic cannon is recorded under the
 * key "basic".
 */
function registrarWeapon(currentArma) {
  // Defensive key resolution: default to "basic" for undefined, null, or empty-string names.
  let key = currentArma?.n ?? "basic";
  if (typeof key !== "string" || key.trim() === "") key = "basic";
  if (!S.weaponUsage[key]) S.weaponUsage[key] = 0;
  S.weaponUsage[key]++;
}

/**
 * Returns a shallow copy of the weapon usage statistics.
 * Useful for debugging or for displaying player stats.
 * @returns {Object.<string, number>} Mapping from weapon name to usage count.
 */
function getWeaponUsage() {
  return { ...S.weaponUsage };
}

  const MEJ = [{ n: "Vida extra", c: 30, max: 3 }, { n: "Más munición", c: 25, max: 4 }, { n: "Disparo rápido", c: 40, max: 3 }];
  const SKINS = [{ n: "Azul", b: "#4fc3f7", h: "#81d4fa", c: 0 }, { n: "Verde", b: "#66bb6a", h: "#a5d6a7", c: 20 },
                 { n: "Rosa", b: "#ec407a", h: "#f48fb1", c: 30 }, { n: "Dorado", b: "#ffca28", h: "#ffe082", c: 50 },
                 { n: "Violeta", b: "#8e62d9", h: "#c5a1ff", c: 40 }, { n: "Plateado", b: "#8faab9", h: "#e1f4fa", c: 60 }];
  const PODER = [{ ic: "🛡️", n: "Escudo: bloquea un golpe" }, { ic: "🧲", n: "Imán: atrae los orbes" }, { ic: "⏳", n: "Tiempo lento" }, { ic: "⭐", n: "Invencible por 6 segundos" }];
  const DLG = ["Las luces se apagan… ¡y tú con ellas!", "¡Nadie cruza mis dominios!", "Este puente es mío.", "Mis drones te verán caer.",
               "¡Te aplastaré como a una lata!", "La gravedad me obedece.", "Nadie pasa mi vigilancia.", "Soy el motor de esta fábrica.",
               "Mi mirada apaga cualquier luz.", "El Núcleo Solar es mío. ¡Jamás lo tendrás!"];
  const DLG_VIGIA = ["La calle es mía.", "¡Fuera del mercado!", "No cruzarás el puente.", "Tengo tu señal.",
    "Alto en el almacén.", "Te atraparé en órbita.", "Zona vigilada.", "La fábrica está cerrada.",
    "Te tengo a la vista.", "No llegarás al Núcleo."];
  const DLG_DERROTA = ["La farola vuelve a brillar.", "El mercado recupera su luz.", "El puente vuelve a estar libre.",
    "Los drones dejan de vigilar.", "El almacén queda despejado.", "La Luna vuelve a brillar.",
    "La torre recupera su señal.", "La fábrica vuelve a funcionar.", "La Zona Roja respira de nuevo.",
    "El Gran Apagón ha caído."];
  function comprar(i, tipo, destino = "tienda") {
    const previo = { orbes: S.orbes, mej: S.mej.slice(), skins: S.skins.slice(), skin: S.skin };
    let cambio = false;
    if (tipo === 0) {
      const m = MEJ[i], costo = m.c * (S.mej[i] + 1);
      if (S.mej[i] >= m.max) toast("Ya está al máximo");
      else if (S.orbes < costo) toast("Te faltan orbes de luz");
      else { S.orbes -= costo; S.mej[i]++; cambio = true; }
    } else if (S.skins.includes(i)) { S.skin = i; cambio = true; }
    else if (S.orbes < SKINS[i].c) toast("Te faltan orbes de luz");
    else { S.orbes -= SKINS[i].c; S.skins.push(i); S.skin = i; cambio = true; }
    if (cambio && !guardar()) { Object.assign(S, previo); toast("No se pudo guardar; no se aplicó el cambio"); }
    vista(destino);
  }
  const PENT = [0, 3, 5, 7, 10, 12, 15];
  function nota() {                             // música de fondo generada en vivo: cambia con cada región
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const raiz = 55 * Math.pow(2, ((nivel * 2) % 12) / 12), t = ac.currentTime, i = mp++;
      const tono = (f, d, tipo, v) => {
        const o = ac.createOscillator(), g2 = ac.createGain(); o.type = tipo; o.frequency.value = f;
        g2.gain.setValueAtTime(v, t); g2.gain.exponentialRampToValueAtTime(0.001, t + d);
        o.connect(g2); g2.connect(ac.destination); o.start(t); o.stop(t + d);
      };
      if (i % 2 === 0) tono(raiz * Math.pow(2, [0, 0, 3, 0, 5, 3, 7, 5][(i >> 1) % 8] / 12), 0.28, "triangle", 0.07);
      else if (Math.random() < 0.55) tono(raiz * 4 * Math.pow(2, PENT[Math.random() * PENT.length | 0] / 12), 0.15, "square", 0.025);
      if ((jefe || evento) && i % 4 === 0) tono(raiz * 0.5, 0.2, "sawtooth", 0.05);
    } catch (e) {}
  }

  // ---------- ENEMIGO FINAL: uno distinto por región ----------
  const JEFES = [
    { n: "Farolero Roto", pat: "tirador", hp: 8, col: "#78909c", w: 60, h: 80 },
    { n: "Bicho Reina", pat: "carga", hp: 10, col: "#c62828", w: 70, h: 55 },
    { n: "Guardián del Puente", pat: "tirador", hp: 12, col: "#6d4c41", w: 70, h: 90 },
    { n: "Dron Madre", pat: "volador", hp: 12, col: "#455a64", w: 80, h: 60 },
    { n: "Montacargas", pat: "carga", hp: 14, col: "#f9a825", w: 80, h: 60 },
    { n: "Meteoro Lunar", pat: "volador", hp: 14, col: "#7e57c2", w: 70, h: 70 },
    { n: "Torreta Mayor", pat: "tirador", hp: 16, col: "#37474f", w: 70, h: 100 },
    { n: "Prensa Hidráulica", pat: "carga", hp: 18, col: "#e64a19", w: 90, h: 70 },
    { n: "Ojo Rojo", pat: "volador", hp: 20, col: "#b71c1c", w: 90, h: 70 },
    { n: "Gran Apagón", pat: "tirador", hp: 30, col: "#4a148c", w: 90, h: 110 }
  ];
  function nuevoJefe(mini) {                    // mini = vigía de mitad de región: más pequeño y débil
    const d = JEFES[nivel - 1], k = mini ? 0.75 : 1, w = d.w * k, h = d.h * k;
    const hp = Math.round((mini ? d.hp * 0.4 + 2 : d.hp) * [0.8, 1, 1.25][dificultadPartida]);
    return { ...d, w, h, hp, hpMax: hp, mini, fase: 1, nom: mini ? "Vigía de " + cfg.n : d.n,
      x: W + 80, y: SUELO - h, cd: 2, n: 0, estado: "", entrada: 2.4, avisoSonado: false };
  }
  function puntoDebil(j) {
    const [x, y] = ASPECTOS_JEFE[nivel - 1].ojo;
    const cx = j.x + j.w * x / 100, cy = j.y + j.h * y / 100;
    return { x: cx - 14, y: cy - 14, w: 28, h: 28, cx, cy };
  }
  function moverJefe(dt) {
    const j = jefe;
    j.entrada = Math.max(0, j.entrada - dt);
    if (j.estado !== "carga" && j.x > 500) j.x -= 120 * dt;          // entra a escena
    j.cd -= dt;
    if (j.cd <= 0.7 && j.estado !== "carga" && !j.avisoSonado) { j.avisoSonado = true; son("avisoJefe"); }
    if (j.estado !== "carga" && j.x <= 500 && j.pat !== "carga") {
      const destino = 470 + Math.sin(tt * (nivel === 7 ? 1.1 : 0.7) + nivel) * (j.pat === "volador" ? 22 : 14);
      j.x += Math.max(-35 * dt, Math.min(35 * dt, destino - j.x));
    }
    if (j.pat === "tirador") {                                      // dispara bajo y alto, y suelta drones
      if (j.cd <= 0) {
        const turno = j.n++, alto = turno % 2;
        const y = nivel === 7 ? SUELO - [12, 55, 85][turno % 3] : alto ? SUELO - 85 : SUELO - 12;
        const vx = -(260 + nivel * 12) * (nivel === 3 && !alto ? 0.85 : 1) * (j.fase === 2 ? 1.15 : 1);
        balE.push({ x: j.x, y, vx });
        if ((nivel === 3 && j.fase === 2 && alto) || (nivel === 1 && j.fase === 2 && alto) ||
            (nivel === 7 && j.fase === 2 && !alto)) {
          balE.push({ x: j.x + (nivel === 3 ? 80 : 65), y, vx });
        } else if (nivel === 10 && j.fase === 2 && turno % 4 === 3) {
          balE.push({ x: j.x + 45, y: SUELO - 12, vx: vx * 0.9 });
        }
        if (j.n % 4 === 0) obs.push({ t: "dron", x: W - 34, y: SUELO - 100, w: 34, h: 20, hp: 1, vx: 90, cd: 0, ph: 0 });
        j.cd = (1.5 - nivel * 0.05) * (0.7 + Math.random() * 0.6) * (j.fase === 2 ? 0.9 : 1);
        j.avisoSonado = false;
      }
    } else if (j.pat === "carga") {                                 // parpadea en rojo y embiste: ¡salta!
      if (j.estado === "carga") {
        const progreso = Math.max(0, Math.min(1, (500 - j.x) / (520 + j.w)));
        const velocidadCarga = nivel === 5 ? 420 + progreso * 140 : nivel === 8 ? 460 : 520;
        j.x -= (velocidadCarga + (j.fase === 2 ? 70 : 0)) * dt;
        j.y = SUELO - j.h - (nivel === 2 ? Math.sin(progreso * Math.PI) * (j.fase === 2 ? 58 : 40) : 0);
        if (j.x < -j.w - 20) {
          j.estado = ""; j.x = W + 60; j.y = SUELO - j.h;
          j.cd = j.fase === 2 ? 1.5 + Math.random() : 2 + Math.random() * 2; j.avisoSonado = false;
        }
      } else if (j.cd <= 0 && j.x <= 505) {
        j.estado = "carga"; j.n++;
        if ((nivel === 8 && (j.fase === 2 || j.n % 2 === 0)) || (j.fase === 2 && j.n % 2 === 0)) {
          balE.push({ x: j.x + 35, y: SUELO - 12, vx: nivel === 8 ? -260 : -220, color: "#ffbd67" });
          if (nivel === 8 && j.fase === 2 && j.n % 2 === 0) balE.push({ x: j.x + 105, y: SUELO - 12, vx: -260, color: "#ffbd67" });
        }
      }
    } else {                                                        // vuela y dispara apuntando a Chispa
      j.y = SUELO - 150 + Math.sin(tt * 1.3) * 45;
      if (j.cd <= 0) {
        const dx = Math.max(80, j.x - px), dy = py + PH / 2 - (j.y + j.h / 2), y = j.y + j.h / 2;
        const vy = Math.max(-180, Math.min(180, dy / (dx / 260)));
        j.n++;
        if (nivel === 4) {
          balE.push({ x: j.x, y, vx: j.n % 2 ? -235 : -260, vy });
          if (j.fase === 2 && j.n % 2 === 0) balE.push({ x: j.x + 55, y, vx: -260, vy: vy - 45 });
        } else {
          const onda = nivel === 6 ? 105 : 50, frecuencia = nivel === 6 ? 2.5 : 4;
          const color = nivel === 6 ? "#d29aff" : "#ff527e";
          balE.push({ x: j.x, y, vx: -260, vy, onda, frecuencia, faseOnda: 0, color });
          if (j.fase === 2 && j.n % 2 === 0) balE.push({ x: j.x + 70, y, vx: -260, vy, onda, frecuencia, faseOnda: Math.PI, color });
        }
        j.cd = (1.3 - nivel * 0.05) * (0.7 + Math.random() * 0.6) * (j.fase === 2 ? 0.9 : 1);
        j.avisoSonado = false;
      }
    }
  }

  function matar(o) {
    o.dead = 1;
    if (["bicho", "dron", "torreta"].includes(o.t)) {
      kills++; S.kills++;
      combo++;
      if (combo % 5 === 0) { S.orbes += 3; toast("⚡ Combo x" + combo + ": +3 orbes"); }
      if (S.kills >= 50) logro("tirador");
    }
    chispas(o.x + o.w / 2, o.y + o.h / 2, "#ffb74d"); son("boom");
  }
  function danar(o, dm) { if (o.hp > 50 || o.dead) return; o.hp -= dm; if (o.hp <= 0) matar(o); }
  function danarJefe(dm) {
    jefe.hp -= dm;
    if (!jefe.mini && jefe.fase === 1 && jefe.hp > 0 && jefe.hp <= jefe.hpMax / 2) {
      jefe.fase = 2; jefe.tDesprender = 1; chispas(jefe.x + jefe.w / 2, jefe.y + jefe.h / 2, "#ff8b67"); toast("⚠️ " + jefe.nom + " entra en fase 2");
    }
    if (jefe.hp <= 0) {                         // al caer el enemigo final aparece la bandera
      chispas(jefe.x + jefe.w / 2, jefe.y + jefe.h / 2, "#ffd54f"); chispas(jefe.x + jefe.w / 2, jefe.y + jefe.h / 2, "#ff5252");
      const mini = jefe.mini; derrotaJefe = { ...jefe, restante: 0.8 }; jefe = null; balE = []; son("boom"); congelar = 0.2; sac = 0.5; expresion = "celebra"; tiempoExpresion = 2.5;
      if (mini) {                               // mini jefe: premio de orbes, arma y objeto mágico
        S.orbes += 5; monTom += 5; armas.push({ x: W + 20, y: SUELO - 22 }); poderes.push({ x: W + 90, y: SUELO - 80, t: Math.random() * 4 | 0 });
        toast("¡Vigía de " + cfg.n + " derrotado! +5 orbes y botín 🎁");
      } else {
        formaSolar = false;
        let guardado = true;
        if (!supervivencia && !S.jefesVencidos.includes(nivel)) {
          S.jefesVencidos.push(nivel);
          guardado = guardar();
        }
        bandera = { x: W + 60 };
        toast(guardado ? DLG_DERROTA[nivel - 1] + " Poder desbloqueado: " + PODERES_JEFE[nivel - 1] + " 🚩" : "Jefe derrotado, pero no se pudo guardar el poder");
      }
    }
  }
  function explotar(x, y, impactoJefe = false) {                     // explosión del cohete: daña todo lo cercano
    son("boom"); for (let i = 0; i < 3; i++) chispas(x, y, i ? "#ffb74d" : "#fff176");
    obs.forEach(o => { if (o.hp <= 50 && !o.dead && Math.hypot(o.x + o.w / 2 - x, o.y + o.h / 2 - y) < 80) danar(o, 4); });
    if (encuentro && encuentro.activo && !encuentro.resuelto) encuentro.puntos.forEach((p, i) => {
      const q = posicionPunto(p, i);
      if (p.hp > 0 && puntoAbierto(i) && Math.hypot(q.x + q.w / 2 - x, q.y + q.h / 2 - y) < 80) danarPunto(p, 4);
    });
    if (jefe && jefe.hp > 0) {
      const punto = puntoDebil(jefe);
      if (impactoJefe || Math.hypot(punto.cx - x, punto.cy - y) < 24) danarJefe(4);
    }
  }

  // ---------- 5. CADA CUADRO DEL JUEGO ----------
  function act(dt) {
    const g = (cfg.gr || 1800) * (poderTiempo > 0 && poderJefe === 6 ? 0.65 : 1);
    if (congelar > 0) { congelar -= dt; return; }                 // pausa breve al derrotar al jefe
    ef.i -= dt; ef.l -= dt; ef.s -= dt;
    tiempoExpresion = Math.max(0, tiempoExpresion - dt);
    poderTiempo = Math.max(0, poderTiempo - dt);
    if (S.mus) { mt += dt; if (mt >= Math.max(0.14, (0.26 - nivel * 0.012) * (jefe ? 0.7 : evento ? 0.8 : corre ? 0.9 : 1))) { mt = 0; nota(); } }
    holdT = sost ? holdT + dt : 0; corre = holdT > 0.3;          // mantener presionado el salto = correr
    const velocidad = vel * (supervivencia ? 1 + Math.min(tiempoSupervivencia / 240, 0.7) : 1) * (corre ? 1.5 : 1) * (ef.l > 0 ? 0.6 : 1) *
      (poderTiempo > 0 && poderJefe === 9 ? 0.8 : 1) * (evento && evento.tipo === "persecucion" ? 1.12 : 1) *
      (evento && evento.tipo === "tormenta" ? 0.9 + 0.08 * Math.sin(tt * 2) : 1) *
      (cfg.viento ? 1 + 0.3 * Math.sin(tt * 0.9) : 1);
    const xAnterior = px, pyAnterior = py, direccion = Number(derecha) - Number(izquierda);
    const destino = px + direccion * velocidad * dt;
    px = Math.max(30, Math.min(160, destino));
    let V = jefe ? 0 : supervivencia ? velocidad : dt > 0 && direccion > 0 ? Math.max(0, destino - px) / dt : 0;
    if (encuentro && !encuentro.resuelto && dt > 0) V = Math.min(V, Math.max(0, encuentro.x - 400) / dt);
    if (tutorial === 0 && direccion && dt > 0) tutorial = 1;
    if (corre && direccion && enS && Math.random() < 0.6) part.push({ x: px + 4, y: py + PH - 2, vx: -80 - Math.random() * 60, vy: -20 - Math.random() * 30, v: 0.3, c: "#cfd8dc" });
    dist += V * dt; tt += dt; sp -= dt; cd -= dt; inv -= dt;
    if (encuentro) {
      encuentro.x -= V * dt;
      if (!encuentro.activo && encuentro.x <= 400) {
        encuentro.activo = true;
        toast(encuentro.n + ": usa " + ARMAS[nivel - 1].n + " en los núcleos iluminados");
      }
      if (encuentro.activo && !encuentro.resuelto) {
        encuentro.guardiaEn -= dt;
        if (encuentro.guardiaEn <= 0 && !obs.some(o => o.guardiaEncuentro && !o.dead)) {
          guardiaEncuentro(); encuentro.guardiaEn = 6;
        }
      }
      if (encuentro.resuelto && encuentro.x + 100 < px) encuentro = null;
    }
    margenSalto = Math.max(0, margenSalto - dt);
    const hueco = obs.some(o => o.t === "hueco" && !o.lava && px + 8 > o.x - (V + o.vx) * dt && px + PW - 8 < o.x - (V + o.vx) * dt + o.w);
    const apoyo = encuentro && encuentro.activo && !encuentro.resuelto && agacha && sp > 0 && enS && plataformaDeApoyo();
    if (apoyo) { py = apoyo.y - PH + 4; vy = 0; enS = false; saltos = 0; margenSalto = 0; sp = 0; }
    const estabaEnSuelo = enS;
    if (sp > 0 && (enS || saltos < 2)) {          // salto normal, o doble salto si ya estás en el aire
      const doble = !enS && !(margenSalto > 0 && saltos === 0);
      vy = (doble ? -IMPULSO_DOBLE : -620) * (poderTiempo > 0 && poderJefe === 3 ? 1.15 : 1); saltos = doble ? 2 : 1; enS = false; sp = 0;
      margenSalto = 0;
      if (tutorial < 0) S.jumps++;
      if (doble) chispas(px + PW / 2, py + PH, "#80deea");
      son(doble ? "doble" : "salto");
      if (tutorial < 0 && S.jumps === 150) logro("saltarin");
      if (tutorial === 1 && !doble) tutorial = 2;
      else if (tutorial === 2 && doble) tutorial = 3;
    }
    const antes = py + PH;
    vy += g * dt; py += vy * dt;
    if (py < 0) { py = 0; vy = Math.max(0, vy); }
    const cayendo = vy > 0;
    let pl = null;
    if (vy >= 0) {
      for (const q of plats) {
        if (px + PW - 4 > q.x - V * dt && px + 4 < q.x - V * dt + q.w &&
            antes <= q.y + 3 && py + PH >= q.y && (!pl || q.y < pl.y)) pl = q;
      }
    }
    if (pl) {
      py = pl.y - PH; vy = 0; enS = true; saltos = 0;
      if (pl.alta) { if (Number.isInteger(pl.indiceAlta)) plataformasVisitadas.add(pl.indiceAlta); logro("alta"); }
    }          // aterriza sobre una plataforma
    else if (!hueco && py >= SUELO - PH && vy >= 0) { py = SUELO - PH; vy = 0; enS = true; saltos = 0; } else enS = false;
    if (enS) margenSalto = 0;
    else if (estabaEnSuelo && saltos === 0) margenSalto = 0.1;
    if (py > SUELO + 90) {                      // cayó por un hueco: pierde vida y vuelve al suelo
      obs = obs.filter(o => !(o.t === "hueco" && px + PW > o.x && px < o.x + o.w));
      py = SUELO - PH; vy = 0; golpe();
      if (modo !== "jugando") return;
    }
    if (encuentro && encuentro.activo && !encuentro.resuelto && !arma && !armaGuardada) {
      let recarga = armas.find(a => a.recargaEncuentro);
      if (!recarga) { recarga = { x: 160, y: SUELO - 22, recargaEncuentro: true }; armas.push(recarga); }
      if (pl) { recarga.x = px + PW / 2; recarga.y = pl.y - 22; recarga.sobrePlataforma = true; }
      else if (recarga.sobrePlataforma) { recarga.x = 160; recarga.y = SUELO - 22; recarga.sobrePlataforma = false; }
    }
    const disparoActivo = disp || disparoPendiente;
    if (disparoActivo && cd <= 0 && bal.length < 16) {
      disparar(); disparoPendiente = false;
      origenDisparo.forEach(origen => { if (origen.estado === "disparando") origen.disparado = true; });
    }
    if (tutorial >= 0) {
      if (tutorial === 3 && agacha && enS) tutorial = 4;
      else if (tutorial === 4 && disparoActivo) { tutorial = -1; modo = "menu"; limpiarControles(); vista("tutorialfin"); }
      bal.forEach(b => { b.x += (b.vx > 0 ? b.vx : b.vx - V) * dt; b.y += (b.vy || 0) * dt; });
      bal = bal.filter(b => b.x > -20 && b.x < W + 20);
      return;
    }
    if (evento && tt >= evento.hasta) { evento = null; proximoEvento = tt + 18; }
    if (!evento && !jefe && !bandera && tt >= proximoEvento) {
      const tipos = ["apagon", "tormenta", "persecucion"];
      const tipo = tipos[eventosHechos++ % tipos.length];
      evento = { tipo, hasta: tt + 8 };
      toast({ apagon: "⚠️ Apagón temporal", tormenta: "⚡ Tormenta eléctrica: velocidad variable", persecucion: "🚨 ¡Persecución! Aumenta la velocidad" }[tipo]);
    }

    if (!reparacion && dist >= meta * 0.13 &&
        obs.every(o => o.dead || o.x + o.w <= W + 180 - separacionSegura())) {
      const puente = nivel % 2 === 1;
      const obstaculo = puente
        ? { t: "hueco", x: W + 180, y: SUELO, w: 110, h: 0, hp: 99, vx: 0, lava: !!cfg.lava }
        : { t: "pico", x: W + 180, y: SUELO - 24, w: 28, h: 24, hp: 99, vx: 0 };
      obs.push(obstaculo);
      reparacion = { x: W + 80, obstaculo, puente, hecha: false };
      prox = Math.max(prox, dist + 140 + separacionSegura());
    }
    if (!secretoCreado && dist >= meta * 0.7) {
      secretoCreado = true;
      if (!S.secretos.includes(nivel)) {
        plats.push({ x: W + 30, y: SUELO - 90, w: 120 });
        secreto = { x: W + 90, y: SUELO - 115 };
      }
    }

    if (!supervivencia && !encuentroHecho && miniHecho && !jefe && !bandera &&
        dist >= meta * 0.78 && obs.every(o => o.dead || o.x + o.w <= W + 180 - separacionSegura())) crearEncuentro();

    if (!jefe && !bandera && (!encuentro || encuentro.resuelto) && dist >= prox && dist < meta - 250) {
      let distanciaPareja = 0;
      if (dist >= forkHasta) {
        const dificultadTramo = siguienteTramo();
        const primero = aparecer(), suelo = ["pico", "barrera", "caja", "mina"];
        if (suelo.includes(primero.t) && Math.random() < dificultadTramo.pareja) {
          const opciones = cfg.t.filter(t => suelo.includes(t) && t !== primero.t);
          if (opciones.length) {
            const segundo = opciones[Math.floor(Math.random() * opciones.length)];
            bolsaObstaculos = bolsaObstaculos.filter(t => t !== segundo);
            ultimoObstaculo = segundo;
            distanciaPareja = 170 + Math.floor(Math.random() * 3) * 20;
            aparecer(distanciaPareja, segundo);
          }
        }
        const separacion = vel * cfg.g * (0.7 + Math.random() * 0.6) * dificultadTramo.separacion;
        prox = dist + (supervivencia
          ? Math.max(vel * 1.1, separacion, distanciaPareja ? distanciaPareja + vel * 1.25 : 0)
          : Math.max(separacion, distanciaPareja + separacionSegura()));
      } else {
        prox = dist + vel * cfg.g * 1.4;
      }
    }
    if ((!encuentro || encuentro.resuelto) && dist >= proxPoder && (jefe || dist < meta - 250)) {          // objeto mágico flotando en el aire
      poderes.push({ x: W + 40, y: SUELO - 75 - Math.random() * 40, t: Math.random() * 4 | 0 });
      proxPoder = dist + vel * (14 + Math.random() * 8);
    }
    if ((!encuentro || encuentro.resuelto) && dist >= proxArma && (jefe || dist < meta - 350) && !obs.some(o => o.x > W - 90)) {   // aparece un arma en el suelo
      armas.push({ x: W + 40, y: SUELO - 22 });
      proxArma = dist + vel * (10 + Math.random() * 6);
    }
    if (!jefe && !bandera && !miniHecho && dist >= meta * 0.5) { miniHecho = true; jefe = nuevoJefe(true); expresion = "sorpresa"; tiempoExpresion = 1.5; toast("🗣️ " + jefe.nom + ": “" + DLG_VIGIA[nivel - 1] + "”"); }
    // La cámara se detiene con el jefe; espera los últimos orbes mientras aún sea posible recogerlos todos.
    if (!jefe && !bandera && encuentroHecho && (!encuentro || encuentro.resuelto) && dist >= meta && (mon.length === 0 || orbesRecogidos < monSp - mon.length)) {
      jefe = nuevoJefe(); formaSolar = monSp > 0 && orbesRecogidos === monSp;
      if (formaSolar) inicioFormaSolar = tt;
      expresion = "sorpresa"; tiempoExpresion = 1.5;
      toast("🗣️ " + jefe.nom + ": “" + DLG[nivel - 1] + "”" + (formaSolar ? " ☀️ ¡Forma solar activada!" : ""));
    }

    bal.forEach(b => {
      if (b.hom) {                              // teledirigido: se acerca al enemigo más cercano
        let t = null, bd = 1e9;
        for (const o of obs) if (o.hp <= 50 && o.x > b.x && o.x - b.x < bd) { bd = o.x - b.x; t = o; }
        if (encuentro && encuentro.activo && !encuentro.resuelto) encuentro.puntos.forEach((p, i) => {
          const q = posicionPunto(p, i);
          if (p.hp > 0 && puntoAbierto(i) && q.x > b.x && q.x - b.x < bd) { bd = q.x - b.x; t = q; }
        });
        if (jefe && jefe.x > b.x && jefe.x - b.x < bd) t = jefe;
        if (t) b.vy = Math.max(-260, Math.min(260, ((t === jefe ? puntoDebil(jefe).cy : t.y + t.h / 2) - b.y) * 4));
      }
      if (b.life !== undefined) b.life -= dt;
      b.x += (b.vx > 0 ? b.vx : b.vx - V) * dt; b.y += (b.vy || 0) * dt;
    });
    bal = bal.filter(b => b.x > -20 && b.x < W + 20 && b.y > -20 && b.y < H + 20 && (b.life === undefined || b.life > 0));
    armas.forEach(a => { a.x -= V * dt; }); armas = armas.filter(a => a.x > -40);
    poderes.forEach(a => { a.x -= V * dt; }); poderes = poderes.filter(a => a.x > -40);
    plats.forEach(q => { q.x -= V * dt; }); plats = plats.filter(q => q.x > -q.w - 40);
    if (secreto) { secreto.x -= V * dt; if (secreto.x < -30) secreto = null; }
    if (reparacion) {
      reparacion.x -= V * dt;
      if (!reparacion.hecha && reparacion.x <= px + PW + 20 && reparacion.x >= px - 35 && py + PH >= SUELO - 70) {
        reparacion.hecha = true;
        reparacion.obstaculo.dead = 1;
        toast(reparacion.puente ? "🔧 ¡Puente reparado!" : "🔧 ¡Trampa desactivada!");
      }
    }
    if (cartel) { cartel.x -= V * dt; if (cartel.x < -80) cartel = null; }
    if (!forkHecho && !jefe && !bandera && dist >= meta * 0.25) {     // bifurcación: ruta alta con premios / ruta baja más segura
      forkHecho = true; cartel = { x: W + 20 };
      let x = W + 140;
      const diseno = disenoRuta(nivel, Math.floor(Math.random() * 3));
      const ruta = diseno.alturas.map((pasoAlta, indiceAlta) => {
        const w = diseno.anchos[indiceAlta] + Math.floor(Math.random() * 9) - 4, y = SUELO - alturaRuta(SUELO, pasoAlta);
        const plataforma = { x, y, w, alta: 1, pasoAlta, indiceAlta };
        plats.push(plataforma);
        [0.2, 0.5, 0.8].forEach(fraccion => mon.push({ x: x + w * fraccion, y: y - 22, pasoAlta }));
        monSp += 3;
        x += w + (diseno.huecos[indiceAlta] || 0) + Math.floor(Math.random() * 9) - 4;
        return plataforma;
      });
      forkHasta = dist + Math.max(1550, x + 70);
      const ultima = ruta[ruta.length - 1];
      poderes.push({ x: ultima.x + ultima.w / 2, y: ultima.y - 30, t: Math.random() * 4 | 0, pasoAlta: ultima.pasoAlta });
      ruta.slice(1, -1).forEach((p, i) => {
        obs.push({ t: "dron", x: p.x + 10, y: p.y - 35, w: 34, h: 20, hp: 1, vx: 0, cd: 0, ph: 1 + i, amp: 20, fr: 2, pasoAlta: p.pasoAlta });
      });
      toast("🔀 Ruta alta: más orbes y drones · Ruta baja: menos riesgo");
    }
    if (cfg.plat && !jefe && !bandera && (!encuentro || encuentro.resuelto) && dist >= proxPl && dist < meta - 200) {      // plataformas flotantes con orbes encima
      const w = 90 + Math.random() * 60, y = SUELO - 70 - Math.random() * 50;
      plats.push({ x: W + 40, y, w }); mon.push({ x: W + 40 + w / 2, y: y - 22 }); monSp++;
      proxPl = dist + vel * (2.2 + Math.random() * 1.8);
    }
    balE.forEach(b => {
      b.xAnterior = b.x; b.yAnterior = b.y;
      b.x += (b.vx - V) * dt;
      b.y += ((b.vy || 0) + (b.onda ? b.onda * Math.cos(tt * b.frecuencia + b.faseOnda) : 0)) * dt;
    }); balE = balE.filter(b => b.x > -20 && b.y < H + 20);
    obs.forEach(o => {
      o.xAnterior = o.x; o.yAnterior = o.y;
      if (o.guardiaEncuentro && o.t !== "torreta") {
        o.ritmo += dt;
        o.vx = Math.floor(o.ritmo) % 2 ? 100 : 30;
      }
      o.x -= (V + o.vx) * dt;
      if (o.t === "dron") {
        const amplitud = Math.max(16, Math.min(28, (o.amp || 40) * 0.55));
        if (o.faseVuelo === undefined) {
          o.faseVuelo = o.ph || 0;
          o.baseVuelo = o.y - amplitud * Math.sin(o.faseVuelo);
        }
        const faseAnterior = o.faseVuelo;
        o.faseVuelo += (o.fr || 3) * dt;
        o.x += 10 * (Math.sin(o.faseVuelo * 0.65) - Math.sin(faseAnterior * 0.65));
        const altura = Math.max(12, Math.min(SUELO - o.h - 8, o.baseVuelo + amplitud * Math.sin(o.faseVuelo)));
        if (o.pica && o.tPicado === undefined && o.x < px + 380) o.tPicado = 0;
        if (o.tPicado !== undefined) o.tPicado = Math.min(1.6, o.tPicado + dt);
        const t = o.tPicado || 0;
        const avance = t < 0.45 ? 0 : t < 1 ? (t - 0.45) / 0.55 : t < 1.6 ? (1.6 - t) / 0.6 : 0;
        const picado = avance * avance * (3 - 2 * avance);
        o.y = altura + Math.min(65, SUELO - o.h - 8 - altura) * picado;
      }
      if (o.hop) {                              // algunos bichos saltan en momentos al azar
        o.t2 -= dt;
        if (o.t2 <= 0 && o.y >= o.base) { o.vy2 = -380; o.t2 = 0.8 + Math.random() * 1.4; }
        o.vy2 += 1500 * dt; o.y += o.vy2 * dt;
        if (o.y >= o.base) { o.y = o.base; o.vy2 = 0; }
      }
      if (o.t === "torreta") { o.cd -= dt; if (o.cd <= 0 && o.x < W - 30 && o.x > 160) {
          if (o.guardiaEncuentro) {
            balE.push({ x: o.x, y: SUELO - (o.disparosGuardia++ % 2 ? 55 : 18), vx: -260 });
            o.cd = 1.8;
          } else {
            balE.push({ x: o.x, y: o.y + 10, vx: -(240 + Math.random() * 130) });
            if (Math.random() < 0.3) balE.push({ x: o.x + 40, y: o.y + 10, vx: -(240 + Math.random() * 130) });
            o.cd = 1 + Math.random() * 1.4;
          }
        } }
    });
    obs = obs.filter(o => o.x > -130);
    mon.forEach(m => {
      m.x -= V * dt;
      if (ef.i > 0 || (poderTiempo > 0 && poderJefe === 2) || (S.companero === 1 && S.secretos.length >= COMPANEROS[1].requiere)) {
        const dx = px + 13 - m.x, dy = py + 17 - m.y, d = Math.hypot(dx, dy);
        if (d < 220 && d > 1) { m.x += dx / d * 300 * dt; m.y += dy / d * 300 * dt; }
      }
    }); mon = mon.filter(m => m.x > -20);
    if (jefe) {
      if (jefe.tDesprender > 0) jefe.tDesprender = Math.max(0, jefe.tDesprender - dt);
      moverJefe(dt);
    }
    if (poderTiempo > 0 && poderJefe === 7) balE = balE.filter(b => Math.hypot(b.x - px, b.y - (py + PH / 2)) > 60);
    if (poderTiempo > 0 && poderJefe === 8) obs.forEach(o => {
      if (!o.dead && ["bicho", "dron", "torreta"].includes(o.t) && Math.hypot(o.x - px, o.y - py) < 55) matar(o);
    });
    if (bandera) bandera.x -= V * dt;
    if (derrotaJefe) {
      derrotaJefe.x -= V * dt; derrotaJefe.restante -= dt;
      if (derrotaJefe.restante <= 0) derrotaJefe = null;
    }
    part.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.v -= dt; }); part = part.filter(p => p.v > 0);

    for (const b of bal) {                      // disparos contra enemigos
      const bw = b.w || 10, bh = b.h || 4;
      for (const o of obs) {
        if (o.hp > 50 || o.dead || b.dead || (b.hit && b.hit.has(o))) continue;
        if (rc(b.x - bw / 2, b.y - bh / 2, bw, bh, o.x, o.y, o.w, o.h)) {
          chispas(b.x, b.y, "#ffffff");
          if (b.per) b.hit.add(o); else b.dead = 1;          // el perforante sigue de largo
          if (b.coh) explotar(b.x, b.y); else danar(o, b.dm);
        }
      }
      if (jefe && jefe.hp > 0 && !b.dead && !(b.hit && b.hit.has(jefe))) {
        const punto = puntoDebil(jefe);
        if (rc(b.x - bw / 2, b.y - bh / 2, bw, bh, punto.x, punto.y, punto.w, punto.h)) {
          chispas(b.x, b.y, "#ff5252");
          if (b.per) b.hit.add(jefe); else b.dead = 1;
          if (b.coh) explotar(b.x, b.y, true); else danarJefe(b.dm);
        } else if (rc(b.x - bw / 2, b.y - bh / 2, bw, bh, jefe.x, jefe.y, jefe.w, jefe.h) &&
                   (b.y + bh / 2 < punto.y || b.y - bh / 2 > punto.y + punto.h)) {
          if (!b.per) b.dead = 1;
          chispas(b.x, b.y, "#91a4b8");
        }
      }
      if (b.especial && !b.dead && encuentro && encuentro.activo && !encuentro.resuelto) {
        encuentro.puntos.forEach((p, i) => {
          if (p.hp <= 0 || b.dead || (b.hit && b.hit.has(p))) return;
          const q = posicionPunto(p, i);
          if (!rc(b.x - bw / 2, b.y - bh / 2, bw, bh, q.x, q.y, q.w, q.h)) return;
          if (!puntoAbierto(i)) { if (!b.per) b.dead = 1; return; }
          chispas(b.x, b.y, encuentro.color);
          if (b.per) b.hit.add(p); else b.dead = 1;
          if (b.coh) explotar(b.x, b.y); else danarPunto(p, b.dm);
        });
      }
    }
    if (modo !== "jugando") return;
    bal = bal.filter(b => !b.dead); obs = obs.filter(o => !o.dead);

    if (cayendo) {
      let pisado = null, primerContacto = Infinity;
      for (const o of obs) {
        if (!["bicho", "dron", "torreta"].includes(o.t)) continue;
        const x0 = o.xAnterior ?? o.x, y0 = o.yAnterior ?? o.y;
        const avance = py + PH - antes - (o.y - y0);
        if (antes > y0 || avance <= 0 || antes + avance < y0) continue;
        const contacto = (y0 - antes) / avance, xContacto = x0 + (o.x - x0) * contacto;
        const jugadorContacto = xAnterior + (px - xAnterior) * contacto;
        if (contacto < primerContacto && jugadorContacto + PW - 4 > xContacto + 3 && jugadorContacto + 4 < xContacto + o.w - 3) {
          pisado = o; primerContacto = contacto;
        }
      }
      if (pisado) {
        matar(pisado); obs = obs.filter(o => !o.dead);
        py = pisado.y - PH; vy = -420; enS = false; saltos = 1; margenSalto = 0;
      }
    }

    const P = agacha && enS ? [px + 4, py + PH - 16, PW - 8, 14] : [px + 4, py + 4, PW - 8, PH - 6];   // agachada = más pequeña  // daños al jugador
    for (const o of obs) if (o.t !== "hueco" && rc(...P, o.x + 3, o.y + 3, o.w - 6, o.h - 3)) golpe();
    for (const o of obs) if (o.lava && enS && py + PH >= SUELO - 1 && px + PW - 6 > o.x && px + 6 < o.x + o.w) golpe();   // la lava quema
    const PAnterior = [P[0] + xAnterior - px, P[1] + pyAnterior - py];
    for (const b of balE) {
      const recienCreado = b.xAnterior === undefined;
      if (recienCreado) { b.xAnterior = b.x; b.yAnterior = b.y; }
      if (impactoProyectil(P, recienCreado ? P : PAnterior, b)) { b.x = -99; golpe(); }
    }
    if (jefe && rc(...P, jefe.x, jefe.y, jefe.w, jefe.h)) golpe();
    if (modo !== "jugando") return;
    mon = mon.filter(m => {
      if (rc(...P, m.x - 8, m.y - 8, 16, 16)) { monTom++; orbesRecogidos++; S.coins++; S.orbes++; if (S.coins === 40) logro("monedas"); son("moneda"); chispas(m.x, m.y, "#ffd54f"); return false; }
      return true;
    });
    if (secreto && rc(...P, secreto.x - 12, secreto.y - 12, 24, 24)) {
      S.secretos.push(nivel); secreto = null;
      toast(guardar() ? "📜 Pieza de historia encontrada. Consúltala en Secretos." : "Pieza encontrada, pero no se pudo guardar el progreso");
    }
    poderes = poderes.filter(a => {             // recoger un objeto mágico
      if (!rc(...P, a.x - 14, a.y - 14, 28, 28)) return true;
      son("moneda"); chispas(a.x, a.y, "#ffffff");
      if (a.t === 0) ef.e = true; else if (a.t === 1) ef.i = 8; else if (a.t === 2) ef.l = 7; else ef.s = 6;
      toast(PODER[a.t].ic + " " + PODER[a.t].n); return false;
    });
    armas = armas.filter(a => {                 // recoger un arma del suelo
      if (rc(...P, a.x - 14, a.y - 14, 28, 28)) {
        arma = ARMAS[nivel - 1]; armaGuardada = null; mun = Math.round(arma.mun * (1 + 0.25 * S.mej[1])); actualizarBotonArma(); son("moneda"); chispas(a.x, a.y, "#fff176");
        toast(arma.ic + " " + arma.n + ": " + mun + " disparos");
        if (!S.armas.includes(nivel)) {
          S.armas.push(nivel);
          if (S.armas.length === 10 && !S.log.includes("arsenal")) logro("arsenal");
          else if (!guardar()) toast("Arma recogida, pero no se pudo guardar el progreso");
        }
        return false;
      }
      return true;
    });
    if (bandera && bandera.x <= px + PW && modo === "jugando") fin(true);   // llegar a la bandera = ganar
  }

  // ---------- 6. DIBUJO ----------
  function rectRedondeado(x, y, w, h, radio) {
    const r = Math.min(radio, w / 2, h / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
  }

  function sombraObjeto(x, y, ancho) {
    let superficie = SUELO, izquierda = -Infinity, derecha = Infinity;
    for (const o of obs) {
      if (o.t !== "hueco") continue;
      if (x >= o.x && x <= o.x + o.w) superficie = null;
      else if (o.x > x) derecha = Math.min(derecha, o.x);
      else izquierda = Math.max(izquierda, o.x + o.w);
    }
    for (const q of plats) {
      if (x >= q.x && x <= q.x + q.w && q.y >= y && (superficie === null || q.y < superficie)) {
        superficie = q.y; izquierda = q.x; derecha = q.x + q.w;
      }
    }
    if (superficie === null || superficie < y || superficie - y > 120) return;
    const cercania = 1 - (superficie - y) / 120;
    const radio = ancho * (0.55 + cercania * 0.45);
    const inicio = Math.max(x - radio, izquierda), fin = Math.min(x + radio, derecha);
    if (fin <= inicio) return;
    ctx.save(); ctx.fillStyle = `rgba(4,12,24,${0.1 + cercania * 0.22})`;
    ctx.beginPath(); ctx.ellipse((inicio + fin) / 2, superficie + 1, (fin - inicio) / 2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function colinas(f, base, amp, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, base + Math.sin((x + dist * f) / 70) * amp * 0.5 + Math.sin((x + dist * f) / 31) * amp * 0.25);
    ctx.lineTo(W, H); ctx.fill();
  }
  function tramo(a, b) {
    const piso = ctx.createLinearGradient(0, SUELO, 0, H);
    piso.addColorStop(0, "#1a2e45"); piso.addColorStop(0.35, "#101827"); piso.addColorStop(1, "#080c18");
    ctx.fillStyle = piso; ctx.fillRect(a, SUELO, b - a, H - SUELO);
    ctx.fillStyle = "#26384d"; ctx.fillRect(a, SUELO + 4, b - a, 9);
    const reflejo = ctx.createLinearGradient(0, SUELO, 0, SUELO + 18);
    reflejo.addColorStop(0, "rgba(133,250,255,.22)"); reflejo.addColorStop(1, "rgba(133,250,255,0)");
    ctx.fillStyle = reflejo; ctx.fillRect(a, SUELO, b - a, 18);
    ctx.fillStyle = "#42e8ef"; ctx.fillRect(a, SUELO, b - a, 3);
    ctx.fillStyle = "rgba(133,250,255,.28)"; ctx.fillRect(a, SUELO + 3, b - a, 3);
    ctx.fillStyle = "rgba(255,73,186,.32)"; ctx.fillRect(a, SUELO + 14, b - a, 2);
    for (let x = Math.max(a, ((-dist * 0.65 % 48) + 48) % 48); x < Math.min(b, W); x += 48) {
      ctx.fillStyle = "#33445b"; ctx.fillRect(x, SUELO + 25, 23, 2);
      ctx.fillStyle = "rgba(63,230,255,.25)"; ctx.fillRect(x + 5, SUELO + 37, 10, 2);
      ctx.fillStyle = "rgba(255,100,205,.14)"; ctx.fillRect(x + 28, SUELO + 49, 14, 2);
    }
  }

  const hr = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };   // azar fijo
  function cielo() {
    for (let i = 0; i < 46; i++) {              // estrellas que titilan
      ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(tt * 1.5 + i)); ctx.fillStyle = "#fff";
      const x = hr(i) * W, y = hr(i + 99) * (SUELO - 90);
      ctx.fillRect(x, y, 2, 2);
      if (hr(i + 180) > 0.85) { ctx.fillRect(x - 2, y + 0.5, 6, 1); ctx.fillRect(x + 0.5, y - 2, 1, 6); }
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {               // nubes lejanas que se deslizan
      const cx = ((hr(i + 300) * 900 - dist * (0.05 + i * 0.01)) % 900 + 900) % 900 - 130, cy = 40 + hr(i + 7) * (SUELO - 170);
      ctx.fillStyle = "rgba(191,205,245,.08)";
      [[0, 0, 46, 14], [30, -8, 34, 14], [-30, 4, 30, 10]].forEach(([a, b, rx, ry]) => { ctx.beginPath(); ctx.ellipse(cx + a, cy + b, rx, ry, 0, 0, 7); ctx.fill(); });
      ctx.fillStyle = "rgba(255,223,248,.07)"; ctx.beginPath(); ctx.ellipse(cx + 5, cy - 4, 52, 6, 0, 0, 7); ctx.fill();
    }
    const zx = W + 200 - ((tt * 16 + dist * 0.03) % 1100);   // dirigible lejano
    ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.beginPath(); ctx.ellipse(zx, 70, 38, 12, 0, 0, 7); ctx.fill(); ctx.fillRect(zx - 8, 80, 16, 6);
    for (let i = 0; i < 4; i++) {               // pájaros que aletean
      const bx = ((hr(i + 50) * 700 - tt * (25 + i * 9) - dist * 0.04) % 700 + 700) % 700 - 30, by = 50 + hr(i + 60) * (SUELO - 190), a = Math.sin(tt * 9 + i) * 4;
      ctx.strokeStyle = "rgba(0,0,0,.45)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx - 7, by - a); ctx.lineTo(bx, by + 2); ctx.lineTo(bx + 7, by - a); ctx.stroke();
    }
    const base = SUELO - 70, col = `hsl(${cfg.h},25%,13%)`;   // ciudad lejana con ventanas encendidas
    ctx.fillStyle = col;
    for (let i = -1; i < 14; i++) {
      const bw = 38 + hr(i + 11) * 30, bh = 40 + hr(i + 22) * 70, bx = ((i * 62 - dist * 0.12) % 868 + 868) % 868 - 80;
      ctx.fillRect(bx, base - bh, bw, bh + 50);
      for (let k = 0; k < 5; k++) if (hr(i * 7 + k + 3) > 0.7) { ctx.fillStyle = "rgba(255,213,79,.75)"; ctx.fillRect(bx + 6 + (k % 3) * 11, base - bh + 8 + ((k / 3) | 0) * 14, 5, 7); ctx.fillStyle = col; }
    }
  }

  function ciudadAerea() {
    const horizonte = H * 0.62;
    for (let i = 0; i < 9; i++) {
      const x = ((i * 90 - dist * 0.08) % 810 + 810) % 810 - 90;
      const altura = 65 + hr(i + nivel * 17) * 100;
      ctx.fillStyle = "rgba(25,36,64,.55)"; ctx.fillRect(x, horizonte - altura, 65, altura);
      ctx.fillStyle = "rgba(85,221,238,.3)";
      for (let fila = 0; fila < 4; fila++) for (let columna = 0; columna < 3; columna++) {
        ctx.fillRect(x + 10 + columna * 16, horizonte - altura + 15 + fila * 17, 5, 6);
      }
    }
    ctx.strokeStyle = "rgba(91,231,247,.22)"; ctx.lineWidth = 2;
    for (let i = 0; i < 2; i++) {
      const y = H * (0.25 + i * 0.17);
      ctx.beginPath(); ctx.moveTo(0, y + 24); ctx.lineTo(W, y - 15); ctx.stroke();
      const x = ((i * 340 + 780 - tt * (22 + i * 12) - dist * 0.025) % 850) - 100;
      ctx.fillStyle = "#182940"; ctx.fillRect(x, y - 12, 86, 20);
      ctx.strokeStyle = i ? "#ff65cd" : "#62eef4"; ctx.strokeRect(x, y - 12, 86, 20);
      ctx.fillStyle = i ? "#ff94da" : "#a8faff";
      for (let k = 0; k < 5; k++) ctx.fillRect(x + 7 + k * 15, y - 6, 9, 6);
      ctx.strokeStyle = "rgba(91,231,247,.22)";
    }
    const y = H * 0.32;
    ctx.fillStyle = "rgba(11,28,47,.85)"; ctx.fillRect(220, y, 200, 46);
    ctx.strokeStyle = "rgba(103,238,245,.6)"; ctx.lineWidth = 1; ctx.strokeRect(220, y, 200, 46);
    ctx.fillStyle = "#91edf1"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "bold 12px monospace"; ctx.fillText("LUMEN // RED DE LUZ", 320, y + 15);
    ctx.fillStyle = "#ff96da"; ctx.font = "10px monospace"; ctx.fillText("SEÑAL EN RECUPERACIÓN", 320, y + 32);
  }

  function ciudadNeon() {
    const luces = ["#54f4ff", "#ff52c8", "#ffcf63"];
    const base = SUELO - 12;
    for (let i = -1; i < 13; i++) {
      const x = ((i * 74 - dist * 0.28) % 962 + 962) % 962 - 100;
      const w = 48 + hr(i + nivel * 41) * 18, h = (70 + hr(i + nivel * 23) * 90) * Math.min(2.2, H / 320);
      const color = luces[(i + 15 + nivel) % luces.length];
      ctx.fillStyle = "#111426"; ctx.fillRect(x, base - h, w, h);
      ctx.fillStyle = "#1e2940"; ctx.fillRect(x + 3, base - h + 4, w - 6, h - 4);
      ctx.fillStyle = "rgba(90,196,225,.08)"; ctx.fillRect(x + 5, base - h + 6, w * 0.3, h - 8);
      ctx.fillStyle = "#101827"; ctx.fillRect(x + w - 10, base - h + 5, 6, h - 5);
      if (hr(i + nivel * 31) > 0.45) {
        ctx.fillStyle = "#34445c"; ctx.fillRect(x + w / 2, base - h - 13, 2, 13);
        ctx.fillStyle = Math.sin(tt * 2 + i) > 0 ? color : "#4d5366"; ctx.fillRect(x + w / 2 - 1, base - h - 16, 4, 3);
      }
      ctx.fillStyle = color; ctx.globalAlpha = 0.12;
      ctx.fillRect(x - 2, base - h - 3, w + 4, 8);
      ctx.fillRect(x + w - 8, base - h + 4, 8, h - 6);
      ctx.globalAlpha = 0.7;
      ctx.fillRect(x + 2, base - h, w - 4, 2);
      ctx.fillRect(x + w - 5, base - h + 6, 2, h - 8);
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 3; col++) {
          if (hr(i * 19 + row * 3 + col + nivel) > 0.42) ctx.fillRect(x + 8 + col * 11, base - h + 12 + row * 15, 5, 6);
        }
      }
      if (x < px + 100 && x + w > px - 50) {
        ctx.fillStyle = "#b5faff"; ctx.fillRect(x + 8, base - 12, 4 + 22 * Math.abs(Math.sin(tt * 4)), 3);
      }
      ctx.globalAlpha = 1;
      if ((i + nivel) % 3 === 0) {
        const anuncio = Math.floor((i + 15 + nivel) / 3) % 3, brillo = luces[anuncio];
        const cerca = x < px + 90 && x + w > px - 50;
        ctx.fillStyle = "#0b1021"; ctx.fillRect(x + 5, base - h + 40, w - 10, 18);
        if (cerca || Math.sin(tt * 3 + i * 7) > -0.75) {
          if (cerca) { ctx.fillStyle = "rgba(102,238,245,.18)"; ctx.fillRect(x, base - h + 35, w, 28); }
          ctx.strokeStyle = brillo; ctx.lineWidth = 1; ctx.strokeRect(x + 5, base - h + 40, w - 10, 18);
          ctx.fillStyle = brillo; ctx.font = "bold 8px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(["LUMEN", "N·07", "SOLAR"][anuncio], x + w / 2, base - h + 49);
        }
      }
    }
    ctx.strokeStyle = "rgba(89,242,255,.25)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(0, SUELO - 40); ctx.lineTo(W, SUELO - 70); ctx.stroke();
    const tren = W + 160 - (tt * 75 % (W + 320));
    const trenCerca = tren < px + 120 && tren + 90 > px - 60;
    ctx.fillStyle = "#263c58"; ctx.fillRect(tren, SUELO - 89, 90, 12);
    ctx.fillStyle = trenCerca ? "#e6ffff" : "#63eaf4"; for (let i = 0; i < 6; i++) ctx.fillRect(tren + 5 + i * 14, SUELO - 86, 8, 4);
    if (trenCerca) { ctx.fillStyle = "rgba(117,244,255,.3)"; ctx.fillRect(tren - 6, SUELO - 92, 102, 3); }
    ctx.fillStyle = "rgba(6,23,39,.8)"; ctx.fillRect(210, SUELO - 66, 220, 16);
    ctx.fillStyle = "#73e7ed"; ctx.font = "bold 8px monospace"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(HISTORIA_AMBIENTE[nivel - 1], 320, SUELO - 58);
  }

  function paisajeRegion() {
    const colores = ["#65efff", "#ff8bcc", "#80eaff", "#7bf6ff", "#ffcc70",
      "#cba0ff", "#7cffe1", "#ff9b67", "#ff6d86", "#ffe185"];
    ctx.save(); ctx.globalAlpha = 0.32; ctx.strokeStyle = colores[nivel - 1]; ctx.fillStyle = colores[nivel - 1]; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const x = ((i * 320 + 150 - dist * 0.18) % 960 + 960) % 960 - 120, y = SUELO - 74;
      ctx.beginPath();
      if (nivel === 1) {
        ctx.moveTo(x, y); ctx.lineTo(x, y - 42); ctx.lineTo(x + 15, y - 42); ctx.lineTo(x + 15, y - 35);
        ctx.stroke(); ctx.fillRect(x + 10, y - 35, 10, 4);
      } else if (nivel === 2) {
        ctx.moveTo(x - 25, y); ctx.lineTo(x - 25, y - 28); ctx.lineTo(x + 25, y - 28); ctx.lineTo(x + 25, y);
        ctx.moveTo(x - 32, y - 28); ctx.lineTo(x - 22, y - 40); ctx.lineTo(x + 22, y - 40); ctx.lineTo(x + 32, y - 28); ctx.closePath(); ctx.stroke();
        for (let k = -2; k <= 2; k++) ctx.fillRect(x + k * 10 - 2, y - 39, 4, 10);
      } else if (nivel === 3) {
        ctx.moveTo(x - 50, y); ctx.lineTo(x + 50, y); ctx.moveTo(x - 35, y); ctx.lineTo(x - 35, y - 48);
        ctx.moveTo(x + 35, y); ctx.lineTo(x + 35, y - 48); ctx.moveTo(x - 50, y - 14); ctx.lineTo(x - 35, y - 48); ctx.lineTo(x, y - 14); ctx.lineTo(x + 35, y - 48); ctx.lineTo(x + 50, y - 14); ctx.stroke();
      } else if (nivel === 4) {
        ctx.moveTo(x - 32, y - 22); ctx.lineTo(x + 32, y - 22); ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 6); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y - 22, 12, 0, Math.PI * 2); ctx.stroke();
      } else if (nivel === 5) {
        ctx.strokeRect(x - 30, y - 38, 25, 38); ctx.strokeRect(x, y - 24, 28, 24);
        ctx.moveTo(x - 27, y - 35); ctx.lineTo(x - 8, y - 3); ctx.moveTo(x + 3, y - 21); ctx.lineTo(x + 25, y - 3); ctx.stroke();
      } else if (nivel === 6) {
        ctx.beginPath(); ctx.arc(x, y - 30, 18, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(x, y - 30, 30, 7, -0.3, 0, Math.PI * 2); ctx.stroke();
      } else if (nivel === 7) {
        ctx.moveTo(x - 18, y); ctx.lineTo(x - 10, y - 48); ctx.lineTo(x + 10, y - 48); ctx.lineTo(x + 18, y);
        ctx.moveTo(x - 15, y - 15); ctx.lineTo(x + 15, y - 15); ctx.moveTo(x, y - 48); ctx.lineTo(x, y - 62); ctx.stroke();
        ctx.fillRect(x - 3, y - 64, 6, 4);
      } else if (nivel === 8) {
        ctx.moveTo(x - 30, y); ctx.lineTo(x - 30, y - 34); ctx.lineTo(x + 15, y - 34); ctx.lineTo(x + 15, y - 48);
        ctx.moveTo(x - 22, y); ctx.lineTo(x - 22, y - 26); ctx.lineTo(x + 23, y - 26); ctx.lineTo(x + 23, y - 48); ctx.stroke();
        if (Math.abs(x - px) < 110) { ctx.fillRect(x - 18 + (tt * 24 % 30), y - 32, 6, 4); }
      } else if (nivel === 9) {
        ctx.moveTo(x, y - 48); ctx.lineTo(x + 26, y - 4); ctx.lineTo(x - 26, y - 4); ctx.closePath(); ctx.stroke();
        ctx.fillRect(x - 2, y - 33, 4, 16); ctx.fillRect(x - 2, y - 12, 4, 4);
      } else {
        ctx.moveTo(x - 25, y); ctx.lineTo(x - 25, y - 42); ctx.lineTo(x + 25, y - 42); ctx.lineTo(x + 25, y);
        ctx.moveTo(x - 32, y - 12); ctx.lineTo(x + 32, y - 12); ctx.stroke();
        ctx.beginPath(); ctx.arc(x, y - 26, 10, 0, Math.PI * 2); ctx.stroke(); ctx.fillRect(x - 3, y - 29, 6, 6);
      }
    }
    ctx.restore();
  }

  const ASPECTOS_JEFE = [
    { puntos: [[7,98],[13,72],[22,68],[22,29],[33,29],[38,14],[44,14],[50,3],[56,14],[62,14],[67,29],[78,29],[78,68],[87,72],[93,98],[73,94],[68,76],[59,85],[41,85],[32,76],[27,94]], ojo: [50,45], luz: "#ffc46b" },
    { puntos: [[3,68],[12,54],[5,30],[21,39],[28,14],[39,30],[55,22],[74,28],[87,40],[98,48],[88,57],[98,72],[82,68],[84,89],[69,75],[54,79],[42,94],[38,75],[25,79],[19,97],[13,76],[3,86]], ojo: [28,54], luz: "#ff456b" },
    { puntos: [[4,97],[4,77],[14,70],[14,26],[25,26],[25,12],[38,12],[38,21],[62,21],[62,12],[75,12],[75,26],[86,26],[86,70],[96,77],[96,97],[72,97],[72,81],[28,81],[28,97]], ojo: [50,44], luz: "#ffb467" },
    { puntos: [[2,42],[19,31],[30,31],[37,13],[47,20],[53,20],[63,13],[70,31],[81,31],[98,42],[87,54],[77,56],[70,78],[58,71],[50,93],[42,71],[30,78],[23,56],[13,54]], ojo: [50,48], luz: "#ff567c" },
    { puntos: [[2,85],[2,72],[15,72],[15,19],[24,19],[24,66],[32,66],[32,9],[39,9],[39,30],[66,30],[77,41],[92,44],[97,72],[91,89],[79,89],[75,98],[59,98],[55,89],[39,89],[35,98],[18,98],[14,89]], ojo: [52,49], luz: "#ffd15f" },
    { puntos: [[2,53],[12,36],[7,20],[26,24],[38,5],[51,15],[67,6],[76,24],[94,24],[89,42],[98,56],[83,67],[85,87],[65,82],[52,98],[40,85],[21,91],[19,74],[5,69]], ojo: [46,49], luz: "#e682ff" },
    { puntos: [[10,98],[19,78],[24,78],[24,48],[8,48],[8,39],[24,39],[24,17],[35,17],[35,5],[65,5],[65,17],[76,17],[76,78],[81,78],[90,98],[65,94],[61,83],[39,83],[35,94]], ojo: [50,35], luz: "#ff4a75" },
    { puntos: [[3,96],[3,14],[19,14],[19,4],[31,4],[31,14],[69,14],[69,4],[81,4],[81,14],[97,14],[97,96],[82,96],[82,82],[18,82],[18,96],[3,96],[18,68],[82,68],[82,54],[18,54],[18,68]], ojo: [50,37], luz: "#ff9b48" },
    { puntos: [[2,50],[11,35],[23,23],[39,17],[50,3],[61,17],[77,23],[89,35],[98,50],[89,65],[77,77],[61,83],[50,97],[39,83],[23,77],[11,65]], ojo: [50,50], luz: "#ff3b64" },
    { puntos: [[3,97],[8,69],[16,63],[12,28],[25,36],[22,3],[38,23],[50,10],[62,23],[78,3],[75,36],[88,28],[84,63],[92,69],[97,97],[77,91],[68,77],[58,92],[50,82],[42,92],[32,77],[23,91]], ojo: [50,47], luz: "#ff456e" }
  ];

  function dibujarJefe(j) {
    const arte = ASPECTOS_JEFE[nivel - 1], aviso = j.cd < 0.7 && j.estado !== "carga";
    ctx.save(); ctx.translate(j.x, j.y); ctx.scale(j.w / 100, j.h / 100);
    if (j.entrada > 0) {
      const opacidad = ctx.globalAlpha;
      ctx.strokeStyle = arte.luz; ctx.globalAlpha = opacidad * Math.min(0.65, j.entrada / 2);
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(50, 50, 60 + (2.4 - j.entrada) * 8, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = opacidad;
    }
    const aura = ctx.createRadialGradient(50, 50, 15, 50, 50, 72);
    aura.addColorStop(0, j.fase === 2 ? "rgba(255,35,90,.32)" : "rgba(255,70,120,.18)");
    aura.addColorStop(1, "rgba(255,30,90,0)");
    ctx.fillStyle = aura; ctx.fillRect(-22, -22, 144, 144);
    const metal = ctx.createLinearGradient(0, 0, 100, 100);
    metal.addColorStop(0, j.col); metal.addColorStop(0.3, "#56697b"); metal.addColorStop(0.55, "#283143"); metal.addColorStop(1, "#080d19");
    ctx.fillStyle = metal; ctx.strokeStyle = aviso ? "#ffd066" : j.fase === 2 ? "#ff5a78" : "#91a4b8"; ctx.lineWidth = aviso ? 5 : 3;
    ctx.beginPath(); arte.puntos.forEach(([x, y], i) => { if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = "rgba(231,249,255,.26)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(27, 31); ctx.quadraticCurveTo(50, 20, 73, 31); ctx.stroke();
    ctx.strokeStyle = "rgba(224,248,255,.3)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(25, 84); ctx.lineTo(32, 90); ctx.lineTo(68, 90); ctx.lineTo(75, 84); ctx.stroke();
    ctx.fillStyle = j.fase === 2 ? "#ff7b99" : arte.luz;
    [30, 70].forEach(x => { ctx.fillRect(x - 3, 79, 6, 3); });
    if (aviso) {
      ctx.fillStyle = Math.sin(tt * 20) > 0 ? "#fff3ad" : "#ff965a";
      ctx.fillRect(22, 38, 6, 8); ctx.fillRect(72, 38, 6, 8);
    }

    ctx.strokeStyle = "rgba(190,219,230,.65)"; ctx.lineWidth = 2; ctx.beginPath();
    if (nivel === 1) { ctx.moveTo(28,30); ctx.lineTo(72,30); ctx.moveTo(35,60); ctx.lineTo(65,60); ctx.moveTo(39,66); ctx.lineTo(61,66); }
    else if (nivel === 2) { ctx.moveTo(47,32); ctx.lineTo(45,70); ctx.moveTo(60,29); ctx.lineTo(60,70); ctx.moveTo(73,34); ctx.lineTo(75,65); ctx.moveTo(8,51); ctx.lineTo(20,59); ctx.lineTo(8,72); }
    else if (nivel === 3) { ctx.moveTo(23,28); ctx.lineTo(77,75); ctx.moveTo(77,28); ctx.lineTo(23,75); ctx.moveTo(22,78); ctx.lineTo(78,78); }
    else if (nivel === 4) { ctx.moveTo(10,44); ctx.lineTo(34,39); ctx.moveTo(90,44); ctx.lineTo(66,39); ctx.moveTo(38,67); ctx.lineTo(50,83); ctx.lineTo(62,67); }
    else if (nivel === 5) { ctx.moveTo(17,22); ctx.lineTo(17,77); ctx.moveTo(27,22); ctx.lineTo(27,77); ctx.moveTo(41,63); ctx.lineTo(76,63); ctx.moveTo(47,70); ctx.lineTo(68,70); }
    else if (nivel === 6) { ctx.moveTo(25,27); ctx.lineTo(38,36); ctx.lineTo(33,50); ctx.lineTo(42,59); ctx.lineTo(31,77); ctx.moveTo(72,20); ctx.lineTo(64,39); ctx.lineTo(75,51); ctx.lineTo(68,73); }
    else if (nivel === 7) { ctx.moveTo(30,20); ctx.lineTo(70,20); ctx.moveTo(30,58); ctx.lineTo(70,58); ctx.moveTo(33,65); ctx.lineTo(67,65); ctx.moveTo(20,45); ctx.lineTo(36,45); }
    else if (nivel === 8) { ctx.moveTo(13,20); ctx.lineTo(13,60); ctx.moveTo(87,20); ctx.lineTo(87,60); ctx.moveTo(26,73); ctx.lineTo(33,79); ctx.lineTo(40,73); ctx.lineTo(47,79); ctx.lineTo(54,73); ctx.lineTo(61,79); ctx.lineTo(68,73); ctx.lineTo(75,79); }
    else if (nivel === 9) { ctx.moveTo(12,50); ctx.lineTo(28,34); ctx.lineTo(50,29); ctx.lineTo(72,34); ctx.lineTo(88,50); ctx.lineTo(72,66); ctx.lineTo(50,71); ctx.lineTo(28,66); ctx.closePath(); }
    else { ctx.moveTo(20,35); ctx.lineTo(36,40); ctx.moveTo(80,35); ctx.lineTo(64,40); ctx.moveTo(30,66); ctx.lineTo(38,74); ctx.lineTo(46,66); ctx.lineTo(54,74); ctx.lineTo(62,66); ctx.lineTo(70,74); }
    ctx.stroke();

    if (j.fase === 2) {
      ctx.strokeStyle = "#0a1020"; ctx.lineWidth = 3; ctx.beginPath();
      ctx.moveTo(28, 17); ctx.lineTo(37, 31); ctx.lineTo(32, 39); ctx.lineTo(42, 48);
      ctx.moveTo(75, 58); ctx.lineTo(64, 69); ctx.lineTo(69, 76); ctx.lineTo(58, 88); ctx.stroke();
      if (j.tDesprender > 0) {
        const avance = 1 - j.tDesprender;
        ctx.fillStyle = "#ffb178"; ctx.beginPath();
        ctx.moveTo(20 - avance * 22, 12 - avance * 8); ctx.lineTo(28 - avance * 22, 8 - avance * 8); ctx.lineTo(26 - avance * 22, 18 - avance * 8); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(78 + avance * 20, 72 + avance * 18); ctx.lineTo(86 + avance * 20, 78 + avance * 18); ctx.lineTo(77 + avance * 20, 82 + avance * 18); ctx.closePath(); ctx.fill();
      }
    }

    const [ex, ey] = arte.ojo, radio = nivel === 9 ? 16 : 10;
    ctx.fillStyle = "#090b16"; ctx.beginPath(); ctx.ellipse(ex, ey, radio + 5, radio + 2, 0, 0, 7); ctx.fill();
    const brilloOjo = ctx.createRadialGradient(ex - 3, ey - 4, 1, ex, ey, radio);
    brilloOjo.addColorStop(0, "#fff8d8"); brilloOjo.addColorStop(0.35, aviso ? "#ffe083" : arte.luz); brilloOjo.addColorStop(1, arte.luz);
    ctx.fillStyle = brilloOjo; ctx.shadowColor = arte.luz; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(ex, ey, radio, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.fillStyle = "#160817"; ctx.fillRect(ex - 3 + Math.sin(tt * 1.2) * 2, ey - radio + 3, 5, radio * 2 - 6);
    ctx.fillStyle = "#fff4df"; ctx.fillRect(ex - 5, ey - 5, 3, 3);
    if (nivel === 10) {
      ctx.fillStyle = "#ff496f"; ctx.shadowColor = "#ff496f"; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(27, 38, 4, 0, 7); ctx.moveTo(77, 38); ctx.arc(73, 38, 4, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  function dib() {
    ctx.save(); if (sac > 0) ctx.translate((Math.random() - 0.5) * 12 * sac, (Math.random() - 0.5) * 12 * sac);   // sacudida
    ctx.save();
    if (vertical) { ctx.translate(-22, -SUELO * 0.1); ctx.scale(1.1, 1.1); }
    const h = cfg.h, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `hsl(${h},48%,9%)`); g.addColorStop(0.55, `hsl(${h},48%,21%)`); g.addColorStop(1, `hsl(${(h + 30) % 360},65%,34%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const lunaX = vertical ? 450 : 520, lunaY = vertical ? SUELO / 11 + 65 : 58;
    const halo = ctx.createRadialGradient(lunaX, lunaY, 5, lunaX, lunaY, 75);
    halo.addColorStop(0, "rgba(255,196,244,.6)"); halo.addColorStop(1, "rgba(255,80,200,0)");
    ctx.fillStyle = halo; ctx.fillRect(lunaX - 75, vertical ? lunaY - 75 : 0, 150, vertical ? 150 : 140);
    const luna = ctx.createRadialGradient(lunaX - 8, lunaY - 9, 2, lunaX, lunaY, 26);
    luna.addColorStop(0, "#fff4ec"); luna.addColorStop(0.55, "#ffd2ea"); luna.addColorStop(1, "#cf8bc9");
    ctx.fillStyle = luna; ctx.beginPath(); ctx.arc(lunaX, lunaY, 23, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,245,254,.48)"; ctx.fillRect(lunaX - 10, lunaY - 15, 8, 2); ctx.fillRect(lunaX - 15, lunaY - 11, 5, 2);
    ctx.fillStyle = "rgba(117,37,105,.18)"; ctx.fillRect(lunaX + 5, lunaY - 9, 6, 3); ctx.fillRect(lunaX - 12, lunaY - 1, 5, 3);
    ctx.fillStyle = "rgba(62,19,68,.4)"; for (let i = 0; i < 3; i++) ctx.fillRect(lunaX - 22, lunaY + 4 + i * 6, 44, 2);
    cielo(); if (vertical && H > 650) ciudadAerea();
    colinas(0.2, SUELO - 75, 44, `hsl(${h},35%,15%)`); colinas(0.45, SUELO - 40, 30, `hsl(${h},30%,10%)`);
    const horizonte = ctx.createRadialGradient(W / 2, SUELO - 35, 10, W / 2, SUELO - 35, W * 0.55);
    horizonte.addColorStop(0, "rgba(71,220,245,.14)"); horizonte.addColorStop(0.5, "rgba(203,70,200,.07)"); horizonte.addColorStop(1, "rgba(7,12,30,0)");
    ctx.fillStyle = horizonte; ctx.fillRect(0, 0, W, SUELO);
    ctx.fillStyle = "rgba(102,222,247,.035)";
    ctx.beginPath(); ctx.moveTo(420, 0); ctx.lineTo(460, 0); ctx.lineTo(300, SUELO); ctx.lineTo(225, SUELO); ctx.fill();
    ctx.fillStyle = "rgba(255,102,210,.035)";
    ctx.beginPath(); ctx.moveTo(560, 0); ctx.lineTo(585, 0); ctx.lineTo(500, SUELO); ctx.lineTo(450, SUELO); ctx.fill();
    ciudadNeon(); paisajeRegion();
    const vineta = ctx.createRadialGradient(W / 2, H * 0.42, W * 0.15, W / 2, H * 0.42, W * 0.65);
    vineta.addColorStop(0, "rgba(3,5,20,0)"); vineta.addColorStop(1, "rgba(3,5,20,.25)");
    ctx.fillStyle = vineta; ctx.fillRect(0, 0, W, H);
    if (jefe) {
      const atmosfera = ctx.createLinearGradient(0, 0, 0, H);
      atmosfera.addColorStop(0, "rgba(91,5,39,.32)"); atmosfera.addColorStop(1, "rgba(25,2,20,.14)");
      ctx.fillStyle = atmosfera; ctx.fillRect(0, 0, W, H);
    }
    let x = 0;                                  // suelo con huecos
    for (const o of obs.filter(o => o.t === "hueco").sort((a, b) => a.x - b.x)) { if (o.x > x) tramo(x, o.x); x = Math.max(x, o.x + o.w); }
    if (x < W) tramo(x, W);
    const luzChispa = ctx.createRadialGradient(px + 13, SUELO, 2, px + 13, SUELO, 65);
    luzChispa.addColorStop(0, "rgba(84,241,255,.18)"); luzChispa.addColorStop(1, "rgba(84,241,255,0)");
    ctx.fillStyle = luzChispa; ctx.fillRect(px - 52, SUELO - 65, 130, 130);
    obs.forEach(o => {                          // lava dentro de los huecos
      if (!o.lava) return;
      ctx.fillStyle = "#ff5722"; ctx.fillRect(o.x, SUELO, o.w, H - SUELO); ctx.fillStyle = "#ffab40";
      for (let i = 0; i < 4; i++) ctx.fillRect(o.x + 8 + i * 26, SUELO + 4 + Math.sin(tt * 4 + i) * 3, 14, 3);
    });
    if (cfg.viento) for (let i = 0; i < 14; i++) {      // rayas de viento
      const sx = ((hr(i + 500) * 900 - tt * (420 + i * 25)) % 900 + 900) % 900 - 100;
      ctx.fillStyle = `rgba(255,255,255,${0.12 + 0.2 * Math.abs(Math.sin(tt * 0.9))})`;
      ctx.fillRect(sx, hr(i + 540) * (SUELO - 20), 40 + hr(i + 9) * 40, 2);
    }
    if (bandera) {                              // bandera de meta
      const fx = bandera.x;
      ctx.fillStyle = "#eceff1"; ctx.fillRect(fx, SUELO - 90, 4, 90); ctx.fillStyle = "#ffd54f";
      ctx.beginPath(); ctx.moveTo(fx + 4, SUELO - 90); ctx.lineTo(fx + 44, SUELO - 74 + Math.sin(tt * 6) * 3); ctx.lineTo(fx + 4, SUELO - 58); ctx.fill();
    }
    obs.forEach(o => {
      ctx.save(); ctx.translate(o.x, o.y);
      if (o.t === "pico") {
        ctx.fillStyle = "#202c40"; ctx.strokeStyle = "#ff5bbb"; ctx.lineWidth = 2;
        for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(i * 14, 24); ctx.lineTo(i * 14 + 7, 0); ctx.lineTo(i * 14 + 14, 24); ctx.closePath(); ctx.fill(); ctx.stroke(); }
        ctx.strokeStyle = "rgba(255,215,240,.7)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(7, 4); ctx.lineTo(3, 18); ctx.moveTo(21, 4); ctx.lineTo(17, 18); ctx.stroke();
      } else if (o.t === "bicho") {
        const caparazon = ctx.createLinearGradient(0, 7, 0, 22);
        caparazon.addColorStop(0, "#65778c"); caparazon.addColorStop(0.5, "#35455c"); caparazon.addColorStop(1, "#1a273b");
        ctx.fillStyle = caparazon; ctx.beginPath(); ctx.arc(14, 22, 14, Math.PI, 0); ctx.fill();
        ctx.strokeStyle = o.hop ? "#ffcf63" : "#ff648d"; ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = "rgba(225,248,255,.55)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(14, 22, 10, Math.PI * 1.15, Math.PI * 1.55); ctx.stroke();
        ctx.fillStyle = "#ff648d"; ctx.fillRect(7, 12, 5, 4); ctx.fillRect(17, 12, 5, 4);
        ctx.fillStyle = "#8a9db3"; ctx.fillRect(7, 6, 4, 2); ctx.fillRect(17, 6, 4, 2);
        ctx.fillStyle = "#ffb5cb"; ctx.fillRect(8, 12, 2, 1); ctx.fillRect(18, 12, 2, 1);
        ctx.fillStyle = "#19263a"; const paso = Math.sin(tt * 12 + o.ph) > 0 ? 2 : 0;
        ctx.fillRect(3, 20, 6, 2 + paso); ctx.fillRect(19, 20, 6, 4 - paso);
      } else if (o.t === "dron") {
        const casco = ctx.createLinearGradient(0, 4, 0, 20);
        casco.addColorStop(0, "#91afc0"); casco.addColorStop(0.45, "#47677c"); casco.addColorStop(1, "#1c2b43");
        ctx.fillStyle = casco; ctx.beginPath(); ctx.ellipse(17, 12, 17, 8, 0, 0, 7); ctx.fill();
        const preparandoPicado = o.tPicado !== undefined && o.tPicado < 0.45;
        ctx.strokeStyle = preparandoPicado ? "#ff8fc9" : "#5cf2ff"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = preparandoPicado && Math.sin(tt * 24) > 0 ? "#fff0fa" : "#ff4f91"; ctx.fillRect(13, 10, 8, 4);
        ctx.fillStyle = "#d9ffff"; ctx.fillRect(15, 10, 3, 2);
        const a = Math.abs(Math.sin(tt * 30)); ctx.fillStyle = "rgba(185,250,255,.7)"; ctx.beginPath(); ctx.ellipse(17, 1, 3 + 12 * a, 2, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "rgba(92,242,255,.35)"; ctx.fillRect(4, 8, 26, 2);
        ctx.fillStyle = "#ffabc9"; ctx.fillRect(5, 15, 3, 2); ctx.fillRect(26, 15, 3, 2);
        ctx.strokeStyle = "rgba(151,244,255,.5)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(6, 21); ctx.lineTo(4, 23 + Math.sin(tt * 15 + (o.ph || 0)) * 2);
        ctx.moveTo(28, 21); ctx.lineTo(30, 23 + Math.sin(tt * 15 + (o.ph || 0)) * 2); ctx.stroke();
      } else if (o.t === "caja") {
        ctx.beginPath(); ctx.moveTo(7, 1); ctx.lineTo(23, 1); ctx.lineTo(29, 7); ctx.lineTo(29, 37);
        ctx.lineTo(23, 43); ctx.lineTo(7, 43); ctx.lineTo(1, 37); ctx.lineTo(1, 7); ctx.closePath();
        ctx.fillStyle = "#27374a"; ctx.fill(); ctx.strokeStyle = "#101725"; ctx.lineWidth = 3; ctx.stroke();
        ctx.strokeStyle = o.hp < 2 ? "#ff8c63" : "#ffca62"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = "#53657a"; ctx.fillRect(4, 9, 3, 26); ctx.fillRect(23, 9, 3, 26);
        ctx.fillStyle = "#111d2e"; ctx.beginPath(); ctx.arc(15, 20, 8, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = "#ffca62"; ctx.lineWidth = 2; ctx.stroke();
        ctx.fillStyle = o.hp < 2 ? "#ff956d" : "#ffe39b"; ctx.beginPath(); ctx.arc(15, 20, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffe39b"; ctx.fillRect(8, 33, 5, 3);
        ctx.fillStyle = o.hp < 2 ? "#6a3541" : "#ffe39b"; ctx.fillRect(17, 33, 5, 3);
      } else if (o.t === "torreta") {
        const metal = ctx.createLinearGradient(0, 14, 0, 30);
        metal.addColorStop(0, "#7892a2"); metal.addColorStop(0.45, "#3d5269"); metal.addColorStop(1, "#202b40");
        ctx.fillStyle = metal; rectRedondeado(0, 14, 28, 16, 4); ctx.fill();
        ctx.fillStyle = "#536a7c"; rectRedondeado(-10, 8, 16, 7, 3); ctx.fill();
        ctx.strokeStyle = "#ff5c9d"; ctx.lineWidth = 2; rectRedondeado(1, 15, 26, 14, 3); ctx.stroke();
        ctx.fillStyle = "#ff5c9d"; ctx.fillRect(10, 18, 8, 4);
        ctx.fillStyle = o.cd < 0.35 ? "#fff3a0" : "#b5dce7"; ctx.fillRect(12, 18, 3, 2);
        ctx.fillStyle = "#1a293b"; ctx.fillRect(4, 25, 20, 2);
      } else if (o.t === "barrera") {
        const metal = ctx.createLinearGradient(0, 0, 0, o.h);
        metal.addColorStop(0, "#536a7b"); metal.addColorStop(0.35, "#304459"); metal.addColorStop(1, "#192638");
        ctx.fillStyle = metal; rectRedondeado(0, 0, o.w, o.h, 5); ctx.fill();
        ctx.strokeStyle = "#4af0f3"; ctx.lineWidth = 2; rectRedondeado(1, 1, o.w - 2, o.h - 2, 4); ctx.stroke();
        ctx.strokeStyle = "#ffce62"; ctx.beginPath(); ctx.moveTo(5, 25); ctx.lineTo(17, 7); ctx.moveTo(18, 25); ctx.lineTo(30, 7); ctx.stroke();
      } else if (o.t === "mina") {
        const metal = ctx.createLinearGradient(0, 8, 0, 22);
        metal.addColorStop(0, "#7b8998"); metal.addColorStop(0.5, "#3a485e"); metal.addColorStop(1, "#1b2638");
        ctx.fillStyle = metal; ctx.beginPath(); ctx.ellipse(15, 15, 15, 7, 0, Math.PI, 0); ctx.lineTo(30, 22); ctx.lineTo(0, 22); ctx.fill();
        ctx.strokeStyle = "#ffad49"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = Math.sin(tt * 8) > 0 ? "#fff0a5" : "#ff4e8d"; ctx.fillRect(10, 12, 10, 4);
      } else if (o.t === "laser") {
        ctx.fillStyle = "#41516a"; ctx.fillRect(0, -5, 5, 22); ctx.fillRect(o.w - 5, -5, 5, 22);
        ctx.fillStyle = "rgba(255,60,158,.28)"; ctx.fillRect(5, 0, o.w - 10, o.h);
        ctx.fillStyle = "#ff54bb"; ctx.fillRect(5, 3, o.w - 10, 6);
        ctx.fillStyle = "#fff0fa"; ctx.fillRect(5, 5, o.w - 10, 2);
      } else if (o.t === "sierra") {
        ctx.translate(17, 17); ctx.rotate(tt * 5);
        ctx.fillStyle = "#e85798"; ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const a = i * Math.PI / 8, r = i % 2 ? 12 : 17;
          if (!i) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath(); ctx.fill(); ctx.fillStyle = "#33455c"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
        ctx.strokeStyle = "#b9faff"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#fff"; ctx.fillRect(-2, -2, 4, 4);
      } else if (o.t === "portal") {
        ctx.fillStyle = "rgba(255,70,200,.25)"; ctx.fillRect(0, 0, o.w, o.h);
        ctx.strokeStyle = "#ff66d9"; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, o.w - 3, o.h - 3);
        ctx.strokeStyle = "#a4faff"; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(10, 5); ctx.lineTo(27, 15); ctx.lineTo(15, 25); ctx.lineTo(32, 42); ctx.stroke();
      }
      if (o.absorbe) {
        ctx.strokeStyle = "#d479ff"; ctx.lineWidth = 2; ctx.beginPath();
        ctx.arc(o.w / 2, o.h / 2, Math.max(o.w, o.h) / 2 + 5, 0, 7); ctx.stroke();
      }
      ctx.restore();
    });
    plats.forEach(q => {
      ctx.fillStyle = "#080d19"; ctx.fillRect(q.x - 2, q.y - 2, q.w + 4, 13);
      ctx.fillStyle = q.alta ? "#9b4810" : "#09616e"; ctx.fillRect(q.x, q.y, q.w, 9);
      ctx.fillStyle = q.alta ? "#ffe36f" : "#83f7ff"; ctx.fillRect(q.x, q.y, q.w, 4);
      ctx.fillStyle = "#ffffff"; ctx.fillRect(q.x, q.y, q.w, 1);
      ctx.fillStyle = q.alta ? "rgba(255,204,117,.5)" : "rgba(142,241,255,.45)";
      for (let i = 12; i < q.w - 8; i += 28) ctx.fillRect(q.x + i, q.y + 6, 9, 1);
    });
    if (encuentro && !encuentro.resuelto) {
      ctx.fillStyle = "rgba(98,220,245,.13)"; ctx.fillRect(encuentro.x - 12, 0, 100, SUELO);
      ctx.fillStyle = "#162333"; ctx.fillRect(encuentro.x - 8, SUELO - 135, 8, 135);
      ctx.fillStyle = encuentro.color; ctx.fillRect(encuentro.x - 8, SUELO - 135, 3, 135);
      encuentro.puntos.forEach((p, i) => {
        const q = posicionPunto(p, i), abierto = encuentro.activo && puntoAbierto(i);
        ctx.fillStyle = p.hp <= 0 ? "#33434b" : abierto ? encuentro.color : "#53616c";
        rectRedondeado(q.x, q.y, q.w, q.h, 8); ctx.fill();
        ctx.strokeStyle = abierto && p.hp > 0 ? "#ffffff" : "#8495a0"; ctx.lineWidth = 2;
        ctx.stroke();
        if (p.hp > 0) {
          ctx.fillStyle = abierto ? "#ffffff" : "#273640"; ctx.beginPath(); ctx.arc(q.x + 13, q.y + 13, 5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = abierto ? "rgba(255,255,255,.6)" : "#899aa3"; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(q.x + 13, q.y + 13, 9, 0, Math.PI * 2); ctx.stroke();
        }
      });
    }
    if (cartel) {                               // cartel de la bifurcación
      const fx = cartel.x;
      ctx.fillStyle = "#6d4c41"; ctx.fillRect(fx + 18, SUELO - 60, 5, 60); ctx.fillStyle = "#a1887f";
      ctx.fillRect(fx, SUELO - 66, 44, 16); ctx.fillRect(fx, SUELO - 46, 44, 16);
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("⬆ ALTA", fx + 22, SUELO - 58); ctx.fillText("⬇ BAJA", fx + 22, SUELO - 38);
    }
    poderes.forEach(a => {
      const fase = (a.x + dist) * 0.05, by = a.y + Math.sin(tt * 4 + fase) * 2;
      sombraObjeto(a.x, by + 13, 10);
      ctx.save(); ctx.translate(a.x, by); ctx.lineJoin = "round"; ctx.lineCap = "round";
      ctx.rotate(Math.sin(tt * 2 + fase) * 0.05);
      if (a.t === 0) {
        ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(11, -9); ctx.lineTo(10, 2);
        ctx.quadraticCurveTo(8, 9, 0, 13); ctx.quadraticCurveTo(-8, 9, -10, 2);
        ctx.lineTo(-11, -9); ctx.closePath();
        const metal = ctx.createLinearGradient(-10, -12, 10, 12);
        metal.addColorStop(0, "#83d1dc"); metal.addColorStop(0.5, "#378fa2"); metal.addColorStop(1, "#24516a");
        ctx.fillStyle = metal; ctx.strokeStyle = "#102a3c"; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#b6faff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-7, -7);
        ctx.lineTo(0, -10); ctx.lineTo(7, -7); ctx.lineTo(6, 1); ctx.quadraticCurveTo(5, 6, 0, 9); ctx.stroke();
      } else if (a.t === 1) {
        ctx.strokeStyle = "#192b40"; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-8, -9); ctx.lineTo(-8, 3);
        ctx.quadraticCurveTo(-8, 12, 0, 12); ctx.quadraticCurveTo(8, 12, 8, 3); ctx.lineTo(8, -9); ctx.stroke();
        ctx.strokeStyle = "#e76492"; ctx.lineWidth = 5; ctx.stroke();
        ctx.strokeStyle = "#b6faff"; ctx.lineWidth = 5; ctx.beginPath();
        ctx.moveTo(-8, -9); ctx.lineTo(-8, -4); ctx.moveTo(8, -9); ctx.lineTo(8, -4); ctx.stroke();
        ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 1; ctx.beginPath();
        ctx.moveTo(-6, 2); ctx.quadraticCurveTo(-6, 9, 0, 9); ctx.stroke();
      } else if (a.t === 2) {
        ctx.beginPath(); ctx.moveTo(-9, -11); ctx.lineTo(9, -11); ctx.lineTo(7, -6);
        ctx.lineTo(2, 0); ctx.lineTo(7, 6); ctx.lineTo(9, 11); ctx.lineTo(-9, 11);
        ctx.lineTo(-7, 6); ctx.lineTo(-2, 0); ctx.lineTo(-7, -6); ctx.closePath();
        const cristal = ctx.createLinearGradient(-9, -11, 9, 11);
        cristal.addColorStop(0, "#dcd5f5"); cristal.addColorStop(0.45, "#9c87c8"); cristal.addColorStop(1, "#645d8d");
        ctx.fillStyle = cristal; ctx.strokeStyle = "#202c44"; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffe6a1"; ctx.beginPath(); ctx.moveTo(-5, 7); ctx.lineTo(5, 7); ctx.lineTo(0, 2); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#e3d8ff"; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(-8, -12); ctx.lineTo(8, -12); ctx.moveTo(-8, 12); ctx.lineTo(8, 12); ctx.stroke();
      } else {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const angulo = -Math.PI / 2 + i * Math.PI / 5, radio = i % 2 ? 6 : 13;
          if (i) ctx.lineTo(Math.cos(angulo) * radio, Math.sin(angulo) * radio);
          else ctx.moveTo(Math.cos(angulo) * radio, Math.sin(angulo) * radio);
        }
        const brillo = ctx.createLinearGradient(-8, -10, 8, 10);
        brillo.addColorStop(0, "#fff0a7"); brillo.addColorStop(0.55, "#ffd568"); brillo.addColorStop(1, "#cf9145");
        ctx.closePath(); ctx.fillStyle = brillo; ctx.strokeStyle = "#694829"; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
        ctx.strokeStyle = "#fff5c3"; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(-5, -2); ctx.lineTo(0, -7); ctx.lineTo(3, -2); ctx.stroke();
      }
      ctx.restore();
    });
    armas.forEach(a => {
      const fase = (a.x + dist) * 0.05, by = a.y + Math.sin(tt * 5 + fase) * 2;
      sombraObjeto(a.x, by + 12, 11);
      ctx.save(); ctx.translate(a.x, by); ctx.lineJoin = "round";
      ctx.rotate(Math.sin(tt * 2 + fase) * 0.04);
      ctx.beginPath(); ctx.moveTo(-12, -8); ctx.lineTo(5, -8); ctx.lineTo(8, -5); ctx.lineTo(13, -5);
      ctx.lineTo(13, 3); ctx.lineTo(7, 3); ctx.lineTo(5, 6); ctx.lineTo(0, 6);
      ctx.lineTo(-2, 12); ctx.lineTo(-8, 12); ctx.lineTo(-7, 5); ctx.lineTo(-12, 3); ctx.closePath();
      const metal = ctx.createLinearGradient(0, -8, 0, 12);
      metal.addColorStop(0, "#a0c2cf"); metal.addColorStop(0.5, "#4c6a7c"); metal.addColorStop(1, "#26384d");
      ctx.fillStyle = metal; ctx.strokeStyle = "#101d30"; ctx.lineWidth = 3; ctx.fill(); ctx.stroke();
      ctx.fillStyle = ENCUENTROS[nivel - 1].color; rectRedondeado(-8, -5, 11, 6, 2); ctx.fill();
      ctx.fillStyle = "#ffe28a"; ctx.fillRect(10, -3, 3, 4);
      ctx.strokeStyle = "rgba(237,255,255,.8)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(-9, -7); ctx.lineTo(3, -7); ctx.stroke();
      ctx.restore();
      if (a.recargaEncuentro) {
        ctx.font = "bold 10px system-ui, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText("RECARGA", a.x, by - 19);
      }
    });
    mon.forEach(m => {
      sombraObjeto(m.x, m.y + 8, 7);
      const brillo = ctx.createRadialGradient(m.x - 3, m.y - 4, 1, m.x, m.y, 9);
      brillo.addColorStop(0, "#fffbd7"); brillo.addColorStop(0.55, "#ffda77"); brillo.addColorStop(1, "#d9903b");
      ctx.fillStyle = brillo; ctx.strokeStyle = "#704c32"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(m.x, m.y, 8, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fffce5"; ctx.beginPath(); ctx.arc(m.x - 3, m.y - 3, 1.5, 0, 7); ctx.fill();
    });
    bal.forEach(b => {
      const w = b.w || 10, h = b.h || 4;
      ctx.fillStyle = b.c || "#80deea"; ctx.globalAlpha = 0.24; ctx.fillRect(b.x - w / 2 - 3, b.y - h / 2 - 2, w + 6, h + 4);
      ctx.globalAlpha = 1; rectRedondeado(b.x - w / 2, b.y - h / 2, w, h, h / 2); ctx.fill();
      if (w <= 46) { ctx.fillStyle = "#fff"; ctx.fillRect(b.x - w / 2 + 2, b.y - 1, Math.max(1, w - 4), 2); }
    });
    balE.forEach(b => { ctx.fillStyle = b.color || "#ff5252"; ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill(); });
    if (S.estela > 0 && S.des >= REQUISITOS_PERSONALIZACION[S.estela]) {
      ctx.fillStyle = ["", "#55efff", "#ff76ce", "#ffdc70", "#c5a1ff", "#83ffb4"][S.estela];
      for (let i = 1; i <= 3; i++) { ctx.globalAlpha = 0.6 - i * 0.15; ctx.fillRect(px - i * 8, py + 20 + Math.sin(tt * 8 + i) * 3, 5, 3); }
      ctx.globalAlpha = 1;
    }
    if (!(inv > 0 && Math.floor(tt * 14) % 2)) {   // Chispa
      ctx.save(); if (agacha && enS) { ctx.translate(0, py + PH); ctx.scale(1, 0.62); ctx.translate(0, -(py + PH)); }
      const movimiento = izquierda || derecha;
      const rebote = enS ? (movimiento ? Math.abs(Math.sin(dist / 9)) : 0.4 * Math.sin(tt * 2)) : (vy < 0 ? -1 : 1);
      ctx.translate(0, -rebote);
      const l = enS && movimiento ? Math.sin(dist / 9) * 3 : !enS ? (vy < 0 ? -2 : 2) : 0;
      const progresoSolar = formaSolar ? Math.min(1, Math.max(0, tt - inicioFormaSolar)) : 0;
      if (formaSolar) {
        const radioAura = 30 + progresoSolar * 2 + Math.sin(tt * 3) * 2;
        const aura = ctx.createRadialGradient(px + 13, py + 16, 5, px + 13, py + 16, radioAura);
        aura.addColorStop(0, "rgba(255,215,95,.35)"); aura.addColorStop(1, "rgba(255,215,95,0)");
        ctx.fillStyle = aura; ctx.fillRect(px - 23, py - 20, 72, 72);
        if (progresoSolar < 1) {
          ctx.globalAlpha = (1 - progresoSolar) * 0.65; ctx.strokeStyle = "#ffe080"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(px + 13, py + 16, 12 + progresoSolar * 30, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.globalAlpha = 0.3 + progresoSolar * 0.45; ctx.fillStyle = "#fff0ac";
        for (let i = 0; i < 4; i++) {
          const angulo = tt * 1.8 + i * Math.PI / 2;
          ctx.fillRect(px + 12 + Math.cos(angulo) * 23, py + 15 + Math.sin(angulo) * 25, 2, 2);
        }
        ctx.globalAlpha = 1;
      }
      ctx.fillStyle = "#202d40"; rectRedondeado(px + 4, py + 26, 7, PH - 26 + l, 2); ctx.fill();
      rectRedondeado(px + 15, py + 26, 7, PH - 26 - l, 2); ctx.fill();
      ctx.fillStyle = "#ff69c9"; ctx.fillRect(px + 4, py + 30 + l, 7, 2); ctx.fillRect(px + 15, py + 30 - l, 7, 2);
      ctx.fillStyle = "#29374b"; rectRedondeado(px - 2, py + 16, 5, 10, 2); ctx.fill();
      ctx.fillStyle = "#15243a"; rectRedondeado(px, py + 14, 26, 14, 4); ctx.fill();
      ctx.fillStyle = SKINS[S.skin].b; rectRedondeado(px + 1, py + 15, 24, 12, 3); ctx.fill();
      const cuerpo = ctx.createLinearGradient(0, py + 15, 0, py + 27);
      cuerpo.addColorStop(0, "rgba(255,255,255,.38)"); cuerpo.addColorStop(0.45, "rgba(255,255,255,0)"); cuerpo.addColorStop(1, "rgba(8,28,48,.32)");
      ctx.fillStyle = cuerpo; rectRedondeado(px + 1, py + 15, 24, 12, 3); ctx.fill();
      ctx.fillStyle = "#26374b"; rectRedondeado(px + 5, py + 18, 13, 6, 3); ctx.fill();
      ctx.fillStyle = "#ffef89"; ctx.beginPath(); ctx.arc(px + 11.5, py + 21, 2.5, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff9c4"; ctx.fillRect(px + 10, py + 19, 2, 2);
      ctx.fillStyle = "#15243a"; rectRedondeado(px + 1, py + 1, 24, 16, 5); ctx.fill();
      ctx.fillStyle = SKINS[S.skin].h; rectRedondeado(px + 2, py + 2, 22, 14, 4); ctx.fill();
      const casco = ctx.createLinearGradient(0, py + 2, 0, py + 16);
      casco.addColorStop(0, "rgba(255,255,255,.42)"); casco.addColorStop(0.45, "rgba(255,255,255,0)"); casco.addColorStop(1, "rgba(8,28,48,.3)");
      ctx.fillStyle = casco; rectRedondeado(px + 2, py + 2, 22, 14, 4); ctx.fill();
      ctx.fillStyle = "#16283e"; rectRedondeado(px + 8, py + 5, 16, 8, 3); ctx.fill();
      const gesto = tiempoExpresion > 0 ? expresion : "";
      const mirada = !movimiento && enS && !gesto ? Math.round(Math.sin(tt * 1.2) * 2) : 0;
      ctx.fillStyle = gesto === "dolor" ? "#ff9eb2" : "#a8fbff";
      if (gesto === "sorpresa") { ctx.fillRect(px + 15, py + 6, 5, 6); }
      else if (gesto === "celebra") { ctx.fillRect(px + 11, py + 6, 3, 3); ctx.fillRect(px + 18, py + 6, 3, 3); ctx.fillRect(px + 13, py + 10, 6, 2); }
      else { ctx.fillRect(px + 12 + mirada, py + 7, 9, gesto === "dolor" ? 2 : 4); }
      ctx.fillStyle = "#ffffff"; ctx.fillRect(px + 13 + mirada, py + 7, 3, 2);
      ctx.fillStyle = "#26374b"; rectRedondeado(px + PW - 2, py + 18, 14, 6, 3); ctx.fill();
      ctx.fillStyle = "#6b8298"; ctx.fillRect(px + PW, py + 18, 9, 2);
      ctx.fillStyle = "#ff72d3"; ctx.fillRect(px + PW + 7, py + 19, 3, 4);
      ctx.strokeStyle = "#81d4fa"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 13, py + 2); ctx.lineTo(px + 13, py - 5); ctx.stroke();
      ctx.fillStyle = "#ffef89"; ctx.beginPath(); ctx.arc(px + 13, py - 6, 3, 0, 7); ctx.fill();
      if (S.accesorio > 0 && S.des >= REQUISITOS_PERSONALIZACION[S.accesorio]) {
        ctx.fillStyle = ["", "#ffe36f", "#ff68dc", "#ffe36f", "#8efff5", "#c5a1ff"][S.accesorio];
        if (S.accesorio === 1) ctx.fillRect(px + 9, py - 12, 8, 4);
        else if (S.accesorio === 2) ctx.fillRect(px + 8, py + 5, 16, 3);
        else if (S.accesorio === 3) { ctx.fillRect(px + 4, py - 4, 17, 4); ctx.fillRect(px + 4, py - 8, 4, 4); ctx.fillRect(px + 17, py - 8, 4, 4); }
        else if (S.accesorio === 4) { ctx.fillRect(px + 12, py - 14, 4, 5); ctx.fillRect(px + 9, py - 10, 6, 3); ctx.fillRect(px + 9, py - 7, 3, 4); }
        else { ctx.beginPath(); ctx.arc(px + 13, py - 10, 5, 0, 7); ctx.fill(); ctx.fillStyle = SKINS[S.skin].h; ctx.fillRect(px + 14, py - 15, 5, 6); }
      }
      if (formaSolar) {
        ctx.globalAlpha = Math.min(1, Math.max(0, progresoSolar * 1.6 - 0.2));
        ctx.fillStyle = "#14243a"; ctx.fillRect(px - 6, py + 13, 11, 14); ctx.fillRect(px + 21, py + 13, 11, 14);
        ctx.fillStyle = "#ffbd45"; ctx.fillRect(px - 5, py + 14, 9, 8); ctx.fillRect(px + 22, py + 14, 9, 8);
        ctx.fillStyle = "#fff1a3"; ctx.fillRect(px - 4, py + 15, 7, 2); ctx.fillRect(px + 23, py + 15, 7, 2);
        ctx.fillStyle = "#14243a"; rectRedondeado(px - 2, py - 2, 30, 18, 5); ctx.fill();
        ctx.fillStyle = "#ffbd45"; rectRedondeado(px - 1, py - 1, 28, 15, 4); ctx.fill();
        ctx.fillRect(px - 3, py - 6, 5, 7); ctx.fillRect(px + 24, py - 6, 5, 7);
        ctx.fillStyle = "#fff1a3"; ctx.fillRect(px + 8, py - 1, 10, 3);
        ctx.fillStyle = "#14243a"; rectRedondeado(px + 5, py + 3, 19, 8, 3); ctx.fill();
        ctx.fillStyle = "#a8fbff"; ctx.fillRect(px + 8, py + 5, 13, 4);
        ctx.fillStyle = "#14243a"; ctx.fillRect(px + 2, py + 15, 22, 12);
        ctx.fillStyle = "#c9872d"; ctx.fillRect(px + 3, py + 16, 20, 10);
        ctx.fillStyle = "#ffe080"; ctx.fillRect(px + 5, py + 17, 16, 2);
        ctx.fillStyle = "#fff7c0"; ctx.fillRect(px + 10, py + 19, 6, 5);
        ctx.fillStyle = "#ffbd45"; ctx.fillRect(px + 5, py + 28 + l, 6, 3); ctx.fillRect(px + 15, py + 28 - l, 6, 3);
        ctx.fillRect(px + PW + 1, py + 17, 10, 3);
        ctx.globalAlpha = 1;
      }
      ctx.restore();
    }
    if (ef.e) { ctx.strokeStyle = "#4fc3f7"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + 13, py + 17, 26, 0, 7); ctx.stroke(); }
    if (ef.s > 0) { ctx.strokeStyle = `hsl(${(tt * 400) % 360},90%,60%)`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px + 13, py + 17, 28, 0, 7); ctx.stroke(); }
    part.forEach(p => { ctx.globalAlpha = Math.max(0, p.v * 2); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, 7); ctx.fill(); }); ctx.globalAlpha = 1;
    const absorbiendo = obs.some(o => o.absorbe && !o.dead && o.x > -o.w && o.x < W);
    if (cfg.osc || absorbiendo || (evento && evento.tipo === "apagon")) {
      const radio = Math.min(cfg.osc || 380, absorbiendo ? 220 : 380, evento && evento.tipo === "apagon" ? 170 : 380);
      const gx = px + 90, gy = py + 10, gr = ctx.createRadialGradient(gx, gy, 50, gx, gy, radio);
      gr.addColorStop(0, "rgba(0,0,8,0)"); gr.addColorStop(1, "rgba(0,0,8,.76)");
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
    if (evento && evento.tipo === "tormenta") {
      ctx.strokeStyle = "rgba(132,229,255,.5)"; ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const x = (i * 127 + tt * 180) % W;
        ctx.beginPath(); ctx.moveTo(x, 20); ctx.lineTo(x - 9, 42); ctx.lineTo(x - 3, 42); ctx.lineTo(x - 14, 62); ctx.stroke();
      }
    }
    if (jefe) {
      const j = jefe;
      dibujarJefe(j);
      const punto = puntoDebil(j);
      ctx.strokeStyle = "#fff270"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(punto.cx, punto.cy, 15, 0, 7); ctx.stroke();
    }
    if (derrotaJefe) {
      ctx.save(); ctx.globalAlpha = Math.max(0, derrotaJefe.restante / 0.8);
      ctx.translate(0, -(0.8 - derrotaJefe.restante) * 20); dibujarJefe(derrotaJefe); ctx.restore();
    }
    if (reparacion && !reparacion.hecha) {
      ctx.fillStyle = "#80deea"; ctx.fillRect(reparacion.x - 8, SUELO - 30, 16, 30);
      ctx.fillStyle = "#102a43"; ctx.font = "bold 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("🔧", reparacion.x, SUELO - 20);
    }
    if (secreto) {
      sombraObjeto(secreto.x, secreto.y + 12, 9);
      ctx.fillStyle = "#e8c788"; ctx.strokeStyle = "#694d37"; ctx.lineWidth = 2;
      rectRedondeado(secreto.x - 10, secreto.y - 12, 20, 24, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff0bc"; ctx.fillRect(secreto.x - 6, secreto.y - 9, 12, 16);
      ctx.fillStyle = "#bd915d"; ctx.fillRect(secreto.x - 10, secreto.y + 8, 20, 3);
      ctx.fillStyle = "#513a00"; ctx.font = "bold 14px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", secreto.x, secreto.y);
    }
    if (S.companero > 0 && S.secretos.length >= COMPANEROS[S.companero].requiere) {
      ctx.fillStyle = S.companero === 1 ? "#b388ff" : "#80deea";
      ctx.beginPath(); ctx.arc(px - 15, py + 4 + Math.sin(tt * 5) * 4, 9, 0, 7); ctx.fill();
      ctx.fillStyle = "#263238"; ctx.fillRect(px - 18, py + 2 + Math.sin(tt * 5) * 4, 6, 3);
    }
    ctx.restore();
    if (jefe) {
      ctx.fillStyle = "#000"; ctx.fillRect(200, 30, 240, 8); ctx.fillStyle = "#ff1744"; ctx.fillRect(200, 30, 240 * Math.max(0, jefe.hp) / jefe.hpMax, 8);
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(jefe.nom + (jefe.fase === 2 ? " · FASE 2" : ""), 320, 40);
      ctx.fillStyle = "#fff270"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillText("DISPARA AL OJO", 320, 55);
    }
    if (encuentro && encuentro.activo && !encuentro.resuelto) {
      ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.font = "bold 12px system-ui, sans-serif";
      ctx.fillStyle = "#fff"; ctx.fillText(encuentro.n, 320, 30, 300);
      ctx.fillStyle = encuentro.color; ctx.fillText(ARMAS[nivel - 1].n + ": DISPARA A LOS NÚCLEOS ILUMINADOS", 320, 45, 320);
      ctx.fillText(armaGuardada ? "ARMA O C: EQUIPA EL ARMA ESPECIAL" : "SIN MUNICIÓN: RECOGE LA RECARGA", 320, 60, 320);
      if (enS && plataformaDeApoyo()) ctx.fillText("PLATAFORMA: AGACHA + SALTA PARA BAJAR", 320, 75, 320);
    }
    ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.font = "bold 18px system-ui, sans-serif";   // HUD
    ctx.fillStyle = "#ff5252"; ctx.fillText("♥".repeat(Math.max(0, vidas)), hudX, 8, Math.max(1, 190 - hudX));
    const contadorOrbes = "● " + monTom;
    ctx.fillStyle = "#ffd54f"; ctx.fillText(contadorOrbes, hudX, 30);
    if (!supervivencia && tutorial < 0 && nivel % 2 === 0) {
      const xMision = hudX + ctx.measureText(contadorOrbes).width + 8;
      ctx.font = "bold 11px system-ui, sans-serif"; ctx.fillStyle = "#fff";
      ctx.fillText("MISIÓN " + Math.min(orbesRecogidos, 12) + "/12", xMision, 34, Math.max(1, 190 - xMision));
      ctx.font = "bold 18px system-ui, sans-serif";
    }
    if (arma) { ctx.fillStyle = "#fff"; ctx.fillText(arma.ic + " " + mun, hudX, 52); }
    else if (armaGuardada) { ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.fillText("BÁSICO · " + armaGuardada.ic + " " + mun + " GUARDADOS", hudX, 55, Math.max(1, 190 - hudX)); ctx.font = "bold 18px system-ui, sans-serif"; }
    ctx.fillStyle = "#fff"; ctx.fillText((ef.e ? "🛡️ " : "") + (ef.i > 0 ? "🧲 " : "") + (ef.l > 0 ? "⏳ " : "") + (ef.s > 0 ? "⭐" : ""), hudX, 74);
    if (combo > 1) { ctx.fillStyle = "#fff59d"; ctx.fillText("⚡ x" + combo, hudX, 96); }
    if (supervivencia) {
      ctx.fillStyle = "#b5faff"; ctx.textAlign = "center"; ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText("SUPERVIVENCIA · " + Math.floor(tiempoSupervivencia) + " s", 320, 10);
    } else {
      ctx.fillStyle = "rgba(8,12,30,.8)"; ctx.fillRect(198, 10, 244, 12); ctx.strokeStyle = "#56e9f4"; ctx.lineWidth = 1; ctx.strokeRect(198, 10, 244, 12);
      ctx.fillStyle = "#ff65cd"; ctx.fillRect(200, 12, 240 * Math.min(1, dist / meta), 8);
    }
    if (poderTiempo > 0) {
      ctx.fillStyle = "#b5faff"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "right";
      ctx.fillText(PODERES_JEFE[poderJefe - 1] + " · " + Math.ceil(poderTiempo) + " s", W - 12, 75);
    }
    if (!supervivencia && tutorial < 0 && !bandera) {
      const perdidos = orbesRecogidos < monSp - mon.length;
      ctx.fillStyle = perdidos ? "#ff9e9e" : "#ffe39b"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "right";
      ctx.fillText(formaSolar ? "FORMA SOLAR · SOLO VISUAL" : "FORMA SOLAR: " + orbesRecogidos + "/" + monSp + (perdidos ? " · ORBE PERDIDO" : ""), W - 12, 118, 185);
    }
    if (absorbiendo) {
      ctx.fillStyle = "#dfa4ff"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText("DESTRUYE AL ENEMIGO QUE ROBA LUZ", W / 2, 78);
    }
    if (tutorial >= 0) {
      const pasos = ["Muévete con ◀ ▶ o A / D", "Toca SALTAR", "Toca SALTAR de nuevo en el aire", "Desliza hacia abajo en DISPARAR (o ↓ / S)", "Toca DISPARAR"];
      ctx.fillStyle = "rgba(0,0,0,.75)"; ctx.fillRect(40, 100, W - 80, 46);
      ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "bold 16px system-ui, sans-serif";
      ctx.fillText("Práctica " + (tutorial + 1) + "/5: " + pasos[tutorial], W / 2, 114);
    } else if (nivel === 1 && tt < 5 && modo === "jugando") { ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText("◀ ▶ MOVER  ·  SALTAR: doble salto  ·  DISPARAR", W / 2, 90); }
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = "rgba(255,23,68," + flash * 1.6 + ")"; ctx.fillRect(0, 0, W, H); }   // destello rojo al recibir daño
  }

  // ---------- 7. MENÚ CENTRAL ----------
  const menu = $("menu"), cont = $("cont");
  let vistaActual = "";
  // Ilustraciones dibujadas con SVG (formas vectoriales dentro del código)
  const robot = (x, y) => `<rect x='${x + 4}' y='${y + 30}' width='6' height='10' rx='2' fill='#26384b'/><rect x='${x + 15}' y='${y + 30}' width='6' height='10' rx='2' fill='#26384b'/>
    <rect x='${x}' y='${y + 14}' width='24' height='18' rx='5' fill='#4fc3f7' stroke='#18344a' stroke-width='2'/>
    <path d='M${x + 4} ${y + 17}h16' stroke='#e5ffff' stroke-opacity='.65' stroke-width='2'/>
    <circle cx='${x + 12}' cy='${y + 23}' r='3' fill='#fff4a8'/>
    <rect x='${x + 2}' y='${y}' width='20' height='15' rx='5' fill='#81d4fa' stroke='#18344a' stroke-width='2'/>
    <rect x='${x + 10}' y='${y + 4}' width='12' height='7' rx='3' fill='#16283e'/><rect x='${x + 13}' y='${y + 6}' width='6' height='3' rx='1' fill='#b9ffff'/>
    <rect x='${x + 22}' y='${y + 19}' width='18' height='6' rx='3' fill='#26384b'/><path d='M${x + 25} ${y + 20}h10' stroke='#b6e6f4'/>`;
  const svg = (alt, cuerpo) => `<svg viewBox='0 0 320 150' xmlns='http://www.w3.org/2000/svg' role='img' aria-label='${alt}'>${cuerpo}</svg>`;
  const ILU = {
    intro: svg("Chispa, un pequeño robot con su cañón de luz, frente a la ciudad de Lumen a oscuras y la torre del Gran Apagón.",
      `<rect width='320' height='150' fill='#0f1330'/><circle cx='60' cy='30' r='14' fill='#e8eaf6' opacity='.85'/>
       <g fill='#1b1f45'><rect x='100' y='80' width='30' height='70'/><rect x='136' y='62' width='26' height='88'/><rect x='168' y='90' width='34' height='60'/><rect x='206' y='70' width='24' height='80'/></g>
       <rect x='252' y='28' width='46' height='122' fill='#2a1458'/><path d='M246 28 l29 -22 l29 22Z' fill='#1a0a38'/>
       <circle cx='275' cy='60' r='20' fill='#ff1744' opacity='.2'/><circle cx='275' cy='60' r='9' fill='#ff1744'/>
       <rect y='128' width='320' height='22' fill='#0a0c20'/>${robot(30, 88)}
       <circle cx='76' cy='110' r='16' fill='#ffd54f' opacity='.25'/><circle cx='76' cy='110' r='6' fill='#ffd54f'/>`),
    final: svg("Lumen iluminada de nuevo y Chispa con el Núcleo Solar sobre la torre.",
      `<defs><linearGradient id='fz' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#ff9a5a'/><stop offset='1' stop-color='#ffe082'/></linearGradient></defs>
       <rect width='320' height='150' fill='url(#fz)'/><circle cx='262' cy='40' r='34' fill='#fff59d' opacity='.4'/><circle cx='262' cy='40' r='18' fill='#fff59d'/>
       <g fill='#3a2a5a'><rect x='100' y='80' width='30' height='70'/><rect x='136' y='62' width='26' height='88'/><rect x='168' y='90' width='34' height='60'/><rect x='206' y='70' width='24' height='80'/><rect x='244' y='64' width='36' height='86'/></g>
       <g fill='#ffd54f'><rect x='106' y='90' width='5' height='7'/><rect x='116' y='104' width='5' height='7'/><rect x='142' y='76' width='5' height='7'/><rect x='150' y='96' width='5' height='7'/>
       <rect x='176' y='102' width='5' height='7'/><rect x='212' y='84' width='5' height='7'/><rect x='252' y='80' width='5' height='7'/><rect x='264' y='100' width='5' height='7'/></g>
       <rect y='128' width='320' height='22' fill='#2b1f4a'/>${robot(30, 88)}<circle cx='76' cy='100' r='9' fill='#fff59d'/><circle cx='76' cy='100' r='16' fill='#fff59d' opacity='.35'/>`)
  };
  function ilusRegion(n) {                      // una escena distinta por región: cielo, ciudad, Chispa, jefe y mecánica
    const c = NIV[n - 1], h = c.h, j = JEFES[n - 1], a = ASPECTOS_JEFE[n - 1];
    const em = c.lava ? "🌋" : c.viento ? "💨" : c.osc ? "🔦" : c.plat ? "☁️" : c.gr ? "🌙" : "⭐";
    let ed = ""; for (let i = 0; i < 9; i++) { const bh = 30 + hr(i + n * 3) * 45; ed += `<rect x='${i * 38 - 6}' y='${112 - bh}' width='30' height='${bh + 30}' fill='hsl(${h},25%,14%)'/><rect x='${i * 38 + 2}' y='${118 - bh}' width='5' height='7' fill='#ffd54f' opacity='.7'/>`; }
    return svg("Escena de la región " + n + ": " + c.n,
      `<defs><linearGradient id='g${n}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='hsl(${h},50%,26%)'/><stop offset='1' stop-color='hsl(${h},55%,60%)'/></linearGradient></defs>
       <rect width='320' height='150' fill='url(#g${n})'/>${ed}<path d='M0 118 Q80 98 160 116 T320 110 V150 H0Z' fill='hsl(${h},28%,15%)'/>
       <rect y='128' width='320' height='22' fill='#262a3d'/>${robot(40, 88)}
       <g transform='translate(238 ${128 - j.h * 0.6}) scale(${j.w * 0.006} ${j.h * 0.006})'>
         <polygon points='${a.puntos.map(p => p.join(",")).join(" ")}' fill='${j.col}' stroke='#91a4b8' stroke-width='3'/>
         <circle cx='${a.ojo[0]}' cy='${a.ojo[1]}' r='12' fill='${a.luz}'/><rect x='${a.ojo[0] - 2}' y='${a.ojo[1] - 8}' width='4' height='16' fill='#160817'/>
       </g>
       <text x='14' y='34' font-size='24'>${em}</text>`);
  }
  const B = (a, t, c) => `<button data-a="${a}" class="${c || ""}">${t}</button>`;
  const estr = n => S.est[n] ? "★".repeat(S.est[n]) + "☆".repeat(3 - S.est[n]) : "";
  const parr = a => a.map(t => `<p>${t}</p>`).join("");
  const cabecera = (seccion, titulo, descripcion) => `<header class="ms-cabecera"><p class="ms-kicker">LUMEN // ${seccion}</p><h2>${titulo}</h2><p class="ms-descripcion">${descripcion}</p></header>`;
  const grupo = titulo => `<h3 class="ms-grupo">${titulo}</h3>`;
  const tarjeta = (icono, titulo, detalle, estado = "", clase = "") =>
    `<article class="ms-tarjeta ${clase}"><span class="ms-icono" aria-hidden="true">${icono}</span><div class="ms-texto"><strong>${titulo}</strong><span>${detalle}</span></div>${estado ? `<span class="ms-estado">${estado}</span>` : ""}</article>`;
  const opcion = (accion, icono, titulo, detalle, estado = "", seleccionada = false, seleccionable = false) =>
    `<button data-a="${accion}" class="ms-opcion${seleccionada ? " seleccionada" : ""}"${seleccionable ? ` aria-pressed="${seleccionada}"` : ""}><span class="ms-icono" aria-hidden="true">${icono}</span><span class="ms-texto"><strong>${titulo}</strong><span>${detalle}</span></span>${estado ? `<span class="ms-estado">${estado}</span>` : ""}</button>`;
  const opcionesColores = () => SKINS.map((k, i) => opcion("k" + i, `<span class="ms-color" style="background:${k.b}"></span>`, k.n,
    S.skin === i ? "En uso" : S.skins.includes(i) ? "Disponible" : "Desbloquear",
    S.skin === i ? "ACTIVO" : S.skins.includes(i) ? "" : k.c + " ●", S.skin === i, true)).join("");
  const volver = () => B("volver", "← Volver", "ms-volver");

  function vista(v, d) {
    d = d || {}; menu.hidden = false; let h = "";
    const claveVista = v === "principal" && modo === "pausa" ? "pausa" : v;
    const cambioVista = claveVista !== vistaActual;
    vistaActual = claveVista;
    cont.className = v === "principal" ? (modo !== "pausa" ? "caja menu-principal" : "caja") : "caja menu-secundario";
    if (v === "principal") {
      if (modo === "pausa") {
        h = "<h2>Chispa y el Núcleo Solar</h2>" + (tutorial >= 0
          ? B("seguir", "▶ Seguir práctica", "pri") + B("opc", "Opciones") + B("menu", "Salir de la práctica")
          : B("seguir", "▶ Seguir", "pri") + B("reiniciar", supervivencia ? "↻ Reiniciar supervivencia" : "↻ Reiniciar región") + B("reg", "Regiones") + B("opc", "Opciones") + B("tienda", "🛒 Tienda") + B("log", "Logros") + B("guardar", "💾 Guardar") + B("menu", "Salir al menú"));
      } else {
        h = `<div class="mp-portada">
          <div class="mp-cabecera"><span>LUMEN <b>//</b> ARCADE</span><span class="mp-estado">● SISTEMA ACTIVO</span></div>
          <div class="mp-hero">
            <div class="mp-titulos"><p class="mp-kicker">UNA MISIÓN DE LUZ</p><h2>Chispa y el Núcleo Solar</h2><p class="mp-descripcion">La ciudad espera a su guardiana.</p></div>
            <svg class="mp-ilustracion" viewBox="0 0 120 130" aria-hidden="true">
              <circle cx="60" cy="61" r="52" fill="none" stroke="#50eaf4" stroke-opacity=".25"/>
              <circle cx="60" cy="61" r="43" fill="none" stroke="#ff73d1" stroke-opacity=".45" stroke-dasharray="4 5"/>
              <path d="M25 112h70M35 119h50" stroke="#55eaf4" stroke-opacity=".45"/>
              <path d="M58 25v-9" stroke="#8df8ff" stroke-width="3"/><circle cx="58" cy="13" r="4" fill="#ffdb71"/>
              <rect x="36" y="29" width="46" height="32" rx="8" fill="#7fe1f5" stroke="#d4ffff" stroke-width="2"/>
              <rect x="45" y="37" width="31" height="15" rx="4" fill="#172942"/><rect x="58" y="41" width="12" height="6" rx="2" fill="#aafcff"/>
              <rect x="33" y="63" width="49" height="29" rx="6" fill="#39aaca" stroke="#85edfa" stroke-width="2"/>
              <rect x="48" y="70" width="19" height="14" rx="3" fill="#193548"/><circle cx="57.5" cy="77" r="4" fill="#ffdc72"/>
              <rect x="27" y="68" width="7" height="16" rx="2" fill="#293d56"/><rect x="80" y="69" width="22" height="9" rx="3" fill="#34465e"/>
              <rect x="98" y="71" width="5" height="5" fill="#ff74cc"/>
              <rect x="40" y="91" width="12" height="17" rx="3" fill="#34465e"/><rect x="63" y="91" width="12" height="17" rx="3" fill="#34465e"/>
              <path d="M40 104h12M63 104h12" stroke="#ff74cc" stroke-width="2"/>
            </svg>
          </div>
          <div class="mp-franja"><span>10 REGIONES</span><span>◆</span><span>UN DESTINO</span></div>
        </div>
        <div class="mp-panel">` +
          B("jugar", S.intro ? "▶ Continuar · región " + S.niv : "▶ Iniciar aventura", "mp-jugar") +
          `<div class="mp-rapido">` + B("reg", "🗺️ Regiones") + B("practica", "🎮 Practicar controles") + `</div>
          <p class="mp-seccion">CENTRO DE CONTROL <span>// LUMEN</span></p>
          <div class="mp-cuadricula">` +
          B("tienda", "🛒 Tienda") + B("companeros", "🤖 Compañeros") +
          B("secretos", "📜 Secretos y misiones") + B("log", "🏆 Logros") +
          B("hist", "📖 Historia") + B("opc", "⚙️ Opciones") + B("personalizar", "✨ Personalizar") + B("supervivencia", "🔥 Supervivencia") + B("habilidades", "⚡ Poderes de jefes") +
          `</div>` + B("guardar", "💾 Guardar progreso", "mp-guardar") + `</div>`;
      }
    } else if (v === "reg") {
      h = cabecera("MAPA DE LUMEN", "Regiones", "Elige tu próximo destino y recupera la luz.") +
        `<div class="ms-resumen"><span>RUTA DESBLOQUEADA</span><strong>${S.des} / 10</strong></div>` +
        `<div class="ms-regiones">` + NIV.map((n, i) => {
          const bloqueada = i + 1 > S.des;
          return `<button data-a="n${i + 1}" class="ms-region" title="${n.n}" ${bloqueada ? "disabled" : ""}><span class="ms-region-num">${String(i + 1).padStart(2, "0")}</span><span class="ms-region-nombre">${n.n}</span><span class="ms-region-estrellas">${bloqueada ? "🔒 Bloqueada" : estr(i + 1) || "Disponible"}</span></button>`;
        }).join("") + "</div>" + volver();
    } else if (v === "tienda") {
      h = cabecera("SUMINISTROS", "Tienda", "Equipa a Chispa para iluminar el camino.") +
        `<div class="ms-resumen"><span>ORBES DE LUZ</span><strong>● ${S.orbes}</strong></div>` + grupo("Mejoras") +
        `<div class="ms-lista">` + MEJ.map((m, i) => opcion("m" + i, ["♥", "▣", "⚡"][i], m.n, `Nivel ${S.mej[i]} / ${m.max}`, S.mej[i] >= m.max ? "MÁXIMO" : m.c * (S.mej[i] + 1) + " ●")).join("") + "</div>" +
        grupo("Aspectos de Chispa") + `<div class="ms-lista ms-dos-columnas">` +
        opcionesColores() + "</div>" + volver();
    } else if (v === "escena") {
      const n = NIV[esc - 1], anterior = esc === 1 ? 10 : esc - 1;
      h = cabecera("DESTINO " + String(esc).padStart(2, "0"), n.n, n.e) + ilusRegion(esc) +
        `<div class="ms-lista">` + tarjeta("◆", "Reto", n.r + " El orden y el ritmo de los obstáculos cambian en cada intento, con tramos de descanso.") +
        tarjeta("◎", "Enemigos", "Dispara al ojo marcado de los jefes; los saltos no los dañan. Cae sobre bichos, drones y torretas para derrotarlos.") +
        tarjeta("◈", "Mecanismo regional", ENCUENTROS[esc - 1].n + ": usa " + ARMAS[esc - 1].n + " contra los núcleos iluminados. Si se agota, recoge otra recarga junto al mecanismo. Para bajar de una plataforma durante el encuentro, agáchate y pulsa SALTAR. Al terminar vuelves al cañón básico; usa ARMA o C para recuperar el especial.") +
        tarjeta("◈", "Exploración", "Los enemigos con un aro violeta roban luz: elimínalos para recuperarla. Cada región tiene varias rutas altas, cortas o largas, con plataformas y premios que cambian entre intentos; la ruta baja es más segura.") +
        tarjeta("⚡", "Poder", S.jefesVencidos.includes(anterior) ? "Poder inicial durante 20 segundos: " + PODERES_JEFE[anterior - 1] + " (" + EFECTOS_JEFE[anterior - 1] + ")." : "Derrota al jefe anterior para desbloquear su poder temporal en esta región.") +
        tarjeta("🔧", "Estaciones y secretos", "Acércate a las estaciones para reparar puentes o desactivar trampas. Busca la pieza de historia en una plataforma.") +
        tarjeta("🎯", "Misión opcional", misionTexto(esc), S.misiones.includes(esc) ? "✅ Completada" : "15 ●") +
        tarjeta("✦", "Desafío adicional", desafioRegion(esc).texto, S.desafios.includes(esc) ? "✅ Completado" : "10 ●") +
        "</div>" + B("adelante", "¡Adelante!", "pri") + volver();
    } else if (v === "opc") {
      h = cabecera("SISTEMA", "Opciones", "Ajusta tu experiencia de juego.") + grupo("Partida") +
        `<div class="ms-lista">` + opcion("dif", "◆", "Dificultad", DIF[S.dif].l + " vidas", DIF[S.dif].n) + "</div>" +
        grupo("Audio y respuesta") + `<div class="ms-lista">` +
        opcion("son", "♪", "Sonido", "Efectos del juego", S.son ? "SÍ" : "NO") +
        opcion("mus", "♫", "Música", "Banda sonora dinámica", S.mus ? "SÍ" : "NO") +
        opcion("vib", "◈", "Vibración", "Respuesta del dispositivo", S.vib ? "SÍ" : "NO") + "</div>" +
        grupo("Controles") + `<div class="ms-lista">` +
        opcion("ctltam", "⬡", "Tamaño", "Tamaño de controles", ["Pequeño", "Mediano", "Grande"][S.ctlTam]) +
        opcion("ctlpos", "↕", "Posición", "Posición de controles", ["Arriba", "Centro", "Abajo"][S.ctlPos]) + "</div>" +
        `<p class="ms-nota">La dificultad se aplica al comenzar o reiniciar una partida. Ajusta el tamaño y la altura de los controles según tu comodidad.</p>` + B("guardar", "💾 Guardar progreso") + volver();
    } else if (v === "companeros") {
      h = cabecera("ALIADOS", "Compañeros", "Una pequeña ayuda para una gran misión.") +
        `<div class="ms-resumen"><span>PIEZAS DE HISTORIA</span><strong>${S.secretos.length} / 10</strong></div><p class="ms-nota">Su habilidad se activa al comenzar un intento.</p>` +
        `<div class="ms-lista">` + COMPANEROS.map((c, i) => opcion("c" + i, ["◇", "🧲", "🛡️"][i], c.n, c.desc,
          S.secretos.length < c.requiere ? "🔒 " + c.requiere + " piezas" : S.companero === i ? "ACTIVO" : "DISPONIBLE", S.companero === i, true)).join("") + "</div>" + volver();
    } else if (v === "personalizar") {
      const estado = (i, elegido) => S.des < REQUISITOS_PERSONALIZACION[i] ? "🔒 Región " + REQUISITOS_PERSONALIZACION[i] : elegido === i ? "ACTIVO" : "DISPONIBLE";
      h = cabecera("TALLER DE CHISPA", "Personalizar a Chispa", "Compra colores con orbes y desbloquea accesorios y estelas al llegar a nuevas regiones.") +
        `<div class="ms-resumen"><span>ORBES DE LUZ</span><strong>● ${S.orbes}</strong></div>` +
        grupo("Colores") + `<div class="ms-lista ms-dos-columnas">` + opcionesColores() + "</div>" +
        grupo("Accesorios") + `<div class="ms-lista ms-dos-columnas">` +
        ACCESORIOS.map((nombre, i) => opcion("ac" + i, ["◇", "★", "◉", "♛", "⚡", "☾"][i], nombre, "Accesorio", estado(i, S.accesorio), S.accesorio === i, true)).join("") +
        "</div>" + grupo("Estelas") + `<div class="ms-lista ms-dos-columnas">` +
        ESTELAS.map((nombre, i) => opcion("es" + i, ["◇", "✦", "✦", "✦", "✦", "✦"][i], nombre, "Estela", estado(i, S.estela), S.estela === i, true)).join("") + "</div>" + volver();
    } else if (v === "habilidades") {
      h = cabecera("ARCHIVO DE ENERGÍA", "Poderes de jefes", "Cada victoria deja una chispa de poder.") +
        `<p class="ms-nota">Derrota al jefe final de cada región para activar su poder automáticamente durante los primeros 20 segundos de la siguiente. El poder del último jefe se usa al repetir la región 1.</p>` +
        `<div class="ms-lista">` + PODERES_JEFE.map((nombre, i) => tarjeta(S.jefesVencidos.includes(i + 1) ? "⚡" : "🔒", nombre,
          EFECTOS_JEFE[i] + " · región " + (i === 9 ? 1 : i + 2), S.jefesVencidos.includes(i + 1) ? "ACTIVO" : "BLOQUEADO", S.jefesVencidos.includes(i + 1) ? "completada" : "bloqueada")).join("") + "</div>" + volver();
    } else if (v === "supervivencia") {
      h = cabecera("MODO ESPECIAL", "Supervivencia", "¿Cuánto tiempo puede resistir Chispa?") +
        `<div class="ms-resumen"><span>RÉCORD PERSONAL</span><strong>Récord: ${Math.floor(S.recordSupervivencia)} segundos</strong></div><p class="ms-nota">Resiste el mayor tiempo posible: el escenario avanza automáticamente, la velocidad aumenta y aparecen obstáculos de distintas regiones. El tiempo se detiene al pausar o si el juego se interrumpe. Al perder o salir se guardan el récord y los orbes. No cambia las regiones ni las estrellas de campaña; los orbes y logros sí cuentan.</p>` + B("iniciarSupervivencia", "▶ Comenzar", "pri") + volver();
    } else if (v === "supervivenciafin") {
      h = `<h2>Fin de supervivencia</h2><p>Tiempo: ${d.tiempo} segundos · Récord: ${Math.floor(S.recordSupervivencia)} segundos.</p>` + B("iniciarSupervivencia", "↻ Reintentar", "pri") + B("menu", "Menú");
    } else if (v === "secretos") {
      h = cabecera("ARCHIVO DE LUMEN", "Secretos y misiones", "Cada región guarda una historia, una misión y un desafío adicional.") +
        `<div class="ms-resumen"><span>PIEZAS ${S.secretos.length} / 10</span><strong>MISIONES ${S.misiones.length} / 10</strong></div>` +
        `<p class="ms-nota">Desafíos adicionales: ${S.desafios.length} / 10. Cada misión concede 15 orbes y cada desafío 10, una sola vez al completar la región. Cada 5 enemigos seguidos sin recibir daño consigues 3 orbes extra.</p><div class="ms-lista">` +
        NIV.map((n, i) => tarjeta(String(i + 1).padStart(2, "0"), n.n,
          (S.secretos.includes(i + 1) ? HISTORIA_SECRETA[i] : "🔒 Pieza de historia sin encontrar.") + "<br>" +
          (S.misiones.includes(i + 1) ? "✅ " : "🎯 ") + misionTexto(i + 1) + "<br>" +
          (S.desafios.includes(i + 1) ? "✅ " : "✦ ") + desafioRegion(i + 1).texto)).join("") + "</div>" + volver();
    } else if (v === "tutorialfin") {
      h = "<h2>¡Práctica completada!</h2><p>Usa ◀ ▶ o A / D para moverte. Combina movimiento, saltos, agacharte y disparar. Puedes repetir la práctica desde el menú.</p>" + B("menu", "Volver al menú", "pri");
    } else if (v === "log") {
      h = cabecera("REGISTRO DE HAZAÑAS", "Logros", "Cada paso de Chispa deja huella en Lumen.") +
        `<div class="ms-resumen"><span>LOGROS CONSEGUIDOS</span><strong>${S.log.length} / ${Object.keys(LOG).length}</strong></div><div class="ms-lista">` +
        Object.keys(LOG).map(id => tarjeta(S.log.includes(id) ? "🏆" : "🔒", LOG[id][0], LOG[id][1], S.log.includes(id) ? "CONSEGUIDO" : "PENDIENTE", S.log.includes(id) ? "completada" : "bloqueada")).join("") + "</div>" + volver();
    } else if (v === "historia") {
      h = cabecera("LA HISTORIA", "Chispa y el Núcleo Solar", "Una guardiana. Una ciudad. Una última luz.") + ILU.intro +
        `<div class="ms-historia">` + parr(INTRO) + "</div>" + B("comenzar", "Comenzar la aventura", "pri");
    } else if (v === "res") {
      h = d.gana ? `<h2>¡Región superada!</h2><p class='est'>${"★".repeat(d.e)}${"☆".repeat(3 - d.e)}</p>` + (d.desafioLogrado ? "<p>✦ Desafío completado: +10 orbes.</p>" : "") + (nivel < 10 ? B("sig", "Siguiente región", "pri") : "") + B("reiniciar", "Repetir") + B("menu", "Menú")
        : "<h2>Chispa se apagó…</h2><p>No te rindas: cada intento te enseña el camino.</p>" + B("reiniciar", "Reintentar", "pri") + B("menu", "Menú");
    } else if (v === "final") {
      h = ILU.final + "<h2>La luz volvió</h2>" + parr(FINAL) + `<p class='est'>${estr(10)}</p>` + (d.desafioLogrado ? "<p>✦ Desafío completado: +10 orbes.</p>" : "") + B("menu", "Volver al menú", "pri");
    }
    if (errorCarga && v === "principal") h = `<p class="ms-nota ms-error" role="alert">No se pudo leer el progreso. Para proteger el guardado existente, esta sesión no se guardará. Recarga el juego para volver a intentarlo.</p>` + h;
    cont.innerHTML = h;
    if (cambioVista) { cont.scrollTop = 0; menu.scrollTop = 0; }
  }
  function escena(n) { esc = n; vista("escena"); }

  function acc(a) {
    if (a === "seguir") { menu.hidden = true; modo = "jugando"; t0 = performance.now(); }
    else if (a === "jugar") { if (!S.intro) { S.intro = 1; guardar(); vista("historia"); } else escena(S.niv); }
    else if (a === "comenzar") escena(S.niv);
    else if (a === "hist") vista("historia");
    else if (a === "reg" || a === "opc" || a === "log" || a === "companeros" || a === "secretos" || a === "personalizar" || a === "habilidades" || a === "supervivencia") vista(a);
    else if (a === "volver") vista("principal");
    else if (a === "menu") {
      if (supervivencia && modo === "pausa" && !guardarSupervivencia()) toast("No se pudo guardar el récord ni los orbes de supervivencia");
      modo = "menu"; tutorial = -1; limpiarControles(); vista("principal");
    }
    else if (a === "practica") { const previo = S.niv; empezar(1, false, true); S.niv = previo; tutorial = 0; }
    else if (/^n\d+$/.test(a)) { const n = +a.slice(1); if (n <= S.des) escena(n); }
    else if (a === "adelante") empezar(esc);
    else if (a === "reiniciar") empezar(nivel, supervivencia);
    else if (a === "iniciarSupervivencia") empezar(1, true);
    else if (a === "sig") escena(nivel + 1);
    else if (a === "dif") {
      const anterior = S.dif; S.dif = (S.dif + 1) % 3;
      if (!guardar()) { S.dif = anterior; toast("No se pudo guardar la dificultad"); }
      vista("opc");
    }
    else if (a === "ctltam" || a === "ctlpos") {
      if (a === "ctltam") S.ctlTam = (S.ctlTam + 1) % 3; else S.ctlPos = (S.ctlPos + 1) % 3;
      aplicarControles(); if (!guardar()) toast("No se pudieron guardar los controles"); vista("opc");
    }
    else if (/^c[0-2]$/.test(a)) {
      const i = +a[1];
      if (S.secretos.length < COMPANEROS[i].requiere) toast("Necesitas " + COMPANEROS[i].requiere + " piezas de historia");
      else { S.companero = i; if (!guardar()) toast("No se pudo guardar el compañero"); vista("companeros"); }
    }
    else if (/^(ac|es)[0-5]$/.test(a)) {
      const i = +a[2], requerido = REQUISITOS_PERSONALIZACION[i];
      if (S.des < requerido) toast("Desbloquea la región " + requerido);
      else {
        const anterior = a.startsWith("ac") ? S.accesorio : S.estela;
        if (a.startsWith("ac")) S.accesorio = i; else S.estela = i;
        if (!guardar()) {
          if (a.startsWith("ac")) S.accesorio = anterior; else S.estela = anterior;
          toast("No se pudo guardar la personalización");
        }
        vista("personalizar");
      }
    }
    else if (a === "mus" || a === "son" || a === "vib") {
      S[a] = !S[a];
      if (!guardar()) { S[a] = !S[a]; toast("No se pudo guardar la opción"); }
      vista("opc");
    }
    else if (a === "tienda") vista("tienda");
    else if (/^m\d$/.test(a)) comprar(+a[1], 0);
    else if (/^k[0-5]$/.test(a)) comprar(+a[1], 1, vistaActual === "personalizar" ? "personalizar" : "tienda");
    else if (a === "guardar") toast(guardar() ? "💾 Progreso guardado" : "No se pudo guardar en este navegador");
  }
  cont.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) { b.blur(); acc(b.dataset.a); } });

  // ---------- 8. CONTROLES ----------
  const entradas = { izquierda: new Set(), derecha: new Set(), salto: new Set(), disparo: new Set(), agachar: new Set() };
  function actualizarControles() {
    izquierda = entradas.izquierda.size > 0; derecha = entradas.derecha.size > 0;
    sost = entradas.salto.size > 0; disp = entradas.disparo.size > 0; agacha = entradas.agachar.size > 0;
  }
  function limpiarControles() {
    Object.values(entradas).forEach(e => e.clear());
    origenDisparo.forEach(origen => clearTimeout(origen.temporizador));
    origenDisparo.clear();
    actualizarControles(); sp = 0; holdT = 0; corre = false; disparoPendiente = false;
  }
  function alternar() {
    if (modo === "jugando") { modo = "pausa"; limpiarControles(); vista("principal"); }
    else if (modo === "pausa") { menu.hidden = true; modo = "jugando"; t0 = performance.now(); }
  }
  function boton(el, accion) {
    el.addEventListener("pointerdown", e => {
      if (modo !== "jugando" || vertical) return;
      e.preventDefault();
      const id = "p" + e.pointerId;
      if (accion === "disparo") {
        const origen = { y: e.clientY, estado: "pendiente", disparado: false, temporizador: null };
        origen.temporizador = setTimeout(() => {
          if (origenDisparo.get(e.pointerId) !== origen || origen.estado !== "pendiente") return;
          origen.estado = "disparando"; entradas.disparo.add(id); actualizarControles();
        }, 250);
        origenDisparo.set(e.pointerId, origen);
        if (e.isTrusted && el.setPointerCapture) el.setPointerCapture(e.pointerId);
      } else entradas[accion].add(id);
      if (accion === "salto") sp = 0.12;
      actualizarControles();
    });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, e => {
      const id = "p" + e.pointerId;
      if (accion === "disparo") {
        const origen = origenDisparo.get(e.pointerId);
        if (origen) {
          clearTimeout(origen.temporizador);
          if (ev === "pointerup" && origen.estado !== "agachando" && !origen.disparado) disparoPendiente = true;
          origenDisparo.delete(e.pointerId);
        }
        entradas.agachar.delete(id);
      }
      entradas[accion].delete(id);
      actualizarControles();
    }));
  }
  boton($("bIzq"), "izquierda");
  boton($("bDer"), "derecha");
  boton($("bSalto"), "salto");
  boton($("bDisp"), "disparo");
  $("bCambioArma").addEventListener("click", () => { if (modo === "jugando" && !vertical) cambiarArma(); });
  $("bMenu").addEventListener("click", alternar);
  const origenDisparo = new Map();
  $("bDisp").addEventListener("pointermove", e => {
    const origen = origenDisparo.get(e.pointerId);
    if (origen && e.clientY - origen.y > 26) {
      clearTimeout(origen.temporizador); origen.estado = "agachando";
      entradas.disparo.delete("p" + e.pointerId);
      entradas.agachar.add("p" + e.pointerId); actualizarControles();
    }
  });
  const teclas = { arrowleft: "izquierda", a: "izquierda", arrowright: "derecha", d: "derecha",
    arrowup: "salto", z: "salto", " ": "salto", x: "disparo", arrowdown: "agachar", s: "agachar" };
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (vertical) return;
    if (k === "p" || k === "escape") { if (!e.repeat) alternar(); return; }
    if (modo !== "jugando") return;
    if (k === "c") { e.preventDefault(); if (!e.repeat) cambiarArma(); return; }
    const accion = teclas[k];
    if (accion) {
      e.preventDefault(); entradas[accion].add("k" + k);
      if (accion === "salto" && !e.repeat) sp = 0.12;
      if (accion === "disparo" && !e.repeat) disparoPendiente = true;
      actualizarControles();
    }
  });
  addEventListener("keyup", e => {
    const k = e.key.toLowerCase(), accion = teclas[k];
    if (accion) { entradas[accion].delete("k" + k); actualizarControles(); }
  });
  addEventListener("blur", () => { if (modo === "jugando") alternar(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && modo === "jugando") alternar(); });

  function bucle(t) {
    const transcurrido = Math.max(0, (t - t0) / 1000), dt = transcurrido > 1 ? 0 : transcurrido; t0 = t;
    flash = Math.max(0, flash - dt); sac = Math.max(0, sac - dt);
    if (modo === "jugando" && !vertical) {
      if (transcurrido > 1) {
        alternar();
        toast("Partida pausada por una interrupción");
      } else {
        let restante = transcurrido;
        while (restante > 1e-9 && modo === "jugando") {
          const paso = Math.min(0.016, restante);
          if (supervivencia) tiempoSupervivencia += paso;
          act(paso);
          restante -= paso;
        }
      }
    }
    dib(); requestAnimationFrame(bucle);
  }
  // Adapta el escenario a la forma de la pantalla: más alto en vertical, más ancho en horizontal
  function alturaRuta(suelo, paso) { return 80 + paso * Math.max(0, Math.min(200, suelo - 110) - 80) / 4; }
  function ajustar() {
    const ancho = $("juego").clientWidth || innerWidth, alto = $("juego").clientHeight || innerHeight, vert = alto >= ancho;
    $("orientacion").hidden = !vert;
    if (vert && !vertical) limpiarControles();
    if (!vert && vertical) t0 = performance.now();
    vertical = vert;
    const nueva = Math.round(Math.max(288, vert ? W * alto / ancho : Math.min(400, W * alto / ancho)));
    const escala = vert ? ancho / W : Math.min(ancho / W, alto / nueva);
    hudX = vert ? 10 : Math.max(10, Math.ceil((64 - (ancho - W * escala) / 2) / escala));
    const margen = Math.min(72, Math.max(60, ancho * 0.17)) + parseFloat(getComputedStyle($("ctl")).paddingBottom) + 6;
    const borde = vert ? 0 : (alto - nueva * escala) / 2;
    const nuevoSuelo = Math.max(160, Math.min(nueva - 70, Math.floor((alto - margen - borde) / escala)));
    const resolucion = Math.max(1, Math.min(3, escala * (window.devicePixelRatio || 1),
      Math.sqrt(4000000 / (W * nueva)), 4096 / Math.max(W, nueva)));
    const anchoLienzo = Math.round(W * resolucion), altoLienzo = Math.round(nueva * resolucion);
    if (cv.width !== anchoLienzo || cv.height !== altoLienzo) {
      cv.width = anchoLienzo; cv.height = altoLienzo;
      ctx.setTransform(anchoLienzo / W, 0, 0, altoLienzo / nueva, 0, 0);
      ctx.imageSmoothingEnabled = false;
    }
    if (nueva === H && nuevoSuelo === SUELO) return;
    const d = nuevoSuelo - SUELO;             // todo lo que ya existe se mueve junto con el suelo
    const apoyo = enS && plats.find(p => p.pasoAlta !== undefined && Math.abs(py + PH - p.y) < 3 && px + PW > p.x && px < p.x + p.w);
    const desplazar = o => { o.y += d + (o.pasoAlta === undefined ? 0 : alturaRuta(SUELO, o.pasoAlta) - alturaRuta(nuevoSuelo, o.pasoAlta)); };
    py += d + (apoyo ? alturaRuta(SUELO, apoyo.pasoAlta) - alturaRuta(nuevoSuelo, apoyo.pasoAlta) : 0);
    if (py < 0) { py = 0; vy = Math.max(0, vy); }
    obs.forEach(o => {
      const yAnterior = o.y;
      desplazar(o);
      if (o.base !== undefined) o.base += d;
      if (o.baseVuelo !== undefined) o.baseVuelo += o.y - yAnterior;
    });
    mon.forEach(desplazar); plats.forEach(desplazar);
    armas.forEach(desplazar); poderes.forEach(desplazar);
    if (secreto) secreto.y += d;
    bal.forEach(b => { b.y += d; }); balE.forEach(b => { b.y += d; }); if (jefe) jefe.y += d; if (derrotaJefe) derrotaJefe.y += d;
    H = nueva; SUELO = nuevoSuelo;
  }
  addEventListener("resize", ajustar);
  addEventListener("orientationchange", () => setTimeout(ajustar, 200));
  ajustar();
  aplicarControles();
  requestAnimationFrame(bucle);
  function prepararJuego() {
    setTimeout(() => {
      $("juego").hidden = false;
      ajustar();
      vista("principal");
      $("carga").hidden = true;
    }, 1400);
  }
  if (document.readyState === "complete") prepararJuego();
  else addEventListener("load", prepararJuego, { once: true });
