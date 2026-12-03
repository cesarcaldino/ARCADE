const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const codigo = fs.readFileSync(path.join(__dirname, "../js/juego.js"), "utf8");

function juego(guardado, estadoDocumento = "loading") {
  const datos = new Map(guardado ? [["chispa", JSON.stringify(guardado)]] : []);
  const estilo = { setProperty() {} };
  const elementos = new Map();
  const eventos = new Map(), temporizadores = [];
  const trazos = [], radios = [];
  const gradiente = { addColorStop() {} };
  const lienzo = new Proxy({
    createLinearGradient: () => gradiente, createRadialGradient: (...args) => { radios.push(args[5]); return gradiente; },
    moveTo: (x, y) => trazos.push(["M", x, y]), lineTo: (x, y) => trazos.push(["L", x, y])
  }, { get: (objeto, clave) => clave in objeto ? objeto[clave] : () => {} });
  function elemento(id) {
    if (!elementos.has(id)) elementos.set(id, {
      hidden: id === "juego" || id === "menu", style: estilo, addEventListener() {},
      getContext() { return lienzo; }
    });
    return elementos.get(id);
  }
  const contexto = vm.createContext({
    document: { readyState: estadoDocumento, getElementById: elemento, documentElement: { style: estilo }, addEventListener() {} },
    localStorage: {
      getItem: clave => datos.get(clave) ?? null,
      setItem: (clave, valor) => datos.set(clave, valor)
    },
    navigator: {}, window: {}, innerWidth: 640, innerHeight: 320,
    performance: { now: () => 0 }, addEventListener(tipo, fn) { eventos.set(tipo, fn); }, requestAnimationFrame() {},
    setTimeout(fn, espera) { temporizadores.push({ fn, espera }); return temporizadores.length; }, clearTimeout() {}, console
  });
  vm.runInContext(codigo, contexto);
  return {
    ejecutar: expresion => vm.runInContext(expresion, contexto),
    guardado: () => JSON.parse(datos.get("chispa")),
    elemento,
    evento: tipo => eventos.get(tipo)(),
    terminarEspera: espera => temporizadores.find(t => t.espera === espera).fn(),
    trazos,
    radios,
    limpiarRadios: () => { radios.length = 0; },
    limpiarTrazos: () => { trazos.length = 0; }
  };
}

test("la pantalla inicial espera la carga y abre el menú al terminar", () => {
  const j = juego();
  assert.equal(j.elemento("carga").hidden, false);
  assert.equal(j.elemento("juego").hidden, true);
  assert.equal(j.elemento("menu").hidden, true);
  j.evento("load");
  assert.equal(j.elemento("carga").hidden, false);
  j.terminarEspera(1400);
  assert.equal(j.elemento("carga").hidden, true);
  assert.equal(j.elemento("juego").hidden, false);
  assert.equal(j.elemento("menu").hidden, false);
  assert.match(j.elemento("cont").innerHTML, /Chispa y el Núcleo Solar/);

  const yaCargado = juego(undefined, "complete");
  yaCargado.terminarEspera(1400);
  assert.equal(yaCargado.elemento("carga").hidden, true);
  assert.equal(yaCargado.elemento("menu").hidden, false);
});

test("el menú principal conserva sus acciones y el menú de pausa", () => {
  const j = juego();
  j.ejecutar('vista("principal")');
  const cont = j.elemento("cont");
  assert.equal(cont.className, "caja menu-principal");
  for (const accion of ["jugar", "practica", "reg", "opc", "tienda", "companeros", "secretos", "log", "hist", "guardar"]) {
    assert.match(cont.innerHTML, new RegExp(`data-a="${accion}"`));
  }
  j.ejecutar('empezar(1); alternar()');
  assert.equal(cont.className, "caja");
  assert.match(cont.innerHTML, /data-a="seguir"/);
  assert.match(cont.innerHTML, /data-a="reiniciar"/);
  j.ejecutar('acc("menu")');
  assert.equal(cont.className, "caja menu-principal");
});

