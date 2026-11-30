  // ---------- 1. DATOS: LAS 10 REGIONES ----------
  // v = velocidad, g = segundos entre obstáculos, t = tipos de enemigos, h = tono del cielo, gr = gravedad
  const NIV = [
    { n: "Calles Apagadas", v: 220, g: 2.2, t: ["pico"], h: 225, e: "Las farolas de Lumen se han apagado. Chispa sale de su taller con su cañón de luz.", r: "Salta los pinchos con el botón izquierdo." },
    { n: "Mercado Oscuro", v: 235, g: 2.0, t: ["pico", "bicho"], h: 265, osc: 300, e: "Los puestos están vacíos y unos bichos de metal merodean entre las sombras.", r: "Dispara a los bichos con el botón derecho. Recoge el arma del suelo: cada región tiene la suya. Está oscuro: solo ves lo que queda cerca." },
    { n: "Puente Roto", v: 245, g: 2.0, t: ["pico", "hueco", "bicho"], h: 195, viento: 1, e: "El puente sobre el río quedó partido en pedazos.", r: "Salta los huecos antes de caer. El viento acelera y frena el paso." },
    { n: "Cielo de Drones", v: 255, g: 1.9, t: ["dron", "bicho", "pico"], h: 330, plat: 1, e: "Drones vigilantes patrullan a la altura de tu cabeza.", r: "Derríbalos, también en el aire. Aterriza sobre las plataformas flotantes." },
    { n: "Almacén", v: 260, g: 1.9, t: ["caja", "pico", "bicho", "dron"], h: 28, e: "Cajas apiladas bloquean el paso.", r: "Las cajas se rompen con 2 disparos, o sáltalas." },
    { n: "Luna de Neón", v: 290, g: 1.9, gr: 1150, t: ["bicho", "dron", "hueco", "caja"], h: 285, e: "Una anomalía debilita la gravedad: cada salto es larguísimo.", r: "Controla tus saltos con poca gravedad." },
    { n: "Torres de Vigilancia", v: 270, g: 1.8, t: ["torreta", "pico", "dron"], h: 160, osc: 230, e: "Las torretas disparan a ras del suelo.", r: "Salta sus disparos o destrúyelas. De noche, solo ves cerca." },
    { n: "Fábrica", v: 290, g: 1.7, t: ["caja", "torreta", "bicho", "hueco"], h: 18, lava: 1, e: "Las máquinas trabajan sin descanso y el ritmo se acelera.", r: "Combina saltos y disparos sin parar. Los charcos de lava queman." },
    { n: "Zona Roja", v: 315, g: 1.55, t: ["pico", "hueco", "bicho", "dron", "caja", "torreta"], h: 0, viento: 1, lava: 1, e: "Todo el peligro de la ciudad junto, bajo un cielo rojo.", r: "Viento y lava a la vez. ¡Aguanta hasta la bandera!" },
    { n: "Núcleo Solar", v: 260, g: 1.7, jefe: true, t: ["dron", "bicho", "hueco"], h: 45, plat: 1, lava: 1, e: "En la cima de la torre, el Gran Apagón custodia el Núcleo Solar.", r: "Derrota al jefe. Esquiva sus disparos bajos y altos. Hay plataformas y lava en el camino." }
  ];
  const DIF = [{ n: "Fácil", l: 5, v: 0.88 }, { n: "Normal", l: 3, v: 1 }, { n: "Difícil", l: 2, v: 1.15 }];
  const INTRO = [
    "En la ciudad de Lumen, las luces nunca se apagaban… hasta la noche del Gran Apagón.",
    "Una máquina oscura robó el Núcleo Solar, el corazón de energía que iluminaba cada calle. Sin él, los drones patrullan y los bichos de metal reinan en las sombras.",
    "Chispa, un pequeño robot reparador con un cañón de luz, decidió recuperarlo. Tendrá que cruzar diez regiones hasta la cima de la torre.",
    "Botón izquierdo: saltar (dos toques: doble salto; mantenlo presionado: correr). Botón derecho: disparar. Desliza hacia abajo sobre DISPARAR (o usa ↓ / S) para agacharte. En cada región hay una bifurcación: ruta alta con premios, ruta baja más segura. Al final de cada región te espera un enemigo final: derrótalo y corre a la bandera. ¡Buena suerte!"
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
  let S = { des: 1, est: {}, log: [], armas: [], orbes: 0, mej: [0, 0, 0], skins: [0], skin: 0, mus: true, dif: 1, son: true, vib: true, niv: 1, intro: 0, kills: 0, coins: 0, jumps: 0 };
  try { Object.assign(S, JSON.parse(localStorage.getItem("chispa") || "{}")); } catch (e) {}
  S.armas = (S.armas || []).filter(x => typeof x === "number");
  function guardar() {
    try { localStorage.setItem("chispa", JSON.stringify(S)); return localStorage.getItem("chispa") !== null; }
    catch (e) { return false; }
  }
  const $ = id => document.getElementById(id);
  let tmr;
  function toast(t) { const e = $("toast"); e.textContent = t; e.hidden = false; clearTimeout(tmr); tmr = setTimeout(() => { e.hidden = true; }, 2800); }
  function logro(id) { if (S.log.includes(id)) return; S.log.push(id); guardar(); toast("🏆 Logro: " + LOG[id][0]); }

  // ---------- 3. SONIDO Y VIBRACIÓN ----------
  let ac;
  const SON = {
    salto: [[400, .07, "square"], [600, .07, "square"]], disp: [[900, .04, "square"]], doble: [[700, .05, "square"], [1000, .07, "square"]], poder: [[600, .07], [900, .07], [1200, .1]],
    boom: [[200, .06, "sawtooth"], [120, .1, "sawtooth"]], moneda: [[880, .06], [1320, .09]],
    dano: [[220, .12, "sawtooth"], [150, .2, "sawtooth"]], nivel: [[523, .12], [659, .12], [784, .12], [1047, .3]],
    perder: [[330, .18, "sawtooth"], [247, .18, "sawtooth"], [165, .35, "sawtooth"]]
  };
  const VIB = { salto: 8, doble: 8, disp: 5, boom: 15, moneda: 10, dano: [60, 30, 60], nivel: [30, 40, 60], perder: [100, 50, 150] };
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
  const cv = $("c"), ctx = cv.getContext("2d"), W = 640, PW = 26, PH = 34, px = 90;
  let H = 320, SUELO = 250;                     // se ajustan al tamaño de la pantalla (ver ajustar)
  let modo = "menu", nivel = 1, esc = 1, cfg = NIV[0], dist = 0, vel = 0, meta = 1, tt = 0, py = SUELO - PH, vy = 0, enS = true;
  let arma = null, mun = 0, armas = [], proxArma = 0;
  let ef = { e: false, i: 0, l: 0, s: 0 }, poderes = [], proxPoder = 0, agacha = false;   // objetos mágicos y agacharse
  let plats = [], proxPl = 0, miniHecho = false, forkHecho = false, forkHasta = 0, cartel = null;                                         // plataformas y mini jefe
  let flash = 0, sac = 0, congelar = 0, mt = 0, mp = 0;                                    // golpes visuales y música   // arma actual, munición y armas tiradas en el suelo
  let saltos = 0, sp = 0, disp = false, cd = 0, inv = 0, vidas = 3, obs = [], bal = [], balE = [], mon = [], part = [], prox = 0;
  let kills = 0, monSp = 0, monTom = 0, dano = false, jefe = null, bandera = null, sost = false, holdT = 0, corre = false;

  function empezar(n) {
    nivel = n; cfg = NIV[n - 1];
    const d = DIF[S.dif];
    vel = cfg.v * d.v; meta = cfg.v * (48 + 4 * n);        // el doble de largo que antes vidas = d.l + S.mej[0];
    dist = 0; tt = 0; py = SUELO - PH; vy = 0; enS = true; saltos = 0; sp = 0; cd = 0; inv = 0; arma = null; mun = 0; armas = []; proxArma = vel * 6;
    ef = { e: false, i: 0, l: 0, s: 0 }; poderes = []; proxPoder = vel * 12; agacha = false; flash = 0; sac = 0; congelar = 0; plats = []; proxPl = vel * 3; miniHecho = false; forkHecho = false; forkHasta = 0; cartel = null;
    obs = []; bal = []; balE = []; mon = []; part = []; prox = vel * 1.5;
    kills = 0; monSp = 0; monTom = 0; dano = false; jefe = null; bandera = null; holdT = 0; corre = false;
    S.niv = n; modo = "jugando"; $("menu").hidden = true;
  }

  const rc = (ax, ay, aw, ah, bx, by, bw, bh) => ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
  function chispas(x, y, c) {
    for (let i = 0; i < 8; i++) { const a = Math.random() * 6.3, v = 60 + Math.random() * 140;
      part.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, v: 0.45, c }); }
  }

  function aparecer(dx) {                         // crea un enemigo u obstáculo al borde derecho
    const t = cfg.t[Math.random() * cfg.t.length | 0], r = Math.random, x = W + 40 + (dx || 0);
    const o = { t, x, hp: 1, vx: 0, cd: 0.5 + r(), ph: r() * 6 };
    if (t === "pico") Object.assign(o, { y: SUELO - 24, w: 28, h: 24, hp: 99 });
    else if (t === "bicho") Object.assign(o, { y: SUELO - 22, w: 28, h: 22, vx: 20 + r() * 110, hop: r() < 0.35, base: SUELO - 22, t2: 0.5 + r(), vy2: 0 });
    else if (t === "dron") Object.assign(o, { y: SUELO - 130 + r() * 85, w: 34, h: 20, amp: 20 + r() * 55, fr: 2 + r() * 3, pica: r() < 0.3 });
    else if (t === "caja") Object.assign(o, { y: SUELO - 44, w: 30, h: 44, hp: 2 });
    else if (t === "torreta") Object.assign(o, { y: SUELO - 30, w: 28, h: 30, hp: 3 });
    else Object.assign(o, { y: SUELO, w: 110, h: 0, hp: 99, lava: !!cfg.lava });   // hueco en el suelo
    obs.push(o);
    if (r() < 0.5) { mon.push({ x: x + 170, y: SUELO - 130 + r() * 90 }); monSp++; }
  }

  function golpe() {
    if (inv > 0 || ef.s > 0) return;
    if (ef.e) { ef.e = false; inv = 1; flash = 0.15; son("poder"); toast("🛡️ ¡El escudo te protegió!"); return; }
    vidas--; inv = 1.3; dano = true; flash = 0.3; sac = 0.3; son("dano");
    if (vidas <= 0) fin(false);
  }

  function fin(gana) {
    modo = "fin"; let e = 0;
    if (gana) {
      e = 1 + (dano ? 0 : 1) + (monSp === 0 || monTom / monSp >= 0.7 ? 1 : 0);
      S.est[nivel] = Math.max(S.est[nivel] || 0, e);
      S.des = Math.max(S.des, Math.min(10, nivel + 1)); S.niv = Math.min(10, nivel + 1);
      if (nivel === 1) logro("primeros");
      if (!dano) logro("intocable");
      if (e === 3) logro("perfecta");
      if (nivel === 10) logro("heroe");
      son("nivel");
    } else son("perder");
    guardar();
    setTimeout(() => { modo = "menu"; vista(gana && nivel === 10 ? "final" : "res", { gana, e }); }, 700);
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
    { n: "Escopeta", ic: "💢", mun: 18, cd: 0.5, f: (x, y) => Array.from({ length: 5 }, () => ({ x, y, vx: 560 + Math.random() * 120, vy: Math.random() * 200 - 100, dm: 1, life: 0.4, c: "#ffcc80" })) },
    { n: "Teledirigido", ic: "🎯", mun: 20, cd: 0.3, f: (x, y) => [{ x, y, vx: 420, dm: 2, hom: 1, w: 12, h: 6, c: "#69f0ae" }] },
    { n: "Cañón Solar", ic: "☀️", mun: 12, cd: 0.5, f: (x, y) => [{ x, y, vx: 480, dm: 3, per: 1, hit: new Set(), w: 46, h: 30, c: "#ffd740" }] }
  ];
  function disparar() {
    const x = px + PW + 8, y = py + 15;
    if (!arma) { bal.push({ x, y, vx: 640, dm: 1 }); cd = 0.26 * (1 - 0.1 * S.mej[2]); }
    else {
      arma.f(x, y).forEach(b => bal.push(b)); cd = arma.cd * (1 - 0.1 * S.mej[2]); mun--;
      if (mun <= 0) { arma = null; toast("Sin munición: vuelves al cañón básico"); }
    }
    son("disp");
  }

  const MEJ = [{ n: "Vida extra", c: 30, max: 3 }, { n: "Más munición", c: 25, max: 4 }, { n: "Disparo rápido", c: 40, max: 3 }];
  const SKINS = [{ n: "Azul", b: "#4fc3f7", h: "#81d4fa", c: 0 }, { n: "Verde", b: "#66bb6a", h: "#a5d6a7", c: 20 },
                 { n: "Rosa", b: "#ec407a", h: "#f48fb1", c: 30 }, { n: "Dorado", b: "#ffca28", h: "#ffe082", c: 50 }];
  const PODER = [{ ic: "🛡️", n: "Escudo: bloquea un golpe" }, { ic: "🧲", n: "Imán: atrae los orbes" }, { ic: "⏳", n: "Tiempo lento" }, { ic: "⭐", n: "Invencible por 6 segundos" }];
  const DLG = ["Las luces se apagan… ¡y tú con ellas!", "¡Nadie cruza mis dominios!", "Este puente es mío.", "Mis drones te verán caer.",
               "¡Te aplastaré como a una lata!", "La gravedad me obedece.", "Nadie pasa mi vigilancia.", "Soy el motor de esta fábrica.",
               "Mi mirada apaga cualquier luz.", "El Núcleo Solar es mío. ¡Jamás lo tendrás!"];
  function comprar(i, tipo) {
    if (tipo === 0) {
      const m = MEJ[i], costo = m.c * (S.mej[i] + 1);
      if (S.mej[i] >= m.max) toast("Ya está al máximo");
      else if (S.orbes < costo) toast("Te faltan orbes de luz");
      else { S.orbes -= costo; S.mej[i]++; guardar(); }
    } else if (S.skins.includes(i)) { S.skin = i; guardar(); }
    else if (S.orbes < SKINS[i].c) toast("Te faltan orbes de luz");
    else { S.orbes -= SKINS[i].c; S.skins.push(i); S.skin = i; guardar(); }
    vista("tienda");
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
      if (jefe && i % 4 === 0) tono(raiz * 0.5, 0.2, "sawtooth", 0.05);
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
    const hp = Math.round((mini ? d.hp * 0.4 + 2 : d.hp) * [0.8, 1, 1.25][S.dif]);
    return { ...d, w, h, hp, hpMax: hp, mini, nom: mini ? "Vigía de " + cfg.n : d.n, x: W + 80, y: SUELO - h, cd: 2, n: 0, estado: "" };
  }
  function moverJefe(dt) {
    const j = jefe;
    if (j.estado !== "carga" && j.x > 500) j.x -= 120 * dt;          // entra a escena
    j.cd -= dt;
    if (j.pat === "tirador") {                                      // dispara bajo y alto, y suelta drones
      if (j.cd <= 0) {
        const alto = j.n++ % 2;
        balE.push({ x: j.x, y: alto ? SUELO - 85 : SUELO - 12, vx: -(260 + nivel * 12) });
        if (j.n % 4 === 0) obs.push({ t: "dron", x: W + 40, y: SUELO - 100, w: 34, h: 20, hp: 1, vx: 0, cd: 0, ph: 0 });
        j.cd = (1.5 - nivel * 0.05) * (0.7 + Math.random() * 0.6);
      }
    } else if (j.pat === "carga") {                                 // parpadea en rojo y embiste: ¡salta!
      if (j.estado === "carga") { j.x -= 520 * dt; if (j.x < -j.w - 20) { j.estado = ""; j.x = W + 60; j.cd = 2 + Math.random() * 2; } }
      else if (j.cd <= 0 && j.x <= 505) j.estado = "carga";
    } else {                                                        // vuela y dispara apuntando a Chispa
      j.y = SUELO - 150 + Math.sin(tt * 1.3) * 45;
      if (j.cd <= 0) {
        const dx = j.x - px, dy = py + PH / 2 - (j.y + j.h / 2);
        balE.push({ x: j.x, y: j.y + j.h / 2, vx: -260, vy: dy / (dx / 260) });
        j.cd = (1.3 - nivel * 0.05) * (0.7 + Math.random() * 0.6);
      }
    }
  }

  function matar(o) { o.dead = 1; kills++; S.kills++; if (S.kills === 50) logro("tirador"); chispas(o.x + o.w / 2, o.y + o.h / 2, "#ffb74d"); son("boom"); }
  function danar(o, dm) { if (o.hp > 50 || o.dead) return; o.hp -= dm; if (o.hp <= 0) matar(o); }
  function danarJefe(dm) {
    jefe.hp -= dm;
    if (jefe.hp <= 0) {                         // al caer el enemigo final aparece la bandera
      chispas(jefe.x + jefe.w / 2, jefe.y + jefe.h / 2, "#ffd54f"); chispas(jefe.x + jefe.w / 2, jefe.y + jefe.h / 2, "#ff5252");
      const mini = jefe.mini; jefe = null; balE = []; son("boom"); congelar = 0.2; sac = 0.5;
      if (mini) {                               // mini jefe: premio de orbes, arma y objeto mágico
        S.orbes += 5; monTom += 5; armas.push({ x: W + 20, y: SUELO - 22 }); poderes.push({ x: W + 90, y: SUELO - 80, t: Math.random() * 4 | 0 });
        toast("¡Vigía derrotado! +5 orbes y botín 🎁");
      } else { bandera = { x: W + 60 }; toast("¡Enemigo final derrotado! Corre a la bandera 🚩"); }
    }
  }
  function explotar(x, y) {                     // explosión del cohete: daña todo lo cercano
    son("boom"); for (let i = 0; i < 3; i++) chispas(x, y, i ? "#ffb74d" : "#fff176");
    obs.forEach(o => { if (o.hp <= 50 && !o.dead && Math.hypot(o.x + o.w / 2 - x, o.y + o.h / 2 - y) < 80) danar(o, 4); });
    if (jefe && jefe.hp > 0 && Math.hypot(jefe.x + jefe.w / 2 - x, jefe.y + jefe.h / 2 - y) < 120) danarJefe(4);
  }

  // ---------- 5. CADA CUADRO DEL JUEGO ----------
  function act(dt) {
    const g = cfg.gr || 1800;
    if (congelar > 0) { congelar -= dt; return; }                 // pausa breve al derrotar al jefe
    ef.i -= dt; ef.l -= dt; ef.s -= dt;
    if (S.mus && S.son) { mt += dt; if (mt >= Math.max(0.14, (0.26 - nivel * 0.012) * (jefe ? 0.8 : 1))) { mt = 0; nota(); } }
    holdT = sost ? holdT + dt : 0; corre = holdT > 0.3;          // mantener presionado el salto = correr
    const V = vel * (corre ? 1.5 : 1) * (ef.l > 0 ? 0.6 : 1) * (cfg.viento ? 1 + 0.3 * Math.sin(tt * 0.9) : 1);   // el viento acelera y frena
    if (corre && enS && Math.random() < 0.6) part.push({ x: px + 4, y: py + PH - 2, vx: -80 - Math.random() * 60, vy: -20 - Math.random() * 30, v: 0.3, c: "#cfd8dc" });
    dist += V * dt; tt += dt; sp -= dt; cd -= dt; inv -= dt;
    const hueco = obs.some(o => o.t === "hueco" && !o.lava && px + 8 > o.x && px + PW - 8 < o.x + o.w);
    if (sp > 0 && (enS || saltos < 2)) {          // salto normal, o doble salto si ya estás en el aire
      const doble = !enS;
      vy = doble ? -560 : -620; saltos = doble ? 2 : 1; enS = false; sp = 0; S.jumps++;
      if (doble) chispas(px + PW / 2, py + PH, "#80deea");
      son(doble ? "doble" : "salto");
      if (S.jumps === 150) logro("saltarin");
    }
    const antes = py + PH;
    vy += g * dt; py += vy * dt;
    const pl = vy >= 0 && plats.find(q => px + PW - 4 > q.x && px + 4 < q.x + q.w && antes <= q.y + 3 && py + PH >= q.y);
    if (pl) { py = pl.y - PH; vy = 0; enS = true; saltos = 0; if (pl.alta) logro("alta"); }          // aterriza sobre una plataforma
    else if (!hueco && py >= SUELO - PH && vy >= 0) { py = SUELO - PH; vy = 0; enS = true; saltos = 0; } else enS = false;
    if (py > H + 20) {                          // cayó por un hueco: pierde vida y vuelve al suelo
      obs = obs.filter(o => !(o.t === "hueco" && px + PW > o.x && px < o.x + o.w));
      py = SUELO - PH; vy = 0; golpe();
    }
    if (disp && cd <= 0 && bal.length < 16) disparar();

    if (!jefe && !bandera && dist >= prox && dist < meta - 250) {
      aparecer(); if (Math.random() < 0.25) aparecer(170);          // a veces vienen en pareja
      prox = dist + (dist < forkHasta ? 1.4 : 1) * Math.max(vel * 0.9, vel * cfg.g * (0.55 + Math.random() * 1.0));   // separación muy variable
    }
    if (dist >= proxPoder && (jefe || dist < meta - 250)) {          // objeto mágico flotando en el aire
      poderes.push({ x: W + 40, y: SUELO - 75 - Math.random() * 40, t: Math.random() * 4 | 0 });
      proxPoder = dist + vel * (14 + Math.random() * 8);
    }
    if (dist >= proxArma && (jefe || dist < meta - 350) && !obs.some(o => o.x > W - 90)) {   // aparece un arma en el suelo
      armas.push({ x: W + 40, y: SUELO - 22 });
      proxArma = dist + vel * (10 + Math.random() * 6);
    }
    if (!jefe && !bandera && !miniHecho && dist >= meta * 0.5) { miniHecho = true; jefe = nuevoJefe(true); toast("🗣️ ¡Alto ahí, Chispa! Soy el " + jefe.nom); }
    if (!jefe && !bandera && dist >= meta) { jefe = nuevoJefe(); toast("🗣️ " + jefe.nom + ": “" + DLG[nivel - 1] + "”"); }

    bal.forEach(b => {
      if (b.hom) {                              // teledirigido: se acerca al enemigo más cercano
        let t = null, bd = 1e9;
        for (const o of obs) if (o.hp <= 50 && o.x > b.x && o.x - b.x < bd) { bd = o.x - b.x; t = o; }
        if (jefe && jefe.x > b.x && jefe.x - b.x < bd) t = jefe;
        if (t) b.vy = Math.max(-260, Math.min(260, (t.y + t.h / 2 - b.y) * 4));
      }
      if (b.life !== undefined) b.life -= dt;
      b.x += b.vx * dt; b.y += (b.vy || 0) * dt;
    });
    bal = bal.filter(b => b.x < W + 20 && b.y > -20 && b.y < H + 20 && (b.life === undefined || b.life > 0));
    armas.forEach(a => { a.x -= V * dt; }); armas = armas.filter(a => a.x > -40);
    poderes.forEach(a => { a.x -= V * dt; }); poderes = poderes.filter(a => a.x > -40);
    plats.forEach(q => { q.x -= V * dt; }); plats = plats.filter(q => q.x > -q.w - 40);
    if (cartel) { cartel.x -= V * dt; if (cartel.x < -80) cartel = null; }
    if (!forkHecho && !jefe && !bandera && dist >= meta * 0.25) {     // bifurcación: ruta alta con premios / ruta baja más segura
      forkHecho = true; forkHasta = dist + 850; cartel = { x: W + 20 };
      let x = W + 140;
      for (let i = 0; i < 5; i++) {
        const y = SUELO - 80 - (i % 2) * 16;
        plats.push({ x, y, w: 100, alta: 1 });
        mon.push({ x: x + 30, y: y - 22 }, { x: x + 70, y: y - 22 }); monSp += 2;
        x += 160;
      }
      poderes.push({ x: x - 60, y: SUELO - 150, t: Math.random() * 4 | 0 });
      obs.push({ t: "dron", x: W + 380, y: SUELO - 130, w: 34, h: 20, hp: 1, vx: 0, cd: 0, ph: 1, amp: 25, fr: 2 },
               { t: "dron", x: W + 640, y: SUELO - 140, w: 34, h: 20, hp: 1, vx: 0, cd: 0, ph: 3, amp: 25, fr: 2 });
      toast("🔀 ¡Bifurcación! ⬆ Ruta alta: premios y drones · ⬇ Ruta baja: más segura");
    }
    if (cfg.plat && !jefe && !bandera && dist >= proxPl && dist < meta - 200) {      // plataformas flotantes con orbes encima
      const w = 90 + Math.random() * 60, y = SUELO - 70 - Math.random() * 50;
      plats.push({ x: W + 40, y, w }); mon.push({ x: W + 40 + w / 2, y: y - 22 }); monSp++;
      proxPl = dist + vel * (2.2 + Math.random() * 1.8);
    }
    balE.forEach(b => { b.x += b.vx * dt; b.y += (b.vy || 0) * dt; }); balE = balE.filter(b => b.x > -20 && b.y < H + 20);
    obs.forEach(o => {
      o.x -= (V + o.vx) * dt;
      if (o.t === "dron") {                     // vuelo ondulante; algunos se lanzan en picada
        o.y += Math.sin(tt * (o.fr || 3) + o.ph) * (o.amp || 40) * dt;
        if (o.pica && o.x < px + 320) o.y = Math.min(SUELO - 40, o.y + 170 * dt);
      }
      if (o.hop) {                              // algunos bichos saltan en momentos al azar
        o.t2 -= dt;
        if (o.t2 <= 0 && o.y >= o.base) { o.vy2 = -380; o.t2 = 0.8 + Math.random() * 1.4; }
        o.vy2 += 1500 * dt; o.y += o.vy2 * dt;
        if (o.y >= o.base) { o.y = o.base; o.vy2 = 0; }
      }
      if (o.t === "torreta") { o.cd -= dt; if (o.cd <= 0 && o.x < W - 30 && o.x > 160) { balE.push({ x: o.x, y: o.y + 10, vx: -(240 + Math.random() * 130) });
          if (Math.random() < 0.3) balE.push({ x: o.x + 40, y: o.y + 10, vx: -(240 + Math.random() * 130) });
          o.cd = 1 + Math.random() * 1.4; } }
    });
    obs = obs.filter(o => o.x > -130);
    mon.forEach(m => {
      m.x -= V * dt;
      if (ef.i > 0) {                           // imán: los orbes cercanos vuelan hacia Chispa
        const dx = px + 13 - m.x, dy = py + 17 - m.y, d = Math.hypot(dx, dy);
        if (d < 220 && d > 1) { m.x += dx / d * 300 * dt; m.y += dy / d * 300 * dt; }
      }
    }); mon = mon.filter(m => m.x > -20);
    if (jefe) moverJefe(dt);
    if (bandera) bandera.x -= V * dt;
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
      if (jefe && jefe.hp > 0 && !b.dead && !(b.hit && b.hit.has(jefe)) &&
          rc(b.x - bw / 2, b.y - bh / 2, bw, bh, jefe.x, jefe.y, jefe.w, jefe.h)) {
        chispas(b.x, b.y, "#ff5252");
        if (b.per) b.hit.add(jefe); else b.dead = 1;
        if (b.coh) explotar(b.x, b.y); else danarJefe(b.dm);
      }
    }
    if (modo !== "jugando") return;
    bal = bal.filter(b => !b.dead); obs = obs.filter(o => !o.dead);

    const P = agacha && enS ? [px + 4, py + PH - 16, PW - 8, 14] : [px + 4, py + 4, PW - 8, PH - 6];   // agachada = más pequeña  // daños al jugador
    for (const o of obs) if (o.t !== "hueco" && rc(...P, o.x + 3, o.y + 3, o.w - 6, o.h - 3)) golpe();
    for (const o of obs) if (o.lava && enS && py + PH >= SUELO - 1 && px + PW - 6 > o.x && px + 6 < o.x + o.w) golpe();   // la lava quema
    for (const b of balE) if (rc(...P, b.x - 5, b.y - 5, 10, 10)) { b.x = -99; golpe(); }
    if (jefe && rc(...P, jefe.x, jefe.y, jefe.w, jefe.h)) golpe();
    mon = mon.filter(m => {
      if (rc(...P, m.x - 8, m.y - 8, 16, 16)) { monTom++; S.coins++; S.orbes++; if (S.coins === 40) logro("monedas"); son("moneda"); chispas(m.x, m.y, "#ffd54f"); return false; }
      return true;
    });
    poderes = poderes.filter(a => {             // recoger un objeto mágico
      if (!rc(...P, a.x - 14, a.y - 14, 28, 28)) return true;
      son("moneda"); chispas(a.x, a.y, "#ffffff");
      if (a.t === 0) ef.e = true; else if (a.t === 1) ef.i = 8; else if (a.t === 2) ef.l = 7; else ef.s = 6;
      toast(PODER[a.t].ic + " " + PODER[a.t].n); return false;
    });
    armas = armas.filter(a => {                 // recoger un arma del suelo
      if (rc(...P, a.x - 14, a.y - 14, 28, 28)) {
        arma = ARMAS[nivel - 1]; mun = Math.round(arma.mun * (1 + 0.25 * S.mej[1])); son("moneda"); chispas(a.x, a.y, "#fff176");
        toast(arma.ic + " " + arma.n + ": " + mun + " disparos");
        if (!S.armas.includes(nivel)) { S.armas.push(nivel); guardar(); if (S.armas.length === 10) logro("arsenal"); }
        return false;
      }
      return true;
    });
    if (bandera && bandera.x <= px + PW && modo === "jugando") fin(true);   // llegar a la bandera = ganar
  }

  // ---------- 6. DIBUJO ----------
  function colinas(f, base, amp, col) {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 16) ctx.lineTo(x, base + Math.sin((x + dist * f) / 70) * amp * 0.5 + Math.sin((x + dist * f) / 31) * amp * 0.25);
    ctx.lineTo(W, H); ctx.fill();
  }
  function tramo(a, b) { ctx.fillStyle = "#262a3d"; ctx.fillRect(a, SUELO, b - a, H - SUELO); ctx.fillStyle = "#4d5a8a"; ctx.fillRect(a, SUELO, b - a, 4); }

  const hr = i => { const x = Math.sin(i * 127.1) * 43758.5453; return x - Math.floor(x); };   // azar fijo
  function cielo() {
    for (let i = 0; i < 46; i++) {              // estrellas que titilan
      ctx.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(tt * 1.5 + i)); ctx.fillStyle = "#fff";
      ctx.fillRect(hr(i) * W, hr(i + 99) * (SUELO - 90), 2, 2);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < 6; i++) {               // nubes lejanas que se deslizan
      const cx = ((hr(i + 300) * 900 - dist * (0.05 + i * 0.01)) % 900 + 900) % 900 - 130, cy = 40 + hr(i + 7) * (SUELO - 170);
      ctx.fillStyle = "rgba(255,255,255,.16)";
      [[0, 0, 46, 14], [30, -8, 34, 14], [-30, 4, 30, 10]].forEach(([a, b, rx, ry]) => { ctx.beginPath(); ctx.ellipse(cx + a, cy + b, rx, ry, 0, 0, 7); ctx.fill(); });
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

  function dib() {
    ctx.save(); if (sac > 0) ctx.translate((Math.random() - 0.5) * 12 * sac, (Math.random() - 0.5) * 12 * sac);   // sacudida
    const h = cfg.h, g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, `hsl(${h},50%,26%)`); g.addColorStop(1, `hsl(${h},55%,60%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,240,190,.85)"; ctx.beginPath(); ctx.arc(520, 58, 24, 0, 7); ctx.fill();
    cielo(); colinas(0.2, SUELO - 75, 44, `hsl(${h},30%,22%)`); colinas(0.45, SUELO - 40, 30, `hsl(${h},28%,15%)`);
    let x = 0;                                  // suelo con huecos
    for (const o of obs.filter(o => o.t === "hueco").sort((a, b) => a.x - b.x)) { if (o.x > x) tramo(x, o.x); x = Math.max(x, o.x + o.w); }
    if (x < W) tramo(x, W);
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
      if (o.t === "pico") { ctx.fillStyle = "#cfd8dc"; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(i * 14, 24); ctx.lineTo(i * 14 + 7, 0); ctx.lineTo(i * 14 + 14, 24); ctx.fill(); } }
      else if (o.t === "bicho") { ctx.fillStyle = o.hop ? "#ffb74d" : "#e57373"; ctx.beginPath(); ctx.arc(14, 22, 14, Math.PI, 0); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(8, 12, 5, 5); ctx.fillRect(17, 12, 5, 5); }
      else if (o.t === "dron") { ctx.fillStyle = "#90a4ae"; ctx.beginPath(); ctx.ellipse(17, 12, 17, 8, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#ff5252"; ctx.fillRect(13, 10, 8, 4); const a = Math.abs(Math.sin(tt * 30)); ctx.fillStyle = "#cfd8dc"; ctx.fillRect(17 - 12 * a, 0, 24 * a + 4, 2); }
      else if (o.t === "caja") { ctx.fillStyle = "#a1887f"; ctx.fillRect(0, 0, 30, 44); ctx.strokeStyle = "#5d4037"; ctx.lineWidth = 3; ctx.strokeRect(1.5, 1.5, 27, 41); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(30, 44); ctx.moveTo(30, 0); ctx.lineTo(0, 44); ctx.stroke(); }
      else if (o.t === "torreta") { ctx.fillStyle = "#78909c"; ctx.fillRect(0, 14, 28, 16); ctx.fillRect(-10, 8, 16, 6); ctx.fillStyle = "#ff5252"; ctx.fillRect(10, 18, 8, 4); }
      ctx.restore();
    });
    if (jefe) {
      const j = jefe, aviso = j.pat === "carga" && j.cd < 0.5 && j.estado !== "carga" && Math.floor(tt * 16) % 2;
      ctx.fillStyle = aviso ? "#ff1744" : j.col;
      if (j.pat === "volador") { ctx.beginPath(); ctx.ellipse(j.x + j.w / 2, j.y + j.h / 2, j.w / 2, j.h / 2, 0, 0, 7); ctx.fill(); }
      else ctx.fillRect(j.x, j.y, j.w, j.h);
      ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(j.x + 6, j.y + 6, j.w - 12, 12);
      ctx.fillStyle = "#ff1744"; ctx.beginPath(); ctx.arc(j.x + j.w * 0.3, j.y + j.h * 0.35, 8, 0, 7); ctx.fill();
      if (j.pat === "tirador") ctx.fillRect(j.x - 14, j.y + j.h * 0.6, 20, 8);
      if (j.pat === "carga") { ctx.fillStyle = "#eceff1"; ctx.beginPath(); ctx.moveTo(j.x, j.y); ctx.lineTo(j.x - 12, j.y + 14); ctx.lineTo(j.x, j.y + 22); ctx.fill(); }
      ctx.fillStyle = "#000"; ctx.fillRect(200, 30, 240, 8); ctx.fillStyle = "#ff1744"; ctx.fillRect(200, 30, 240 * Math.max(0, j.hp) / j.hpMax, 8);
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(j.nom, 320, 40);
    }
    plats.forEach(q => { ctx.fillStyle = "#5c6bc0"; ctx.fillRect(q.x, q.y, q.w, 8); ctx.fillStyle = "#9fa8da"; ctx.fillRect(q.x, q.y, q.w, 3); });
    if (cartel) {                               // cartel de la bifurcación
      const fx = cartel.x;
      ctx.fillStyle = "#6d4c41"; ctx.fillRect(fx + 18, SUELO - 60, 5, 60); ctx.fillStyle = "#a1887f";
      ctx.fillRect(fx, SUELO - 66, 44, 16); ctx.fillRect(fx, SUELO - 46, 44, 16);
      ctx.fillStyle = "#fff"; ctx.font = "bold 11px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("⬆ ALTA", fx + 22, SUELO - 58); ctx.fillText("⬇ BAJA", fx + 22, SUELO - 38);
    }
    poderes.forEach(a => {
      const by = a.y + Math.sin(tt * 4 + a.x) * 4;
      ctx.fillStyle = "rgba(255,255,255,.22)"; ctx.beginPath(); ctx.arc(a.x, by, 15, 0, 7); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
      ctx.font = "16px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(PODER[a.t].ic, a.x, by + 1);
    });
    armas.forEach(a => {
      const by = a.y - 12 + Math.sin(tt * 5 + a.x) * 3;
      ctx.fillStyle = "#263238"; ctx.fillRect(a.x - 14, by, 28, 24);
      ctx.strokeStyle = "#ffd54f"; ctx.lineWidth = 2; ctx.strokeRect(a.x - 14, by, 28, 24);
      ctx.font = "16px serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ARMAS[nivel - 1].ic, a.x, by + 13);
    });
    mon.forEach(m => { ctx.fillStyle = "#ffd54f"; ctx.beginPath(); ctx.arc(m.x, m.y, 8 + Math.sin(tt * 8) * 1.5, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff8e1"; ctx.lineWidth = 2; ctx.stroke(); });
    bal.forEach(b => { const w = b.w || 10, h = b.h || 4; ctx.fillStyle = b.c || "#80deea"; ctx.fillRect(b.x - w / 2, b.y - h / 2, w, h); });
    ctx.fillStyle = "#ff5252"; balE.forEach(b => { ctx.beginPath(); ctx.arc(b.x, b.y, 5, 0, 7); ctx.fill(); });
    if (!(inv > 0 && Math.floor(tt * 14) % 2)) {   // Chispa
      ctx.save(); if (agacha && enS) { ctx.translate(0, py + PH); ctx.scale(1, 0.62); ctx.translate(0, -(py + PH)); }
      const l = enS ? Math.sin(dist / 9) * 3 : 0;
      ctx.fillStyle = "#37474f"; ctx.fillRect(px + 4, py + 26, 7, PH - 26 + l); ctx.fillRect(px + 15, py + 26, 7, PH - 26 - l);
      ctx.fillStyle = SKINS[S.skin].b; ctx.fillRect(px + 1, py + 15, 24, 12);
      ctx.fillStyle = SKINS[S.skin].h; ctx.fillRect(px + 2, py + 2, 22, 14);
      ctx.fillStyle = "#fff"; ctx.fillRect(px + 13, py + 6, 8, 6); ctx.fillStyle = "#111"; ctx.fillRect(px + 18, py + 8, 3, 3);
      ctx.fillStyle = "#263238"; ctx.fillRect(px + PW - 2, py + 18, 14, 5);
      ctx.strokeStyle = "#81d4fa"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px + 13, py + 2); ctx.lineTo(px + 13, py - 5); ctx.stroke();
      ctx.fillStyle = "#ffd54f"; ctx.beginPath(); ctx.arc(px + 13, py - 6, 3, 0, 7); ctx.fill(); ctx.restore();
    }
    if (ef.e) { ctx.strokeStyle = "#4fc3f7"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px + 13, py + 17, 26, 0, 7); ctx.stroke(); }
    if (ef.s > 0) { ctx.strokeStyle = `hsl(${(tt * 400) % 360},90%,60%)`; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(px + 13, py + 17, 28, 0, 7); ctx.stroke(); }
    part.forEach(p => { ctx.globalAlpha = Math.max(0, p.v * 2); ctx.fillStyle = p.c; ctx.fillRect(p.x - 2, p.y - 2, 4, 4); }); ctx.globalAlpha = 1;
    if (cfg.osc) {                              // oscuridad: solo se ve lo que ilumina la linterna de Chispa
      const gx = px + 90, gy = py + 10, gr = ctx.createRadialGradient(gx, gy, 50, gx, gy, cfg.osc);
      gr.addColorStop(0, "rgba(0,0,8,0)"); gr.addColorStop(1, "rgba(0,0,8,.94)");
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    }
    ctx.textBaseline = "top"; ctx.textAlign = "left"; ctx.font = "bold 18px system-ui, sans-serif";   // HUD
    ctx.fillStyle = "#ff5252"; ctx.fillText("♥".repeat(Math.max(0, vidas)), 10, 8);
    ctx.fillStyle = "#ffd54f"; ctx.fillText("● " + monTom, 10, 30);
    if (arma) { ctx.fillStyle = "#fff"; ctx.fillText(arma.ic + " " + mun, 10, 52); }
    ctx.fillStyle = "#fff"; ctx.fillText((ef.e ? "🛡️ " : "") + (ef.i > 0 ? "🧲 " : "") + (ef.l > 0 ? "⏳ " : "") + (ef.s > 0 ? "⭐" : ""), 10, 74);
    { ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(200, 12, 240, 8); ctx.fillStyle = "#ffd54f"; ctx.fillRect(200, 12, 240 * Math.min(1, dist / meta), 8); }
    if (nivel === 1 && tt < 5 && modo === "jugando") { ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.fillText("⬅ SALTAR (dos toques: doble salto)  ·  DISPARAR ➡", W / 2, 90); }
    ctx.restore();
    if (flash > 0) { ctx.fillStyle = "rgba(255,23,68," + flash * 1.6 + ")"; ctx.fillRect(0, 0, W, H); }   // destello rojo al recibir daño
  }

  // ---------- 7. MENÚ CENTRAL ----------
  const menu = $("menu"), cont = $("cont");
  // Ilustraciones dibujadas con SVG (formas vectoriales dentro del código)
  const robot = (x, y) => `<rect x='${x}' y='${y + 14}' width='24' height='18' fill='#4fc3f7'/><rect x='${x + 2}' y='${y}' width='20' height='14' rx='3' fill='#81d4fa'/>
    <rect x='${x + 12}' y='${y + 4}' width='8' height='6' fill='#fff'/><rect x='${x + 24}' y='${y + 18}' width='16' height='5' fill='#263238'/>
    <rect x='${x + 4}' y='${y + 32}' width='6' height='8' fill='#37474f'/><rect x='${x + 15}' y='${y + 32}' width='6' height='8' fill='#37474f'/>`;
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
    const c = NIV[n - 1], h = c.h, j = JEFES[n - 1];
    const em = c.lava ? "🌋" : c.viento ? "💨" : c.osc ? "🔦" : c.plat ? "☁️" : c.gr ? "🌙" : "⭐";
    let ed = ""; for (let i = 0; i < 9; i++) { const bh = 30 + hr(i + n * 3) * 45; ed += `<rect x='${i * 38 - 6}' y='${112 - bh}' width='30' height='${bh + 30}' fill='hsl(${h},25%,14%)'/><rect x='${i * 38 + 2}' y='${118 - bh}' width='5' height='7' fill='#ffd54f' opacity='.7'/>`; }
    return svg("Escena de la región " + n + ": " + c.n,
      `<defs><linearGradient id='g${n}' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='hsl(${h},50%,26%)'/><stop offset='1' stop-color='hsl(${h},55%,60%)'/></linearGradient></defs>
       <rect width='320' height='150' fill='url(#g${n})'/>${ed}<path d='M0 118 Q80 98 160 116 T320 110 V150 H0Z' fill='hsl(${h},28%,15%)'/>
       <rect y='128' width='320' height='22' fill='#262a3d'/>${robot(40, 88)}
       <rect x='238' y='${128 - j.h * 0.6}' width='${j.w * 0.6}' height='${j.h * 0.6}' fill='${j.col}'/><circle cx='${238 + j.w * 0.18}' cy='${128 - j.h * 0.42}' r='5' fill='#ff1744'/>
       <text x='14' y='34' font-size='24'>${em}</text>`);
  }
  const B = (a, t, c) => `<button data-a="${a}" class="${c || ""}">${t}</button>`;
  const estr = n => S.est[n] ? "★".repeat(S.est[n]) + "☆".repeat(3 - S.est[n]) : "";
  const parr = a => a.map(t => `<p>${t}</p>`).join("");

  function vista(v, d) {
    d = d || {}; menu.hidden = false; let h = "";
    if (v === "principal") {
      h = "<h2>Chispa y el Núcleo Solar</h2>" + (modo === "pausa"
        ? B("seguir", "▶ Seguir", "pri") + B("reiniciar", "↻ Reiniciar región") + B("reg", "Regiones") + B("opc", "Opciones") + B("tienda", "🛒 Tienda") + B("log", "Logros") + B("guardar", "💾 Guardar") + B("menu", "Salir al menú")
        : B("jugar", S.intro ? "▶ Continuar (región " + S.niv + ")" : "▶ Jugar", "pri") + B("reg", "Regiones") + B("opc", "Opciones") + B("tienda", "🛒 Tienda") + B("log", "Logros") + B("hist", "Historia") + B("guardar", "💾 Guardar"));
    } else if (v === "reg") {
      h = "<h2>Regiones</h2><div class='gr'>" + NIV.map((n, i) => `<button data-a="n${i + 1}" title="${n.n}" ${i + 1 > S.des ? "disabled" : ""}>${i + 1}<small>${estr(i + 1) || "&nbsp;"}</small></button>`).join("") + "</div>" + B("volver", "← Volver");
    } else if (v === "tienda") {
      h = `<h2>Tienda</h2><p>Orbes de luz: <b>${S.orbes} ●</b></p>` +
        MEJ.map((m, i) => B("m" + i, `${m.n} (nivel ${S.mej[i]}/${m.max}) · ${S.mej[i] >= m.max ? "máximo" : m.c * (S.mej[i] + 1) + " ●"}`)).join("") +
        "<p>Aspectos de Chispa</p>" + SKINS.map((k, i) => B("k" + i, (S.skin === i ? "✔ " : "") + k.n + (S.skins.includes(i) ? "" : " · " + k.c + " ●"))).join("") + B("volver", "← Volver");
    } else if (v === "escena") {
      const n = NIV[esc - 1]; h = ilusRegion(esc) + `<h2>Región ${esc}: ${n.n}</h2><p>${n.e}</p><p><b>Reto:</b> ${n.r}</p>` + B("adelante", "¡Adelante!", "pri") + B("volver", "← Volver");
    } else if (v === "opc") {
      h = "<h2>Opciones</h2>" + B("dif", "Dificultad: " + DIF[S.dif].n + " (" + DIF[S.dif].l + " vidas)") + B("son", "Sonido: " + (S.son ? "sí" : "no")) + B("mus", "Música: " + (S.mus ? "sí" : "no")) + B("vib", "Vibración: " + (S.vib ? "sí" : "no")) + B("guardar", "💾 Guardar progreso") + B("volver", "← Volver");
    } else if (v === "log") {
      h = `<h2>Logros ${S.log.length}/${Object.keys(LOG).length}</h2>` + parr(Object.keys(LOG).map(id => (S.log.includes(id) ? "🏆 " : "🔒 ") + LOG[id][0] + ": " + LOG[id][1])) + B("volver", "← Volver");
    } else if (v === "historia") {
      h = ILU.intro + "<h2>Chispa y el Núcleo Solar</h2>" + parr(INTRO) + B("comenzar", "Comenzar la aventura", "pri");
    } else if (v === "res") {
      h = d.gana ? `<h2>¡Región superada!</h2><p class='est'>${"★".repeat(d.e)}${"☆".repeat(3 - d.e)}</p>` + (nivel < 10 ? B("sig", "Siguiente región", "pri") : "") + B("reiniciar", "Repetir") + B("menu", "Menú")
        : "<h2>Chispa se apagó…</h2><p>No te rindas: cada intento te enseña el camino.</p>" + B("reiniciar", "Reintentar", "pri") + B("menu", "Menú");
    } else if (v === "final") {
      h = ILU.final + "<h2>La luz volvió</h2>" + parr(FINAL) + `<p class='est'>${estr(10)}</p>` + B("menu", "Volver al menú", "pri");
    }
    cont.innerHTML = h;
  }
  function escena(n) { esc = n; vista("escena"); }

  function acc(a) {
    if (a === "seguir") { menu.hidden = true; modo = "jugando"; }
    else if (a === "jugar") { if (!S.intro) { S.intro = 1; guardar(); vista("historia"); } else escena(S.niv); }
    else if (a === "comenzar") escena(S.niv);
    else if (a === "hist") vista("historia");
    else if (a === "reg" || a === "opc" || a === "log") vista(a);
    else if (a === "volver") vista("principal");
    else if (a === "menu") { modo = "menu"; vista("principal"); }
    else if (/^n\d+$/.test(a)) { const n = +a.slice(1); if (n <= S.des) escena(n); }
    else if (a === "adelante") empezar(esc);
    else if (a === "reiniciar") empezar(nivel);
    else if (a === "sig") escena(nivel + 1);
    else if (a === "dif") { S.dif = (S.dif + 1) % 3; guardar(); vista("opc"); }
    else if (a === "mus") { S.mus = !S.mus; guardar(); vista("opc"); }
    else if (a === "tienda") vista("tienda");
    else if (/^m\d$/.test(a)) comprar(+a[1], 0);
    else if (/^k\d$/.test(a)) comprar(+a[1], 1);
    else if (a === "son") { S.son = !S.son; guardar(); vista("opc"); }
    else if (a === "vib") { S.vib = !S.vib; guardar(); vista("opc"); }
    else if (a === "guardar") toast(guardar() ? "💾 Progreso guardado" : "No se pudo guardar en este navegador");
  }
  cont.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) { b.blur(); acc(b.dataset.a); } });

  // ---------- 8. CONTROLES ----------
  function alternar() {
    if (modo === "jugando") { modo = "pausa"; vista("principal"); }
    else if (modo === "pausa") { menu.hidden = true; modo = "jugando"; }
  }
  function boton(el, on, off) {
    el.addEventListener("pointerdown", e => { e.preventDefault(); on(); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(ev => el.addEventListener(ev, () => off && off()));
  }
  boton($("bSalto"), () => { sp = 0.12; sost = true; }, () => { sost = false; });                  // botón izquierdo: saltar
  boton($("bDisp"), () => { disp = true; }, () => { disp = false; });   // botón derecho: disparar
  $("bMenu").addEventListener("click", alternar);
  let y0 = 0;                                   // deslizar hacia abajo sobre DISPARAR = agacharse
  $("bDisp").addEventListener("pointerdown", e => { y0 = e.clientY; });
  $("bDisp").addEventListener("pointermove", e => { if (disp && e.clientY - y0 > 26) agacha = true; });
  ["pointerup", "pointerleave", "pointercancel"].forEach(ev => $("bDisp").addEventListener(ev, () => { agacha = false; }));
  const TS = ["arrowleft", "arrowup", "a", "z", " "], TD = ["arrowright", "x", "d"];
  addEventListener("keydown", e => {
    const k = e.key.toLowerCase();
    if (k === "p" || k === "escape") { alternar(); return; }
    if (modo !== "jugando") return;
    if (k === "arrowdown" || k === "s") { e.preventDefault(); agacha = true; } else if (TS.includes(k)) { e.preventDefault(); sost = true; if (!e.repeat) sp = 0.12; } else if (TD.includes(k)) { e.preventDefault(); disp = true; }
  });
  addEventListener("keyup", e => { const k = e.key.toLowerCase(); if (TD.includes(k)) disp = false; if (TS.includes(k)) sost = false; if (k === "arrowdown" || k === "s") agacha = false; });
  document.addEventListener("visibilitychange", () => { if (document.hidden && modo === "jugando") alternar(); });

  let t0 = performance.now();
  function bucle(t) {
    const dt = Math.min(0.033, (t - t0) / 1000); t0 = t;
    flash = Math.max(0, flash - dt); sac = Math.max(0, sac - dt);
    if (modo === "jugando") act(dt);
    dib(); requestAnimationFrame(bucle);
  }
  // Adapta el escenario a la forma de la pantalla: más alto en vertical, más ancho en horizontal
  function ajustar() {
    const ancho = innerWidth, alto = innerHeight, vert = alto > ancho;
    const nueva = Math.round(Math.max(288, Math.min(vert ? 600 : 400, W * (vert ? alto - 170 : alto) / ancho)));
    if (nueva === H) return;
    const d = (nueva - 70) - SUELO;             // todo lo que ya existe se mueve junto con el suelo
    py += d; obs.forEach(o => { o.y += d; }); mon.forEach(m => { m.y += d; }); plats.forEach(p => { p.y += d; });
    bal.forEach(b => { b.y += d; }); balE.forEach(b => { b.y += d; }); if (jefe) jefe.y += d;
    H = nueva; SUELO = H - 70; cv.height = H;
  }
  addEventListener("resize", ajustar);
  addEventListener("orientationchange", () => setTimeout(ajustar, 200));
  ajustar();
  vista("principal");
  requestAnimationFrame(bucle);