test("los menús rediseñados conservan navegación, compras, selecciones y estados", () => {
  const j = juego({ des: 3, orbes: 100, secretos: [1, 2, 3], log: ["primeros"] });
  j.ejecutar('acc("tienda")');
  assert.match(j.elemento("cont").innerHTML, /data-a="m0"/);
  assert.match(j.elemento("cont").innerHTML, /data-a="k0"[^>]*aria-pressed="true"/);
  j.elemento("cont").scrollTop = 100;
  j.ejecutar('acc("m0"); acc("k1")');
  assert.equal(j.elemento("cont").scrollTop, 100);
  assert.equal(j.ejecutar("S.mej[0]"), 1);
  assert.equal(j.ejecutar("S.skin"), 1);
  assert.equal(j.ejecutar("S.orbes"), 50);
  assert.match(j.elemento("cont").innerHTML, /data-a="k1"[^>]*aria-pressed="true"/);
  j.ejecutar('acc("companeros"); acc("c1")');
  assert.equal(j.elemento("cont").scrollTop, 0);
  assert.match(j.elemento("cont").innerHTML, /data-a="c1"[^>]*aria-pressed="true"/);
  j.ejecutar('acc("personalizar"); acc("ac1")');
  assert.match(j.elemento("cont").innerHTML, /data-a="ac1"[^>]*aria-pressed="true"/);
  j.ejecutar('acc("opc"); acc("dif"); acc("son")');
  assert.equal(j.ejecutar("S.dif"), 2);
  assert.equal(j.ejecutar("S.son"), false);
  j.ejecutar('acc("log")');
  assert.match(j.elemento("cont").innerHTML, /CONSEGUIDO/);
  assert.match(j.elemento("cont").innerHTML, /PENDIENTE/);
  j.ejecutar('acc("reg")');
  assert.match(j.elemento("cont").innerHTML, /data-a="n4"[^>]*disabled/);
  j.ejecutar('acc("n3")');
  assert.match(j.elemento("cont").innerHTML, /data-a="adelante"/);
  j.ejecutar('acc("volver")');
  assert.equal(j.elemento("cont").className, "caja menu-principal");
});

test("las vidas se reinician según dificultad y mejoras; el jefe cambia de fase", () => {
  const j = juego();
  j.ejecutar("S.dif = 0; S.mej[0] = 2; empezar(1); vidas = 1; empezar(1)");
  assert.equal(j.ejecutar("vidas"), 7);
  j.ejecutar("jefe = nuevoJefe(false); danarJefe(jefe.hpMax / 2)");
  assert.equal(j.ejecutar("jefe.fase"), 2);
  j.ejecutar("jefe = nuevoJefe(true); danarJefe(jefe.hpMax / 2)");
  assert.equal(j.ejecutar("jefe.fase"), 1);
});

test("cada jefe dibuja una silueta distinta y aparece en su escena", () => {
  const j = juego(), siluetas = new Set();
  for (let nivel = 1; nivel <= 10; nivel++) {
    j.ejecutar(`empezar(${nivel}); jefe = nuevoJefe(false); dibujarJefe(jefe)`);
    siluetas.add(JSON.stringify(j.trazos));
    j.limpiarTrazos();
    j.ejecutar(`jefe = nuevoJefe(true); jefe.fase = 2; dibujarJefe(jefe); escena(${nivel})`);
    assert.match(j.elemento("cont").innerHTML, /<polygon points=/);
    assert.equal(j.ejecutar("jefe.hp"), j.ejecutar("jefe.hpMax"));
    j.limpiarTrazos();
  }
  assert.equal(siluetas.size, 10);
});

test("el combo recompensa cinco enemigos y se reinicia al recibir daño", () => {
  const j = juego();
  j.ejecutar('empezar(1); for (let i = 0; i < 4; i++) matar({t: "bicho", x: 0, y: 0, w: 1, h: 1}); matar({t: "caja", x: 0, y: 0, w: 1, h: 1})');
  assert.equal(j.ejecutar("S.orbes"), 0);
  j.ejecutar('matar({t: "dron", x: 0, y: 0, w: 1, h: 1})');
  assert.equal(j.ejecutar("S.orbes"), 3);
  j.ejecutar("golpe()");
  assert.equal(j.ejecutar("combo"), 0);
});

test("caer sobre enemigos los derrota y permite un doble salto tras rebotar", () => {
  for (const tipo of ["bicho", "dron", "torreta"]) {
    const j = juego();
    j.ejecutar(`empezar(1); obs = [{t: "${tipo}", x: px + 6, y: SUELO - 60, w: 30, h: 22, hp: 3, vx: 0, cd: 10, ph: 0}];
      py = obs[0].y - PH - 2; vy = 200; enS = false; act(0.033)`);
    assert.equal(j.ejecutar("obs.length"), 0, tipo);
    assert.equal(j.ejecutar("vidas"), 3, tipo);
    assert.equal(j.ejecutar("S.kills"), 1, tipo);
    assert.equal(j.ejecutar("combo"), 1, tipo);
    assert.ok(j.ejecutar("vy") < 0, tipo);
    j.ejecutar("sp = 0.12; act(0.016)");
    assert.equal(j.ejecutar("saltos"), 2, tipo);
    assert.ok(j.ejecutar("vy") < -500, tipo);
  }
});

test("un contacto lateral o ascendente no derrota al enemigo", () => {
  const j = juego();
  j.ejecutar('empezar(1); obs = [{t: "bicho", x: px + 6, y: SUELO - 22, w: 28, h: 22, hp: 1, vx: 0}]; act(0.016)');
  assert.equal(j.ejecutar("obs.length"), 1);
  assert.equal(j.ejecutar("vidas"), 2);
  j.ejecutar('empezar(1); obs = [{t: "bicho", x: px + 6, y: SUELO - 60, w: 28, h: 22, hp: 1, vx: 0}]; py = obs[0].y - PH + 5; vy = -200; enS = false; act(0.033)');
  assert.equal(j.ejecutar("obs.length"), 1);
  assert.equal(j.ejecutar("S.kills"), 0);
});

test("el pisotón exige coincidir horizontalmente en el momento de caer", () => {
  const j = juego();
  j.ejecutar('empezar(1); obs = [{t: "bicho", x: px + PW - 3, y: SUELO - 60, w: 28, h: 22, hp: 1, vx: 0}]; py = obs[0].y - PH - 2; vy = 200; enS = false; act(0.033)');
  assert.equal(j.ejecutar("obs.length"), 1);
  assert.equal(j.ejecutar("vidas"), 2);
});

test("pisar obstáculos o jefes no los destruye", () => {
  const j = juego();
  for (const tipo of ["caja", "mina", "pico"]) {
    j.ejecutar(`empezar(1); obs = [{t: "${tipo}", x: px + 6, y: SUELO - 60, w: 30, h: 22, hp: 2, vx: 0}]; py = obs[0].y - PH - 2; vy = 200; enS = false; act(0.033)`);
    assert.equal(j.ejecutar("obs.length"), 1, tipo);
    assert.equal(j.ejecutar("vidas"), 2, tipo);
  }
  for (const mini of [true, false]) {
    j.ejecutar(`empezar(1); jefe = nuevoJefe(${mini}); jefe.x = px + 6; py = jefe.y - PH - 2; vy = 200; enS = false; act(0.033)`);
    assert.equal(j.ejecutar("jefe.hp"), j.ejecutar("jefe.hpMax"));
    assert.equal(j.ejecutar("vidas"), 2);
  }
});

test("las misiones verifican sus condiciones y solo premian una vez", () => {
  const j = juego();
  j.ejecutar("empezar(2); monTom = 12; orbesRecogidos = 11; fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(2)"), false);
  j.ejecutar("empezar(2); orbesRecogidos = 12; fin(true)");
  assert.equal(j.ejecutar("S.orbes"), 15);
  j.ejecutar("empezar(2); orbesRecogidos = 12; fin(true)");
  assert.equal(j.ejecutar("S.orbes"), 15);
  j.ejecutar("empezar(1); arma = ARMAS[0]; mun = 5; disparar(); fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(1)"), false);
  j.ejecutar("empezar(1); disparar(); fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(1)"), true);
});

test("la estación repara el obstáculo y la pieza se recoge y guarda", () => {
  const j = juego();
  j.ejecutar("empezar(1); dist = meta * 0.13; act(0)");
  assert.equal(j.ejecutar("reparacion.puente"), true);
  j.ejecutar("reparacion.x = px + PW; act(0)");
  assert.equal(j.ejecutar("reparacion.hecha && !obs.includes(reparacion.obstaculo)"), true);
  j.ejecutar("secretoCreado = true; secreto = {x: px + 13, y: py + 17}; act(0)");
  assert.deepEqual(j.guardado().secretos, [1]);
  j.ejecutar("empezar(2); dist = meta * 0.13; act(0)");
  assert.equal(j.ejecutar("reparacion.puente"), false);
  j.ejecutar("reparacion.x = px + PW; act(0)");
  assert.equal(j.ejecutar("reparacion.hecha && !obs.includes(reparacion.obstaculo)"), true);
});

test("los compañeros y controles se desbloquean y persisten", () => {
  const j = juego({ secretos: [1, 2, 3, 4, 5, 6], companero: 0 });
  j.ejecutar('acc("c2"); acc("ctltam"); acc("ctlpos"); empezar(1)');
  assert.equal(j.ejecutar("ef.e"), true);
  const guardado = j.guardado();
  assert.equal(guardado.companero, 2);
  assert.equal(guardado.ctlTam, 0);
  assert.equal(guardado.ctlPos, 0);
  const recargado = juego(guardado);
  assert.equal(recargado.ejecutar("S.companero"), 2);
  assert.equal(recargado.ejecutar("S.ctlTam"), 0);
  assert.equal(recargado.ejecutar("S.ctlPos"), 0);
  const bloqueado = juego();
  bloqueado.ejecutar('acc("c1")');
  assert.equal(bloqueado.ejecutar("S.companero"), 0);
});

test("la bifurcación ofrece plataformas con premios y el compañero atrae orbes", () => {
  const j = juego({ secretos: [1, 2, 3], companero: 1 });
  j.ejecutar("empezar(1); dist = meta * 0.25; act(0)");
  assert.equal(j.ejecutar("plats.filter(p => p.alta).length"), 5);
  assert.equal(j.ejecutar('obs.filter(o => o.t === "dron").length >= 3'), true);
  const obstaculos = j.ejecutar("obs.length");
  j.ejecutar("prox = 0; act(0)");
  assert.equal(j.ejecutar("obs.length"), obstaculos);
  j.ejecutar("empezar(1); mon = [{x: px + 100, y: py + 17}]; act(0.1)");
  assert.equal(j.ejecutar("mon[0].x < px + 100 - vel * 0.1"), true);
});

test("la práctica guía los controles sin alterar la región ni contar saltos", () => {
  const j = juego({ niv: 4, jumps: 20 });
  j.ejecutar('acc("practica"); sp = 0.12; act(0.016); sp = 0.12; act(0.016)');
  assert.equal(j.ejecutar("tutorial"), 2);
  j.ejecutar("py = SUELO - PH; vy = 0; enS = true; agacha = true; act(0.016); disp = true; act(0.016)");
  assert.equal(j.ejecutar("modo"), "menu");
  assert.equal(j.ejecutar("S.niv"), 4);
  assert.equal(j.ejecutar("S.jumps"), 20);
});

test("cada región alterna todos sus obstáculos sin repeticiones consecutivas", () => {
  const j = juego();
  for (let nivel = 1; nivel <= 10; nivel++) {
    j.ejecutar(`empezar(${nivel})`);
    const tipos = JSON.parse(j.ejecutar("JSON.stringify(cfg.t)"));
    const secuencia = JSON.parse(j.ejecutar("JSON.stringify(Array.from({length: cfg.t.length * 3}, () => elegirObstaculo()))"));
    for (let i = 0; i < secuencia.length; i++) {
      if (i) assert.notEqual(secuencia[i], secuencia[i - 1], `región ${nivel}`);
    }
    for (let i = 0; i < 3; i++) {
      assert.deepEqual(secuencia.slice(i * tipos.length, (i + 1) * tipos.length).sort(), tipos.slice().sort(), `región ${nivel}`);
    }
  }
});

test("las parejas no repiten tipo ni combinan obstáculos incompatibles", () => {
  const j = juego();
  const tandas = JSON.parse(j.ejecutar(`JSON.stringify((() => {
    empezar(9); Math.random = () => 0.1; meta = 1e9; miniHecho = true; forkHecho = true;
    reparacion = {x: -10000, hecha: true}; secretoCreado = true;
    const resultado = [];
    for (let i = 0; i < 80; i++) {
      obs = []; dist = 0; prox = 0; act(0);
      resultado.push({tipos: obs.map(o => o.t), prox, vel});
    }
    return resultado;
  })())`));
  const suelo = ["pico", "barrera", "caja", "mina"];
  let anterior;
  let parejas = 0;
  for (const tanda of tandas) {
    if (tanda.tipos.length === 2) {
      parejas++;
      assert.ok(tanda.tipos.every(tipo => suelo.includes(tipo)));
      assert.ok(tanda.prox >= 170 + tanda.vel * 1.05);
    }
    for (const tipo of tanda.tipos) {
      assert.notEqual(tipo, anterior);
      anterior = tipo;
    }
  }
  assert.ok(parejas > 0);
});

test("los láseres se pueden esquivar agachándose y los campos aéreos dejando de saltar", () => {
  const j = juego();
  j.ejecutar('empezar(2); obs = [{t: "laser", x: px, y: SUELO - 31, w: 65, h: 12, hp: 99, vx: 0}]; act(0)');
  assert.equal(j.ejecutar("vidas"), 2);
  j.ejecutar('empezar(2); agacha = true; obs = [{t: "laser", x: px, y: SUELO - 31, w: 65, h: 12, hp: 99, vx: 0}]; act(0)');
  assert.equal(j.ejecutar("vidas"), 3);
  j.ejecutar('empezar(4); obs = [{t: "portal", x: px, y: SUELO - 112, w: 42, h: 48, hp: 99, vx: 0}]; act(0)');
  assert.equal(j.ejecutar("vidas"), 3);
  j.ejecutar("py = SUELO - 100; act(0)");
  assert.equal(j.ejecutar("vidas"), 2);
});

test("las minas son destructibles y las sierras son obstáculos móviles", () => {
  const j = juego();
  j.ejecutar('empezar(1); aparecer(0, "mina"); danar(obs[0], 2)');
  assert.equal(j.ejecutar("obs[0].dead"), 1);
  assert.equal(j.ejecutar("combo"), 0);
  j.ejecutar('empezar(5); aparecer(0, "sierra")');
  const x = j.ejecutar("obs[0].x");
  j.ejecutar("act(0.1)");
  assert.ok(j.ejecutar("obs[0].x") < x - j.ejecutar("vel") * 0.1);
});

test("los jefes solo reciben disparos y explosiones en el ojo", () => {
  const j = juego();
  for (let n = 1; n <= 10; n++) {
    for (const mini of [true, false]) {
      j.ejecutar(`empezar(${n}); jefe = nuevoJefe(${mini}); jefe.x = 400; jefe.hp = jefe.hpMax = 50;
        bal = [{x: jefe.x + 5, y: jefe.y + 1, vx: 0, dm: 1}]; act(0)`);
      assert.equal(j.ejecutar("jefe.hp"), j.ejecutar("jefe.hpMax"), `región ${n}`);
      j.ejecutar("explotar(jefe.x - 100, jefe.y)");
      assert.equal(j.ejecutar("jefe.hp"), j.ejecutar("jefe.hpMax"), `explosión lejana ${n}`);
      j.ejecutar("bal = [{x: puntoDebil(jefe).cx, y: puntoDebil(jefe).cy, vx: 0, dm: 1}]; act(0)");
      assert.equal(j.ejecutar("jefe.hp"), j.ejecutar("jefe.hpMax - 1"), `ojo ${n}`);
      j.ejecutar("bal = []; explotar(puntoDebil(jefe).cx, puntoDebil(jefe).cy)");
      assert.equal(j.ejecutar("jefe.hp"), j.ejecutar("jefe.hpMax - 5"), `explosión en el ojo ${n}`);
    }
  }
});

test("un cohete que alcanza el borde del punto débil daña al jefe", () => {
  const j = juego();
  j.ejecutar("empezar(1); jefe = nuevoJefe(false); jefe.x = 400; jefe.hp = jefe.hpMax = 50; const p = puntoDebil(jefe); bal = [{x: p.x - 6, y: p.y - 3, vx: 0, dm: 4, coh: 1, w: 14, h: 8}]; act(0)");
  assert.equal(j.ejecutar("jefe.hp"), 46);
});

test("cada jefe final desbloquea su poder para la siguiente región, incluso el último", () => {
  for (let n = 1; n <= 10; n++) {
    const j = juego();
    j.ejecutar(`empezar(${n}); jefe = nuevoJefe(true); danarJefe(jefe.hpMax)`);
    assert.equal(j.ejecutar("S.jefesVencidos.length"), 0);
    j.ejecutar("jefe = nuevoJefe(false); danarJefe(jefe.hpMax)");
    assert.deepEqual(j.guardado().jefesVencidos, [n]);
    const recargado = juego(j.guardado()), siguiente = n === 10 ? 1 : n + 1;
    recargado.ejecutar(`empezar(${siguiente})`);
    assert.equal(recargado.ejecutar("poderJefe"), n);
    assert.equal(recargado.ejecutar("poderTiempo"), 20);
    recargado.ejecutar("act(20.1)");
    assert.equal(recargado.ejecutar("poderTiempo"), 0);
  }
});

test("las partidas anteriores conservan los poderes correspondientes a regiones completadas", () => {
  const j = juego({ des: 5, log: [] });
  assert.deepEqual(JSON.parse(j.ejecutar("JSON.stringify(S.jefesVencidos)")), [1, 2, 3, 4]);
  j.ejecutar("empezar(5)");
  assert.equal(j.ejecutar("poderJefe"), 4);
  const terminada = juego({ des: 10, log: ["heroe"] });
  terminada.ejecutar("empezar(1)");
  assert.equal(terminada.ejecutar("poderJefe"), 10);
});

test("los poderes temporales aplican sus efectos y dejan de funcionar al expirar", () => {
  const j = juego();
  j.ejecutar("empezar(1); poderJefe = 1; poderTiempo = 2; escudoJefe = true; golpe()");
  assert.equal(j.ejecutar("vidas"), 3);
  j.ejecutar("inv = 0; golpe()");
  assert.equal(j.ejecutar("vidas"), 2);
  j.ejecutar("empezar(1); poderJefe = 2; poderTiempo = 2; mon = [{x: px + 100, y: py + 17}]; act(0.1)");
  assert.ok(j.ejecutar("mon[0].x") < j.ejecutar("px + 100 - vel * 0.1"));
  j.ejecutar("empezar(1); poderJefe = 3; poderTiempo = 2; sp = 0.12; act(0)");
  assert.equal(j.ejecutar("vy"), -620 * 1.15);
  j.ejecutar("empezar(1); poderJefe = 4; poderTiempo = 2; disparar()");
  assert.ok(j.ejecutar("cd") < 0.26);
  j.ejecutar("empezar(1); poderJefe = 5; poderTiempo = 2; arma = ARMAS[0]; mun = 1; disparar()");
  assert.deepEqual(JSON.parse(j.ejecutar("JSON.stringify(bal.map(b => b.dm))")), [2, 2]);
  j.ejecutar("empezar(1); poderJefe = 6; poderTiempo = 2; vy = -100; py -= 10; act(0.1)");
  assert.equal(j.ejecutar("vy"), 17);
  j.ejecutar("empezar(1); poderJefe = 7; poderTiempo = 2; balE = [{x: px + 5, y: py + 17, vx: 0}]; act(0)");
  assert.equal(j.ejecutar("balE.length"), 0);
  j.ejecutar('empezar(1); poderJefe = 8; poderTiempo = 2; obs = [{t: "bicho", x: px + 30, y: py, w: 28, h: 22, hp: 1, vx: 0}]; act(0)');
  assert.equal(j.ejecutar("obs.length"), 0);
  j.ejecutar("empezar(1); poderJefe = 9; poderTiempo = 2; act(0.1)");
  assert.ok(Math.abs(j.ejecutar("dist - vel * 0.08")) < 0.0001);
  j.ejecutar("empezar(1); poderJefe = 10; poderTiempo = 2; golpe()");
  assert.equal(j.ejecutar("vidas"), 3);
  j.ejecutar("poderTiempo = 0; golpe()");
  assert.equal(j.ejecutar("vidas"), 2);
});

test("supervivencia conserva regiones y estrellas y guarda el mejor tiempo", () => {
  const j = juego({ niv: 4, des: 5, est: { 1: 3 }, jefesVencidos: [10], son: false });
  j.ejecutar('acc("iniciarSupervivencia"); tt = 43.9; fin(false)');
  assert.equal(j.ejecutar("S.niv"), 4);
  assert.equal(j.ejecutar("S.des"), 5);
  assert.equal(j.ejecutar("S.est[1]"), 3);
  assert.equal(j.ejecutar("poderTiempo"), 0);
  assert.equal(j.guardado().recordSupervivencia, 43);
  j.terminarEspera(700);
  assert.match(j.elemento("cont").innerHTML, /Tiempo: 43 segundos/);
  j.ejecutar('acc("iniciarSupervivencia"); tt = 10; fin(false)');
  assert.equal(j.guardado().recordSupervivencia, 43);
  j.ejecutar('acc("reiniciar")');
  assert.equal(j.ejecutar("supervivencia"), true);
  j.ejecutar("empezar(4)");
  assert.equal(j.ejecutar("supervivencia"), false);
});

test("eventos, ruta arriesgada y personalización se integran sin alterar el progreso guardado", () => {
  const j = juego({ des: 5, son: false });
  j.ejecutar('acc("ac3"); acc("es2")');
  assert.equal(j.ejecutar("S.accesorio"), 0);
  assert.equal(j.guardado().estela, 2);
  j.ejecutar('acc("ac1")');
  const recargado = juego(j.guardado());
  assert.equal(recargado.ejecutar("S.accesorio"), 1);
  assert.equal(recargado.ejecutar("S.estela"), 2);
  recargado.ejecutar("empezar(1); tt = 18; act(0)");
  assert.equal(recargado.ejecutar("evento.tipo"), "apagon");
  recargado.ejecutar("tt = 26; act(0); tt = 44; act(0)");
  assert.equal(recargado.ejecutar("evento.tipo"), "tormenta");
  recargado.ejecutar("tt = 52; act(0); tt = 70; act(0)");
  assert.equal(recargado.ejecutar("evento.tipo"), "persecucion");
  recargado.ejecutar("empezar(1); prox = Infinity; dist = meta * 0.25; act(0)");
  assert.equal(recargado.ejecutar("mon.length"), 15);
});

test("los enemigos que absorben luz oscurecen el escenario solo mientras están vivos y visibles", () => {
  const j = juego();
  j.ejecutar('empezar(1); obs = [{t: "bicho", x: 300, y: SUELO - 22, w: 28, h: 22, hp: 1, vx: 0, absorbe: true}]; dib()');
  assert.ok(j.radios.includes(220));
  j.limpiarRadios();
  j.ejecutar("danar(obs[0], 1); dib()");
  assert.equal(j.radios.includes(220), false);
  j.limpiarRadios();
  j.ejecutar("obs[0].dead = 0; obs[0].x = W + 50; dib()");
  assert.equal(j.radios.includes(220), false);
});

test("la música acelera en persecuciones y jefes y respeta la opción de música", () => {
  const j = juego();
  j.ejecutar("empezar(1); let notasPrueba = 0; nota = () => { notasPrueba++; }; mt = 0; act(0.19)");
  assert.equal(j.ejecutar("notasPrueba"), 0);
  j.ejecutar('evento = {tipo: "persecucion", hasta: 100}; mt = 0; act(0.2)');
  assert.equal(j.ejecutar("notasPrueba"), 1);
  j.ejecutar("evento = null; jefe = nuevoJefe(false); mt = 0; act(0.18)");
  assert.equal(j.ejecutar("notasPrueba"), 2);
  j.ejecutar("S.mus = false; mt = 0; act(1)");
  assert.equal(j.ejecutar("notasPrueba"), 2);
});
