const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const codigo = fs.readFileSync(path.join(__dirname, "../js/juego.js"), "utf8");

function juego(guardado, estadoDocumento = "loading", opciones = {}) {
  const datos = new Map(guardado ? [["chispa", JSON.stringify(guardado)]] : []);
  if (opciones.guardadoCrudo !== undefined) datos.set("chispa", opciones.guardadoCrudo);
  let falloLectura = !!opciones.falloLectura;
  const estilo = { setProperty() {} };
  const elementos = new Map();
  const eventos = new Map(), eventosDocumento = new Map(), temporizadores = [];
  const trazos = [], radios = [], escalas = [], transformaciones = [], textos = [], posicionesTexto = [], rectangulos = [];
  let reloj = 0;
  const gradiente = { addColorStop() {} };
  const lienzo = new Proxy({
    createLinearGradient: () => gradiente, createRadialGradient: (...args) => { radios.push(args[5]); return gradiente; },
    moveTo: (x, y) => trazos.push(["M", x, y]), lineTo: (x, y) => trazos.push(["L", x, y]),
    scale: (x, y) => escalas.push([x, y]), setTransform: (...valores) => transformaciones.push(valores),
    measureText: texto => ({ width: texto.length * 10 }),
    fillRect(x, y, w, h) { if (opciones.registrarRectangulos) rectangulos.push({ x, y, w, h, color: this.fillStyle, alpha: this.globalAlpha }); },
    fillText: (texto, x, y, maxWidth) => { textos.push(texto); posicionesTexto.push({ texto, x, y, maxWidth }); }
  }, { get: (objeto, clave) => clave in objeto ? objeto[clave] : () => {} });
  function elemento(id) {
    if (!elementos.has(id)) elementos.set(id, {
      hidden: id === "juego" || id === "menu", style: estilo, eventos: new Map(), atributos: new Map(),
      addEventListener(tipo, fn) { if (!this.eventos.has(tipo)) this.eventos.set(tipo, []); this.eventos.get(tipo).push(fn); },
      emitir(tipo, evento) { for (const fn of this.eventos.get(tipo) || []) fn(evento); },
      setAttribute(nombre, valor) { this.atributos.set(nombre, valor); },
      getAttribute(nombre) { return this.atributos.get(nombre); },
      setPointerCapture(id) { this.punteroCapturado = id; },
      getContext() { return lienzo; }
    });
    return elementos.get(id);
  }
  const contexto = vm.createContext({
    document: { readyState: estadoDocumento, getElementById: elemento, documentElement: { style: estilo }, addEventListener(tipo, fn) { eventosDocumento.set(tipo, fn); } },
    localStorage: {
      getItem: clave => {
        if (falloLectura) { falloLectura = false; throw new Error("lectura fallida"); }
        return datos.get(clave) ?? null;
      },
      setItem: (clave, valor) => datos.set(clave, valor)
    },
    navigator: {}, window: {}, innerWidth: 640, innerHeight: 320, getComputedStyle: () => ({ paddingBottom: estilo.paddingBottom || "8px" }),
    performance: { now: () => reloj }, addEventListener(tipo, fn) { eventos.set(tipo, fn); }, requestAnimationFrame() {},
    setTimeout(fn, espera) { temporizadores.push({ fn, espera }); return temporizadores.length; }, clearTimeout() {}, console
  });
  vm.runInContext(codigo, contexto);
  return {
    ejecutar: expresion => vm.runInContext(expresion, contexto),
    guardado: () => JSON.parse(datos.get("chispa")),
    guardadoCrudo: () => datos.get("chispa"),
    elemento,
    evento: (tipo, dato) => eventos.get(tipo)(dato),
    eventoDocumento: tipo => eventosDocumento.get(tipo)(),
    terminarEspera: espera => temporizadores.find(t => t.espera === espera).fn(),
    trazos,
    radios,
    escalas,
    transformaciones,
    textos,
    posicionesTexto,
    rectangulos,
    ajustarReloj: tiempo => { reloj = tiempo; },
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

test("el escenario ocupa la pantalla y mantiene a Chispa sobre los controles al girar", () => {
  const j = juego();
  j.ejecutar(`empezar(2);
    obs = [{t: "bicho", x: 400, y: SUELO - 22, base: SUELO - 22, w: 28, h: 22, hp: 1, vx: 0, hop: true, t2: 5, vy2: 0}];
    armas = [{x: 400, y: SUELO - 22}]; poderes = [{x: 400, y: SUELO - 80, t: 0}];
    innerWidth = 390; innerHeight = 844; ajustar();`);
  assert.ok(Math.abs(j.ejecutar("H * innerWidth / W - innerHeight")) < 1);
  assert.ok(j.ejecutar("SUELO * innerWidth / W <= innerHeight - Math.min(72, Math.max(60, innerWidth * 0.17)) - 14"));
  assert.equal(j.ejecutar("obs[0].base"), j.ejecutar("SUELO - 22"));
  assert.equal(j.ejecutar("armas[0].y"), j.ejecutar("SUELO - 22"));
  assert.equal(j.ejecutar("poderes[0].y"), j.ejecutar("SUELO - 80"));
  j.ejecutar("act(0.016); innerWidth = 844; innerHeight = 390; ajustar(); act(0.016)");
  assert.ok(j.ejecutar("SUELO * Math.min(innerWidth / W, innerHeight / H) <= innerHeight - 86"));
  assert.equal(j.ejecutar("obs[0].y"), j.ejecutar("SUELO - 22"));
  assert.equal(j.ejecutar("armas[0].y"), j.ejecutar("SUELO - 22"));
  assert.equal(j.ejecutar("poderes[0].y"), j.ejecutar("SUELO - 80"));
});

test("el lienzo se adapta a la densidad de pantalla sin cambiar la física", () => {
  const j = juego();
  j.ejecutar("innerWidth = 844; innerHeight = 390; window.devicePixelRatio = 2; ajustar(); empezar(1)");
  const altura = j.ejecutar("H"), suelo = j.ejecutar("SUELO");
  const escala = j.ejecutar("Math.min(innerWidth / W, innerHeight / H)");
  assert.ok(Math.abs(j.elemento("c").width - 640 * escala * 2) <= 1);
  assert.ok(Math.abs(j.elemento("c").height - altura * escala * 2) <= 1);
  assert.equal(j.transformaciones.at(-1)[0], j.elemento("c").width / 640);
  assert.equal(j.transformaciones.at(-1)[3], j.elemento("c").height / altura);
  assert.equal(j.ejecutar("ctx.imageSmoothingEnabled"), false);
  j.ejecutar("window.devicePixelRatio = 3; ajustar()");
  assert.equal(j.elemento("c").width, 1920);
  assert.equal(j.ejecutar("H"), altura);
  assert.equal(j.ejecutar("SUELO"), suelo);
  assert.equal(j.ejecutar("py + PH"), suelo);
  j.ejecutar("innerWidth = 390; innerHeight = 844; ajustar()");
  assert.ok(j.elemento("c").width * j.elemento("c").height <= 4002000);
  assert.ok(j.elemento("c").height <= 4096);
});

test("la cámara vertical acerca el mundo sin alterar la vista horizontal", () => {
  const j = juego();
  j.ejecutar("empezar(1); innerWidth = 390; innerHeight = 844; ajustar(); dib()");
  assert.ok(j.escalas.some(([x, y]) => x === 1.1 && y === 1.1));
  assert.ok(j.textos.includes("LUMEN // RED DE LUZ"));
  j.escalas.length = 0; j.textos.length = 0;
  j.ejecutar("innerWidth = 844; innerHeight = 390; ajustar(); dib()");
  assert.ok(!j.escalas.some(([x, y]) => x === 1.1 && y === 1.1));
  assert.ok(!j.textos.includes("LUMEN // RED DE LUZ"));
});

test("los saltos mantienen a Chispa visible y permiten aterrizar en todas las regiones", () => {
  for (const [ancho, alto] of [[568, 320], [844, 390], [1000, 320]]) {
    for (let nivel = 1; nivel <= 10; nivel++) {
      const j = juego({ son: false, mus: false });
      j.ejecutar(`innerWidth = ${ancho}; innerHeight = ${alto}; ajustar(); empezar(${nivel});
        prox = proxPl = proxPoder = proxArma = Infinity; sp = 0.12;
        let alturaMinima = py;
        for (let i = 0; i < 180; i++) {
          if (i === 20) sp = 0.12;
          act(0.016); alturaMinima = Math.min(alturaMinima, py);
        }`);
      assert.ok(j.ejecutar("alturaMinima") >= 0, `región ${nivel}, ${ancho}x${alto}`);
      assert.equal(j.ejecutar("py + PH"), j.ejecutar("SUELO"), `aterrizaje en región ${nivel}`);
      assert.equal(j.ejecutar("enS"), true);
    }
  }
});

test("en vertical pide girar y detiene la partida sin reactivar controles al regresar", () => {
  const j = juego(), tecla = key => ({ key, repeat: false, preventDefault() {} });
  j.ejecutar("empezar(1); px = 160");
  j.evento("keydown", tecla("d"));
  j.ejecutar("bucle(33)");
  const distancia = j.ejecutar("dist"), tiempo = j.ejecutar("tt");
  assert.ok(distancia > 0);
  j.ejecutar("innerWidth = 390; innerHeight = 844; ajustar()");
  assert.equal(j.elemento("orientacion").hidden, false);
  assert.equal(j.ejecutar("derecha"), false);
  j.evento("keydown", tecla("d"));
  j.elemento("bSalto").emitir("pointerdown", { pointerId: 1, preventDefault() {} });
  j.ejecutar("bucle(66)");
  assert.equal(j.ejecutar("dist"), distancia);
  assert.equal(j.ejecutar("tt"), tiempo);
  assert.equal(j.ejecutar("derecha || sost"), false);
  j.ejecutar("innerWidth = 844; innerHeight = 390; ajustar(); bucle(99)");
  assert.equal(j.elemento("orientacion").hidden, true);
  assert.equal(j.ejecutar("dist"), distancia);
  assert.ok(j.ejecutar("tt") > tiempo);
  j.ejecutar("innerWidth = 640; innerHeight = 640; ajustar()");
  assert.equal(j.elemento("orientacion").hidden, false);
  j.ejecutar("alternar(); innerWidth = 390; innerHeight = 844; ajustar(); innerWidth = 844; innerHeight = 390; ajustar()");
  assert.equal(j.ejecutar('modo === "pausa"'), true);
});

test("el margen seguro mueve el suelo y los objetos aunque no cambie el tamaño del canvas", () => {
  const j = juego();
  j.ejecutar(`innerWidth = 390; innerHeight = 844; ajustar(); empezar(1);
    armas = [{x: 400, y: SUELO - 22}]; document.documentElement.style.paddingBottom = "32px"; ajustar();`);
  assert.ok(j.ejecutar("SUELO * innerWidth / W <= innerHeight - Math.min(72, Math.max(60, innerWidth * 0.17)) - 38"));
  assert.equal(j.ejecutar("py + PH"), j.ejecutar("SUELO"));
  assert.equal(j.ejecutar("armas[0].y"), j.ejecutar("SUELO - 22"));
});

test("los indicadores dejan espacio para el botón de regreso del contenedor", () => {
  const j = juego();
  for (const [ancho, alto] of [[844, 390], [568, 320], [1000, 320]]) {
    j.posicionesTexto.length = 0;
    j.ejecutar(`innerWidth = ${ancho}; innerHeight = ${alto}; ajustar(); empezar(1); dib()`);
    const escala = j.ejecutar("Math.min(innerWidth / W, innerHeight / H)");
    const margen = (ancho - 640 * escala) / 2;
    const vidas = j.posicionesTexto.find(t => t.texto === "♥♥♥");
    const orbes = j.posicionesTexto.find(t => t.texto === "● 0");
    assert.ok(vidas && orbes);
    assert.ok(margen + vidas.x * escala >= 64);
    assert.ok(margen + orbes.x * escala >= 64);
    assert.ok(vidas.x + vidas.maxWidth < 198);
  }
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

test("la tienda revierte compras y selecciones si falla el guardado", () => {
  const j = juego({ orbes: 100, skins: [0, 1], skin: 0 });
  j.ejecutar('localStorage.setItem = () => { throw new Error("almacenamiento lleno"); }; comprar(0, 0)');
  assert.equal(j.ejecutar("S.orbes"), 100);
  assert.equal(j.ejecutar("S.mej[0]"), 0);
  assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  j.ejecutar("comprar(2, 1)");
  assert.equal(j.ejecutar("S.orbes"), 100);
  assert.equal(j.ejecutar("S.skins.includes(2)"), false);
  assert.equal(j.ejecutar("S.skin"), 0);
  j.ejecutar("comprar(1, 1)");
  assert.equal(j.ejecutar("S.skin"), 0);
  assert.equal(j.guardado().orbes, 100);
});

test("las opciones se revierten y notifican si no se pueden guardar", () => {
  const j = juego({ dif: 1, son: true, mus: true, vib: true });
  j.ejecutar('const guardarOriginal = localStorage.setItem; localStorage.setItem = () => { throw new Error("almacenamiento lleno"); }; acc("opc")');
  for (const [accion, propiedad, valor] of [["dif", "dif", 1], ["son", "son", true], ["mus", "mus", true], ["vib", "vib", true]]) {
    j.ejecutar(`acc("${accion}")`);
    assert.equal(j.ejecutar(`S.${propiedad}`), valor);
    assert.equal(j.guardado()[propiedad], valor);
    assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  }
  j.ejecutar('localStorage.setItem = guardarOriginal; acc("dif"); acc("son"); acc("mus"); acc("vib")');
  const recargado = juego(j.guardado());
  assert.equal(recargado.ejecutar("S.dif"), 2);
  assert.equal(recargado.ejecutar("S.son || S.mus || S.vib"), false);
});

test("una lectura fallida o un guardado inválido nunca sobrescriben el progreso", () => {
  const anterior = { des: 8, niv: 7, orbes: 100, intro: 1 };
  const j = juego(anterior, "complete", { falloLectura: true });
  j.terminarEspera(1400);
  assert.match(j.elemento("cont").innerHTML, /No se pudo leer el progreso/);
  j.ejecutar('acc("jugar"); acc("guardar"); empezar(1); fin(false)');
  assert.deepEqual(j.guardado(), anterior);
  assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  const recargado = juego(j.guardado());
  assert.equal(recargado.ejecutar("S.des"), 8);
  assert.equal(recargado.ejecutar("S.orbes"), 100);

  for (const guardadoCrudo of ["", "{incompleto", "null", "[]"]) {
    const invalido = juego(undefined, "complete", { guardadoCrudo });
    invalido.terminarEspera(1400);
    invalido.ejecutar('acc("jugar"); acc("guardar")');
    assert.equal(invalido.guardadoCrudo(), guardadoCrudo);
    assert.match(invalido.elemento("toast").textContent, /No se pudo guardar/);
  }
});

test("los campos inválidos del guardado no bloquean el juego ni sobrescriben el original", () => {
  for (const campo of [
    { armas: {} }, { weaponUsage: null }, { weaponUsage: { basic: "dos" } },
    { mej: null }, { mej: [0] }, { dif: 99 }, { log: null },
    { skins: null }, { skin: 99 }, { est: { 1: 4 } }, { niv: 11 },
    { orbes: "100" }, { jumps: -1 }, { son: null }
  ]) {
    const guardado = { des: 5, orbes: 100, ...campo };
    const j = juego(guardado, "complete");
    j.terminarEspera(1400);
    assert.match(j.elemento("cont").innerHTML, /No se pudo leer el progreso/);
    j.ejecutar("empezar(1); disparar(); dib(); fin(false)");
    assert.deepEqual(j.guardado(), guardado);
    assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  }
});

test("se avisa de las armas y logros no guardados y se conserva la partida en curso", () => {
  const j = juego({ son: false, mus: false, vib: false, jumps: 149, armas: [], log: [] });
  j.ejecutar(`empezar(1); const guardarOriginal = localStorage.setItem;
    localStorage.setItem = () => { throw new Error("almacenamiento lleno"); };
    armas = [{x: px + 10, y: py + 15}]; act(0)`);
  assert.equal(j.ejecutar("arma.n"), "Doble");
  assert.equal(j.ejecutar("S.armas.includes(1)"), true);
  assert.deepEqual(j.guardado().armas, []);
  assert.match(j.elemento("toast").textContent, /Arma recogida, pero no se pudo guardar/);
  j.ejecutar("sp = 0.12; act(0.016)");
  assert.equal(j.ejecutar('S.log.includes("saltarin")'), true);
  assert.deepEqual(j.guardado().log, []);
  assert.match(j.elemento("toast").textContent, /Logro: Saltarina · No se pudo guardar/);
  j.ejecutar("localStorage.setItem = guardarOriginal; guardar()");
  const recargado = juego(j.guardado());
  assert.equal(recargado.ejecutar('S.armas.includes(1) && S.log.includes("saltarin")'), true);
});

test("la última arma conserva el logro Arsenal incluso si falla su guardado", () => {
  const j = juego({ son: false, armas: [1, 2, 3, 4, 5, 6, 7, 8, 9], log: [] });
  j.ejecutar(`empezar(10); const guardarOriginal = localStorage.setItem;
    localStorage.setItem = () => { throw new Error("almacenamiento lleno"); };
    armas = [{x: px + 10, y: py + 15}]; act(0)`);
  assert.equal(j.ejecutar('S.armas.includes(10) && S.log.includes("arsenal")'), true);
  assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  j.ejecutar("localStorage.setItem = guardarOriginal; guardar()");
  const recargado = juego(j.guardado());
  assert.equal(recargado.ejecutar('S.armas.includes(10) && S.log.includes("arsenal")'), true);
});

test("el taller vende colores y desbloquea accesorios y estelas sin perder selecciones", () => {
  const j = juego({ des: 4, orbes: 100, skins: [0, 1], skin: 1, accesorio: 1, estela: 2 });
  j.ejecutar('acc("personalizar"); acc("ac4"); acc("es5")');
  assert.equal(j.ejecutar("S.accesorio"), 1);
  assert.equal(j.ejecutar("S.estela"), 2);
  assert.match(j.elemento("toast").textContent, /región 9/);
  assert.match(j.elemento("cont").innerHTML, /data-a="k4"/);
  j.ejecutar('acc("k4")');
  assert.equal(j.ejecutar("S.orbes"), 60);
  assert.equal(j.ejecutar("S.skin"), 4);
  assert.match(j.elemento("cont").innerHTML, /TALLER DE CHISPA/);
  j.ejecutar('S.des = 5; acc("ac4"); acc("es4"); S.des = 9; acc("ac5"); acc("es5")');
  const recargado = juego(j.guardado());
  assert.equal(recargado.ejecutar("S.skin"), 4);
  assert.equal(recargado.ejecutar("S.accesorio"), 5);
  assert.equal(recargado.ejecutar("S.estela"), 5);
  recargado.ejecutar('acc("tienda"); acc("k4")');
  assert.equal(recargado.ejecutar("S.orbes"), 60);
  assert.match(recargado.elemento("cont").innerHTML, /data-a="k4"[^>]*aria-pressed="true"/);
});

test("el taller revierte cambios si el navegador no puede guardarlos", () => {
  const j = juego({ des: 9, orbes: 100, accesorio: 1, estela: 2 });
  j.ejecutar('acc("personalizar"); localStorage.setItem = () => { throw new Error("almacenamiento lleno"); }; acc("ac5")');
  assert.equal(j.ejecutar("S.accesorio"), 1);
  assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  j.ejecutar('acc("es5"); acc("k5")');
  assert.equal(j.ejecutar("S.estela"), 2);
  assert.equal(j.ejecutar("S.skin"), 0);
  assert.equal(j.ejecutar("S.orbes"), 100);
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

test("las expresiones y la rotura del jefe son temporales y no alteran su punto débil", () => {
  const j = juego({ son: false });
  j.ejecutar("empezar(1); prox = Infinity; dist = meta * 0.5; act(0)");
  assert.equal(j.ejecutar("expresion"), "sorpresa");
  assert.ok(j.ejecutar("tiempoExpresion") > 0);
  j.ejecutar("jefe = nuevoJefe(false); const puntoAntes = JSON.stringify(puntoDebil(jefe)); danarJefe(jefe.hpMax / 2)");
  assert.equal(j.ejecutar("jefe.fase"), 2);
  assert.equal(j.ejecutar("jefe.tDesprender"), 1);
  assert.equal(j.ejecutar("JSON.stringify(puntoDebil(jefe))"), j.ejecutar("puntoAntes"));
  const antes = j.ejecutar("JSON.stringify({px, py, vidas, dist, jefe, obs, bal})");
  j.ejecutar("dib()");
  assert.equal(j.ejecutar("JSON.stringify({px, py, vidas, dist, jefe, obs, bal})"), antes);
  j.ejecutar("act(0.1)");
  assert.ok(j.ejecutar("jefe.tDesprender") < 1);
  j.ejecutar("danarJefe(999)");
  assert.equal(j.ejecutar("expresion"), "celebra");
  j.ejecutar("congelar = 0; act(3)");
  assert.equal(j.ejecutar("tiempoExpresion"), 0);
  j.ejecutar("empezar(1); golpe()");
  assert.equal(j.ejecutar("expresion"), "dolor");
  j.ejecutar("empezar(1)");
  assert.equal(j.ejecutar("tiempoExpresion"), 0);
});

test("letreros, tren y fábrica reaccionan a la cercanía sin modificar la partida", () => {
  const j = juego({ son: false });
  j.ejecutar(`let rects = []; const fillOriginal = ctx.fillRect;
    ctx.fillRect = (x, y, w, h) => { rects.push({ x, y, w, h, color: ctx.fillStyle }); };
    empezar(2); dist = 0; tt = 8; px = 200;`);
  const antes = j.ejecutar("JSON.stringify({px, py, vidas, dist, obs, bal})");
  j.ejecutar("ciudadNeon()");
  assert.equal(j.ejecutar('rects.some(r => r.x === 196 && r.color === "rgba(102,238,245,.18)")'), true);
  assert.equal(j.ejecutar('rects.some(r => r.color === "rgba(117,244,255,.3)")'), true);
  assert.equal(j.ejecutar("JSON.stringify({px, py, vidas, dist, obs, bal})"), antes);
  j.ejecutar("rects = []; px = 500; ciudadNeon()");
  assert.equal(j.ejecutar('rects.some(r => r.x === 196 && r.color === "rgba(102,238,245,.18)")'), false);
  assert.equal(j.ejecutar('rects.some(r => r.color === "rgba(117,244,255,.3)")'), false);
  j.ejecutar("empezar(8); dist = 0; tt = 0; px = 30; rects = []; paisajeRegion()");
  assert.equal(j.ejecutar("rects.some(r => r.x === 12 && r.w === 6 && r.h === 4)"), true);
  j.ejecutar("px = 190; rects = []; paisajeRegion()");
  assert.equal(j.ejecutar("rects.length"), 0);
  j.ejecutar("ctx.fillRect = fillOriginal");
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

test("los jefes no dibujan líneas de ataque y conservan la señal del punto débil", () => {
  const j = juego({ son: false });
  j.ejecutar(`let trazosAmarillos = 0, circulos = [];
    ctx.stroke = () => { if (ctx.strokeStyle === "#ffeb3b") trazosAmarillos++; };
    ctx.arc = (x, y, radio) => { circulos.push({x, y, radio}); };`);
  for (const nivel of [1, 2, 4]) {
    for (const mini of [true, false]) {
      j.ejecutar(`empezar(${nivel}); jefe = nuevoJefe(${mini}); jefe.x = 400; jefe.cd = 0.3; circulos = []; dib()`);
      assert.equal(j.ejecutar("trazosAmarillos"), 0);
      assert.equal(j.ejecutar("circulos.some(c => c.x === puntoDebil(jefe).cx && c.y === puntoDebil(jefe).cy && c.radio === 15)"), true);
    }
  }
});

test("enemigos y obstáculos no muestran signos de alerta y conservan los demás indicadores", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(2);
    ["bicho", "dron", "pico", "laser"].forEach((tipo, i) => { aparecer(0, tipo).x = 220 + i * 70; });
    secreto = {x: 400, y: SUELO - 115};
    jefe = nuevoJefe(false); jefe.x = 500;`);
  const antes = j.ejecutar("JSON.stringify({obs, jefe, vidas, px, py})");
  j.ejecutar("dib()");
  assert.equal(j.textos.includes("!"), false);
  assert.ok(j.textos.includes("?"));
  assert.ok(j.textos.includes("DISPARA AL OJO"));
  assert.equal(j.ejecutar("JSON.stringify({obs, jefe, vidas, px, py})"), antes);
});

test("las luces del contenedor muestran el daño y se destruye con dos impactos", () => {
  const j = juego({ son: false, mus: false, vib: false }, "loading", { registrarRectangulos: true });
  j.ejecutar('empezar(5); aparecer(0, "caja").x = 300; dib()');
  const luces = () => j.rectangulos.filter(r => r.y === 33 && r.w === 5 && r.h === 3 && (r.x === 8 || r.x === 17)).slice(-2).map(r => r.color);
  assert.deepEqual(luces(), ["#ffe39b", "#ffe39b"]);
  j.ejecutar("danar(obs[0], 1); dib()");
  assert.deepEqual(luces(), ["#ffe39b", "#6a3541"]);
  j.ejecutar("danar(obs[0], 1)");
  assert.equal(j.ejecutar("obs[0].dead"), 1);
});

test("los drones invocados aparecen y avanzan durante el combate contra el jefe", () => {
  const j = juego({ son: false, mus: false, vib: false });
  for (const nivel of [1, 3, 7, 10]) for (const mini of [true, false]) {
    j.ejecutar(`empezar(${nivel}); px = 160; derecha = true; prox = Infinity; miniHecho = true;
      jefe = nuevoJefe(${mini}); jefe.x = 480; jefe.cd = 0; jefe.n = 3; act(0.016)`);
    assert.equal(j.ejecutar('obs.filter(o => o.t === "dron").length'), 1);
    assert.ok(j.ejecutar('obs.find(o => o.t === "dron").x + 34 <= W'));
    const x = j.ejecutar('obs.find(o => o.t === "dron").x');
    j.ejecutar("act(0.1)");
    assert.ok(j.ejecutar('obs.find(o => o.t === "dron").x') < x);
    assert.equal(j.ejecutar("dist"), 0);
    j.ejecutar(`(() => { const dron = obs.find(o => o.t === "dron");
      bal = [{x: dron.x - 8, y: dron.y + dron.h / 2, vx: 640, dm: 1}]; act(0.016); })()`);
    assert.equal(j.ejecutar('obs.some(o => o.t === "dron")'), false);
  }
});

test("los drones patrullan en ambos ejes sin desviarse y su vuelo no depende del paso", () => {
  function simular(paso, repeticiones) {
    const j = juego({ son: false, mus: false, vib: false });
    j.ejecutar(`empezar(4); miniHecho = forkHecho = secretoCreado = true;
      prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
      obs = [{t: "dron", x: 500, y: SUELO - 100, w: 34, h: 20, hp: 1, vx: 0, ph: 0, amp: 40, fr: 3}];
      for (let i = 0; i < ${repeticiones}; i++) act(${paso})`);
    return j;
  }
  const normal = simular(0.016, 50), fino = simular(0.008, 100);
  assert.ok(Math.abs(normal.ejecutar("obs[0].x - 500")) > 5);
  assert.ok(Math.abs(normal.ejecutar("obs[0].y - (SUELO - 100)")) > 10);
  assert.ok(Math.abs(normal.ejecutar("obs[0].x") - fino.ejecutar("obs[0].x")) < 1e-8);
  assert.ok(Math.abs(normal.ejecutar("obs[0].y") - fino.ejecutar("obs[0].y")) < 1e-8);
  normal.ejecutar("for (let i = 0; i < 600; i++) act(0.016)");
  assert.ok(normal.ejecutar("Math.abs(obs[0].x - 500) <= 10.001"));
  assert.ok(normal.ejecutar("obs[0].y >= 12 && obs[0].y + obs[0].h <= SUELO - 8"));
});

test("los drones de picado avisan, descienden y vuelven a patrullar una sola vez", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(4); miniHecho = forkHecho = secretoCreado = true;
    prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    obs = [
      {t: "dron", x: 370, y: SUELO - 100, w: 34, h: 20, hp: 1, vx: 0, ph: 0, amp: 40, fr: 3, pica: true},
      {t: "dron", x: 420, y: SUELO - 100, w: 34, h: 20, hp: 1, vx: 0, ph: 0, amp: 40, fr: 3}
    ]; act(0.4)`);
  assert.equal(j.ejecutar("obs[0].tPicado < 0.45 && obs[0].y === obs[1].y"), true);
  j.ejecutar("act(0.35)");
  assert.ok(j.ejecutar("obs[0].y - obs[1].y") > 20);
  j.ejecutar("act(0.25)");
  assert.ok(j.ejecutar("obs[0].y + obs[0].h <= SUELO - 8"));
  j.ejecutar("act(0.6); act(1)");
  assert.equal(j.ejecutar("obs[0].tPicado"), 1.6);
  assert.ok(Math.abs(j.ejecutar("obs[0].y - obs[1].y")) < 1e-8);
});

test("el picado puede alcanzar a Chispa después del aviso", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(4); miniHecho = forkHecho = secretoCreado = true; px = 160;
    prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    obs = [{t: "dron", x: 170, y: SUELO - 100, w: 34, h: 20, hp: 1, vx: 0, ph: 0, amp: 40, fr: 3, pica: true}];
    for (let i = 0; i < 25; i++) act(0.016)`);
  assert.equal(j.ejecutar("vidas"), 3);
  j.ejecutar("for (let i = 0; i < 50; i++) act(0.016)");
  assert.equal(j.ejecutar("vidas"), 2);
});

test("el vuelo de los drones acompaña al escenario al cambiar el tamaño", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(4); prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    obs = [{t: "dron", x: 500, y: SUELO - alturaRuta(SUELO, 2) - 35, pasoAlta: 2,
      w: 34, h: 20, hp: 1, vx: 0, ph: 1, amp: 20, fr: 2}];
    act(0.2); innerWidth = 390; innerHeight = 844; ajustar(); const yDespuesDeGirar = obs[0].y; act(0)`);
  assert.ok(Math.abs(j.ejecutar("obs[0].y - yDespuesDeGirar")) < 1e-8);
});

test("los jefes incorporan ráfagas y proyectiles diferentes en la segunda fase", () => {
  const j = juego({ son: false, vib: false });
  for (const [nivel, turno] of [[1, 1], [3, 1], [7, 0], [10, 3], [6, 1], [9, 1]]) {
    j.ejecutar(`empezar(${nivel}); jefe = nuevoJefe(false); jefe.x = 480; jefe.cd = 0; jefe.n = ${turno}; moverJefe(0)`);
    assert.equal(j.ejecutar("balE.length"), 1, `región ${nivel}, fase 1`);
    j.ejecutar(`balE = []; jefe.fase = 2; jefe.cd = 0; jefe.n = ${turno}; moverJefe(0)`);
    assert.equal(j.ejecutar("balE.length"), 2, `región ${nivel}, fase 2`);
    assert.equal(j.ejecutar("balE.every(b => Number.isFinite(b.x) && Number.isFinite(b.y) && Number.isFinite(b.vx))"), true);
    if (nivel === 6 || nivel === 9) assert.equal(j.ejecutar("balE[0].onda > 0 && balE[1].faseOnda === Math.PI"), true);
  }
  j.ejecutar("empezar(4); jefe = nuevoJefe(false); jefe.x = 480; jefe.fase = 2; jefe.cd = 0; jefe.n = 1; moverJefe(0)");
  assert.equal(j.ejecutar("balE.length"), 2);
  assert.notEqual(j.ejecutar("balE[0].vy"), j.ejecutar("balE[1].vy"));
});

test("las embestidas tienen movimientos y ondas propios sin dejar al jefe fuera de combate", () => {
  const j = juego({ son: false, vib: false });
  for (const nivel of [2, 5, 8]) {
    j.ejecutar(`empezar(${nivel}); jefe = nuevoJefe(false); jefe.x = 500; jefe.cd = 0; jefe.n = 1; moverJefe(0)`);
    assert.equal(j.ejecutar('jefe.estado'), "carga");
    assert.equal(j.ejecutar("balE.length"), nivel === 8 ? 1 : 0);
    j.ejecutar(`balE = []; jefe = nuevoJefe(false); jefe.x = 500; jefe.cd = 0; jefe.n = 1; jefe.fase = 2; moverJefe(0)`);
    assert.equal(j.ejecutar("balE.length"), nivel === 8 ? 2 : 1);
    j.ejecutar("moverJefe(0.15); moverJefe(0.15)");
    if (nivel === 2) assert.ok(j.ejecutar("SUELO - jefe.h - jefe.y") > 0);
    for (let i = 0; i < 20 && j.ejecutar('jefe.estado === "carga"'); i++) j.ejecutar("moverJefe(0.1)");
    assert.equal(j.ejecutar('jefe.estado'), "");
    assert.equal(j.ejecutar("jefe.y"), j.ejecutar("SUELO - jefe.h"));
    assert.ok(j.ejecutar("jefe.x") > 500);
  }
});

test("los avisos sonoros se emiten una vez y la derrota visual termina sin alterar la recompensa", () => {
  const j = juego({ son: false });
  j.ejecutar(`empezar(1); miniHecho = true; prox = Infinity; jefe = nuevoJefe(false); jefe.x = 480; jefe.cd = 0.8;
    let sonidosJefe = []; son = nombre => sonidosJefe.push(nombre); moverJefe(0.11); moverJefe(0.1)`);
  assert.equal(j.ejecutar('sonidosJefe.filter(n => n === "avisoJefe").length'), 1);
  j.ejecutar("danarJefe(999)");
  assert.equal(j.ejecutar("jefe === null && !!bandera && !!derrotaJefe"), true);
  assert.deepEqual(j.guardado().jefesVencidos, [1]);
  assert.match(j.elemento("toast").textContent, /farola vuelve a brillar/);
  j.ejecutar("congelar = 0; act(0.4)");
  assert.ok(j.ejecutar("derrotaJefe.restante") > 0);
  j.ejecutar("act(0.5)");
  assert.equal(j.ejecutar("derrotaJefe"), null);
});

test("los proyectiles ondulantes siguen causando daño al atravesar a Chispa", () => {
  const j = juego({ son: false, vib: false });
  j.ejecutar(`empezar(6); miniHecho = true; prox = Infinity; jefe = nuevoJefe(false); jefe.x = 500; jefe.cd = 10;
    balE = [{x: px + 90, y: py + 12, vx: -300, vy: 0, onda: 90, frecuencia: 2.5, faseOnda: 0}];
    const vidasAntes = vidas; act(0.3)`);
  assert.equal(j.ejecutar("vidas"), j.ejecutar("vidasAntes - 1"));
});

test("los paisajes de las diez regiones son distintos y no alteran la partida", () => {
  const j = juego({ son: false, mus: false });
  const paisajes = new Set();
  for (let nivel = 1; nivel <= 10; nivel++) {
    j.ejecutar(`empezar(${nivel}); px = 160; dist = 100;`);
    const antes = j.ejecutar("JSON.stringify({px, py, vidas, dist, obs, bal})");
    j.limpiarTrazos();
    j.ejecutar("paisajeRegion()");
    paisajes.add(JSON.stringify(j.trazos));
    j.ejecutar("dib()");
    assert.equal(j.ejecutar("JSON.stringify({px, py, vidas, dist, obs, bal})"), antes);
  }
  assert.equal(paisajes.size, 10);
});

test("los objetos se dibujan sin alterar su estado y la recarga conserva su identificación", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(1);
    poderes = [0, 1, 2, 3].map((t, i) => ({x: 220 + i * 40, y: 120, t}));
    armas = [{x: 400, y: 160, recargaEncuentro: true}];
    mon = [{x: 460, y: 160}]; secreto = {x: 500, y: 120};
    const objetosAntes = JSON.stringify({poderes, armas, mon, secreto}); dib()`);
  assert.equal(j.ejecutar("JSON.stringify({poderes, armas, mon, secreto})"), j.ejecutar("objetosAntes"));
  assert.ok(j.textos.includes("RECARGA"));
  assert.ok(j.textos.includes("?"));
  for (const icono of Array.from(j.ejecutar("PODER.map(p => p.ic).concat(ARMAS[0].ic)"))) {
    assert.equal(j.textos.includes(icono), false);
  }
});

test("las sombras de objetos siguen la superficie más cercana y no aparecen sobre huecos", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(1);
    obs = [{t: "hueco", x: 100, w: 40}];
    plats = [{x: 200, y: SUELO - 60, w: 80}];
    const sombras = []; ctx.ellipse = (...args) => sombras.push(args);
    sombraObjeto(220, SUELO - 100, 10);
    sombraObjeto(110, SUELO - 40, 10);
    sombraObjeto(90, SUELO - 20, 10);
    sombraObjeto(90, SUELO - 130, 10);
    sombraObjeto(99, SUELO - 20, 10);
    sombraObjeto(201, SUELO - 100, 10)`);
  assert.equal(j.ejecutar("sombras.length"), 4);
  assert.equal(j.ejecutar("sombras[0][1]"), j.ejecutar("plats[0].y + 1"));
  assert.equal(j.ejecutar("sombras[1][1]"), j.ejecutar("SUELO + 1"));
  assert.equal(j.ejecutar("sombras[2][0] + sombras[2][2]"), 100);
  assert.equal(j.ejecutar("sombras[3][0] - sombras[3][2]"), 200);
});

test("la animación de los objetos no salta al desplazarse la cámara", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(1); obs = []; tt = 1; dist = 0;
    poderes = [{x: 240, y: 120, t: 0}]; armas = [{x: 320, y: 160}];
    let posiciones = []; ctx.translate = (x, y) => posiciones.push([x, y]);
    dib(); const antes = posiciones.filter(p => p[0] === 240 || p[0] === 320).map(p => p[1]);
    posiciones = []; poderes[0].x -= 100; armas[0].x -= 100; dist = 100; dib();
    const despues = posiciones.filter(p => p[0] === 140 || p[0] === 220).map(p => p[1])`);
  assert.deepEqual(Array.from(j.ejecutar("antes")), Array.from(j.ejecutar("despues")));
});

test("las plataformas tienen superficies contrastantes y dibujarlas no cambia la partida", () => {
  const j = juego({ son: false, mus: false }, "loading", { registrarRectangulos: true });
  j.ejecutar(`empezar(1); obs = []; plats = [
    {x: 210, y: 120, w: 91}, {x: 420, y: 150, w: 93, alta: 1}
  ]`);
  const antes = j.ejecutar("JSON.stringify({plats, px, py, vidas, dist, obs, bal})");
  j.ejecutar("dib()");
  assert.equal(j.ejecutar("JSON.stringify({plats, px, py, vidas, dist, obs, bal})"), antes);

  const luminancia = color => {
    assert.match(color, /^#[0-9a-f]{6}$/i);
    const canales = [1, 3, 5].map(i => {
      const valor = parseInt(color.slice(i, i + 2), 16) / 255;
      return valor <= 0.04045 ? valor / 12.92 : ((valor + 0.055) / 1.055) ** 2.4;
    });
    return canales[0] * 0.2126 + canales[1] * 0.7152 + canales[2] * 0.0722;
  };
  const colores = [];
  for (const [x, y, w] of [[210, 120, 91], [420, 150, 93]]) {
    const borde = j.rectangulos.find(r => r.x === x - 2 && r.y === y - 2 && r.w === w + 4);
    const superficie = j.rectangulos.find(r => r.x === x && r.y === y && r.w === w && r.h > 1 && luminancia(r.color) > 0.5);
    assert.ok(borde && superficie);
    assert.ok((luminancia(superficie.color) + 0.05) / (luminancia(borde.color) + 0.05) >= 3);
    colores.push(superficie.color);
  }
  assert.notEqual(colores[0], colores[1]);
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

test("las minas y cajas no cuentan para el logro de derrotar enemigos", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(1);
    for (let i = 0; i < 50; i++) danar({t: i % 2 ? "caja" : "mina", x: 400, y: 200, w: 30, h: 22, hp: 2}, 2)`);
  assert.equal(j.ejecutar("S.kills"), 0);
  assert.equal(j.ejecutar('S.log.includes("tirador")'), false);
  j.ejecutar(`for (let i = 0; i < 49; i++) matar({t: "bicho", x: 400, y: 200, w: 28, h: 22})`);
  assert.equal(j.ejecutar('S.log.includes("tirador")'), false);
  j.ejecutar('matar({t: "torreta", x: 400, y: 200, w: 28, h: 30})');
  assert.equal(j.ejecutar("S.kills"), 50);
  assert.equal(j.ejecutar('S.log.includes("tirador")'), true);
  const anterior = juego({ kills: 52, log: [], son: false });
  anterior.ejecutar('empezar(1); matar({t: "dron", x: 400, y: 200, w: 34, h: 20})');
  assert.equal(anterior.ejecutar('S.log.includes("tirador")'), true);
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
    const velocidadRebote = j.ejecutar("vy");
    assert.ok(velocidadRebote < 0, tipo);
    j.ejecutar("sp = 0.12; act(0.016)");
    assert.equal(j.ejecutar("saltos"), 2, tipo);
    assert.ok(j.ejecutar("vy") < velocidadRebote, tipo);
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
  j.ejecutar('empezar(1); px = 160; derecha = true; obs = [{t: "bicho", x: px + PW - 3, y: SUELO - 60, w: 28, h: 22, hp: 1, vx: 0}]; py = obs[0].y - PH - 2; vy = 200; enS = false; act(0.033)');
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
// ------------------------------------------------------------
// Weapon usage analytics tests
// ------------------------------------------------------------
test("registrarWeapon defends against undefined/null/empty keys", () => {
  const j = juego();
  // Undefined weapon
  j.ejecutar('registrarWeapon(undefined); registrarWeapon(undefined);');
  let usage = j.ejecutar('getWeaponUsage()');
  assert.equal(usage.basic, 2);
  // Null weapon
  j.ejecutar('registrarWeapon(null);');
  usage = j.ejecutar('getWeaponUsage()');
  assert.equal(usage.basic, 3);
  // Empty-string name
  j.ejecutar('registrarWeapon({n:""});');
  usage = j.ejecutar('getWeaponUsage()');
  assert.equal(usage.basic, 4);
});

test("weapon usage increments correctly for each weapon", () => {
  const j = juego();
  const counts = {};
  const armCount = j.ejecutar('ARMAS.length');
  for (let i = 0; i < armCount; i++) {
    const arma = j.ejecutar(`ARMAS[${i}]`);
    j.ejecutar(`arma = ARMAS[${i}]; disparar();`);
    const key = arma.n;
    counts[key] = (counts[key] || 0) + 1;
    const usage = j.ejecutar('getWeaponUsage()');
    assert.equal(usage[key], counts[key]);
  }
});

test("weapon usage persists after saving and reloading", () => {
  const j = juego();
  j.ejecutar(`arma = ARMAS[3]; disparar(); disparar();`);
  const usageBefore = j.ejecutar('getWeaponUsage()');
  j.ejecutar('guardar();');
  const saved = j.guardado();
  const jReload = juego(saved);
  const usageAfter = jReload.ejecutar('getWeaponUsage()');
  assert.deepEqual(JSON.parse(JSON.stringify(usageAfter)), JSON.parse(JSON.stringify(usageBefore)));
});

test("compatibility with old saves lacking weaponUsage", () => {
  const arma0 = juego().ejecutar('ARMAS[0]');
  const oldState = { orbes: 10, arma: arma0 };
  const jOld = juego(oldState);
  const usageOld = jOld.ejecutar('getWeaponUsage()');
  assert.deepEqual(JSON.parse(JSON.stringify(usageOld)), {});
});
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

test("el indicador de misión distingue los orbes recogidos del premio del vigía", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(2); prox = Infinity; monSp = 7;
    mon = Array.from({length: 7}, () => ({x: px + 10, y: py + 15})); act(0);
    jefe = nuevoJefe(true); danarJefe(999); dib()`);
  assert.ok(j.textos.includes("● 12"));
  assert.ok(j.textos.includes("MISIÓN 7/12"));
  j.ejecutar("fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(2)"), false);
  j.textos.length = 0;
  j.ejecutar("empezar(2); orbesRecogidos = 12; dib()");
  assert.ok(j.textos.includes("MISIÓN 12/12"));
  j.ejecutar("fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(2)"), true);
  for (const inicio of ["empezar(1)", "empezar(2, true)", "empezar(2, false, true); tutorial = 0"]) {
    j.textos.length = 0;
    j.ejecutar(`${inicio}; dib()`);
    assert.equal(j.textos.some(texto => texto.startsWith("MISIÓN ")), false);
  }
});

test("el desafío de plataformas exige tres distintas y completar la región", () => {
  const j = juego({ son: false, mus: false, misiones: [1] });
  const aterrizar = indices => j.ejecutar(`(() => {
    empezar(1); prox = Infinity; dist = meta * 0.25; act(0);
    const ruta = plats.filter(p => p.alta); obs = []; mon = []; poderes = [];
    for (const i of ${JSON.stringify(indices)}) {
      const p = ruta[i]; p.x = px; plats = [p]; py = p.y - PH; vy = 10; enS = false; act(0);
    }
  })()`);
  aterrizar([0, 0, 1]);
  assert.equal(j.ejecutar("plataformasVisitadas.size"), 2);
  j.ejecutar("fin(true)");
  assert.equal(j.ejecutar("S.desafios.includes(1)"), false);
  aterrizar([0, 1, 2]);
  j.ejecutar("fin(false)");
  assert.equal(j.ejecutar("S.desafios.includes(1)"), false);
  aterrizar([0, 1, 2]);
  j.ejecutar("fin(true)");
  assert.equal(j.guardado().orbes, 10);
  assert.deepEqual(j.guardado().desafios, [1]);
  const recargado = juego(j.guardado());
  recargado.ejecutar('escena(1)');
  assert.match(recargado.elemento("cont").innerHTML, /Desafío adicional/);
  assert.match(recargado.elemento("cont").innerHTML, /Completado/);
  recargado.ejecutar('empezar(1); plataformasVisitadas = new Set([0, 1, 2]); fin(true)');
  assert.equal(recargado.guardado().orbes, 10);
  recargado.terminarEspera(700);
  assert.doesNotMatch(recargado.elemento("cont").innerHTML, /Desafío completado: \+10/);
});

test("los desafíos de combate y exploración usan condiciones del intento", () => {
  const combate = juego({ son: false, mus: false, misiones: [2] });
  combate.ejecutar(`empezar(2);
    for (let i = 0; i < 5; i++) danar({t: "mina", hp: 2, x: 400, y: 200, w: 30, h: 22}, 2);
    for (let i = 0; i < 4; i++) danar({t: "bicho", hp: 1, x: 400, y: 200, w: 28, h: 22}, 1);
    fin(true)`);
  assert.equal(combate.ejecutar("S.desafios.includes(2)"), false);
  const ganador = juego({ son: false, mus: false, misiones: [2] });
  ganador.ejecutar(`empezar(2);
    for (let i = 0; i < 5; i++) danar({t: "dron", hp: 1, x: 400, y: 200, w: 34, h: 20}, 1);
    fin(true)`);
  assert.deepEqual(ganador.guardado().desafios, [2]);
  assert.equal(ganador.guardado().orbes, 13);
  ganador.terminarEspera(700);
  assert.match(ganador.elemento("cont").innerHTML, /Desafío completado: \+10/);

  const exploracion = juego({ son: false, mus: false, misiones: [3] });
  exploracion.ejecutar(`empezar(3); prox = Infinity; dist = meta * 0.13; act(0);
    reparacion.x = px + PW; act(0)`);
  assert.equal(exploracion.ejecutar("!!desafioRegion(3).cumplido()"), false);
  exploracion.ejecutar(`
    mon = Array.from({length: 6}, () => ({x: px + 13, y: py + 17})); act(0); fin(true)`);
  assert.deepEqual(exploracion.guardado().desafios, [3]);
  assert.equal(exploracion.guardado().orbes, 16);
  exploracion.ejecutar('acc("secretos")');
  assert.match(exploracion.elemento("cont").innerHTML, /Desafíos adicionales: 1 \/ 10/);
});

test("los desafíos conservan recompensas en memoria si falla el guardado", () => {
  const j = juego({ son: false, mus: false, misiones: [1] });
  j.ejecutar(`empezar(1); plataformasVisitadas = new Set([0, 1, 2]);
    localStorage.setItem = () => { throw new Error("almacenamiento lleno"); }; fin(true)`);
  assert.equal(j.ejecutar("S.orbes"), 10);
  assert.equal(j.ejecutar("S.desafios.includes(1)"), true);
  assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  assert.equal(j.guardado().desafios, undefined);
});

test("el desafío de la última región aparece también en la pantalla final", () => {
  const j = juego({ son: false, mus: false, misiones: [10] });
  j.ejecutar("empezar(10); plataformasVisitadas = new Set([0, 1, 2]); fin(true)");
  j.terminarEspera(700);
  assert.deepEqual(j.guardado().desafios, [10]);
  assert.match(j.elemento("cont").innerHTML, /Desafío completado: \+10/);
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
  assert.ok(j.ejecutar("plats.filter(p => p.alta).length") >= 4);
  assert.ok(j.ejecutar('obs.filter(o => o.t === "dron").length') >= 2);
  const obstaculos = j.ejecutar("obs.length");
  j.ejecutar("prox = 0; act(0)");
  assert.equal(j.ejecutar("obs.length"), obstaculos);
  j.ejecutar("empezar(1); mon = [{x: px + 100, y: py + 17}]; act(0.1)");
  assert.equal(j.ejecutar("mon[0].x < px + 100 - vel * 0.1"), true);
});

test("la práctica guía los controles sin alterar la región ni contar saltos", () => {
  const j = juego({ niv: 4, jumps: 20, jefesVencidos: [10] });
  j.ejecutar('acc("practica"); derecha = true; act(0.016); derecha = false; sp = 0.12; act(0.016); sp = 0.12; act(0.016)');
  assert.equal(j.ejecutar("poderJefe || poderTiempo"), 0);
  assert.doesNotMatch(j.elemento("toast").textContent || "", /Luz del Núcleo/);
  assert.equal(j.ejecutar("tutorial"), 3);
  j.ejecutar("py = SUELO - PH; vy = 0; enS = true; agacha = true; act(0.016); disp = true; act(0.016)");
  assert.equal(j.ejecutar("modo"), "menu");
  assert.equal(j.ejecutar("S.niv"), 4);
  assert.equal(j.ejecutar("S.jumps"), 20);
});

test("el movimiento y la cámara responden a la dirección en ambas orientaciones", () => {
  for (const [ancho, alto] of [[390, 844], [844, 390]]) {
    const j = juego();
    j.ejecutar(`innerWidth = ${ancho}; innerHeight = ${alto}; ajustar(); empezar(1); prox = Infinity; mon = [{x: 400, y: SUELO - 20}]; act(0.1)`);
    assert.equal(j.ejecutar("px"), 90);
    assert.equal(j.ejecutar("dist"), 0);
    assert.equal(j.ejecutar("mon[0].x"), 400);
    j.ejecutar("derecha = true; act(0.5)");
    assert.equal(j.ejecutar("px"), 160);
    assert.ok(j.ejecutar("dist") > 0);
    const distancia = j.ejecutar("dist"), moneda = j.ejecutar("mon[0].x");
    j.ejecutar("derecha = false; izquierda = true; act(0.5)");
    assert.ok(j.ejecutar("px") < 160);
    assert.equal(j.ejecutar("dist"), distancia);
    assert.equal(j.ejecutar("mon[0].x"), moneda);
    j.ejecutar("act(2)");
    assert.equal(j.ejecutar("px"), 30);
  }
});

test("teclado y multitáctil permiten combinar acciones y se limpian al pausar", () => {
  const j = juego(), tecla = key => ({ key, repeat: false, preventDefault() {} });
  const puntero = pointerId => ({ pointerId, clientY: 100, preventDefault() {} });
  j.ejecutar("empezar(1)");
  j.evento("keydown", tecla("d"));
  j.evento("keydown", tecla("ArrowRight"));
  j.elemento("bDer").emitir("pointerdown", puntero(1));
  j.elemento("bSalto").emitir("pointerdown", puntero(2));
  j.elemento("bDisp").emitir("pointerdown", puntero(3));
  j.terminarEspera(250);
  assert.equal(j.ejecutar("derecha && sost && disp && sp > 0"), true);
  j.evento("keyup", tecla("d"));
  j.evento("keyup", tecla("ArrowRight"));
  assert.equal(j.ejecutar("derecha"), true);
  j.elemento("bDer").emitir("pointercancel", puntero(1));
  assert.equal(j.ejecutar("derecha"), false);
  j.evento("keydown", tecla("a"));
  j.ejecutar("alternar(); alternar()");
  assert.equal(j.ejecutar("izquierda || derecha || sost || disp || agacha || sp > 0"), false);
  j.elemento("bDisp").emitir("pointermove", { pointerId: 3, clientY: 150 });
  assert.equal(j.ejecutar("agacha"), false);
  j.evento("keydown", tecla("d"));
  j.evento("blur");
  assert.equal(j.ejecutar('modo === "pausa" && !derecha'), true);
});

test("un toque breve de disparo no se pierde entre cuadros", () => {
  const j = juego(), tecla = key => ({ key, repeat: false, preventDefault() {} });
  j.ejecutar("empezar(1)");
  j.evento("keydown", tecla("x"));
  j.evento("keyup", tecla("x"));
  j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("bal.length"), 1);
  j.ejecutar("alternar(); alternar(); act(0.3)");
  assert.equal(j.ejecutar("bal.length"), 1);
});

test("deslizar desde disparar mantiene la captura y permite agacharse fuera del botón", () => {
  const j = juego(), disparo = j.elemento("bDisp");
  j.ejecutar("empezar(1)");
  disparo.emitir("pointerdown", { pointerId: 7, clientY: 100, isTrusted: true, preventDefault() {} });
  assert.equal(disparo.punteroCapturado, 7);
  disparo.emitir("pointermove", { pointerId: 7, clientY: 140 });
  assert.equal(j.ejecutar("!disp && agacha"), true);
  disparo.emitir("pointerup", { pointerId: 7 });
  assert.equal(j.ejecutar("disp || agacha"), false);
});

test("agacharse deslizando no dispara ni invalida la misión con arma especial", () => {
  const j = juego({ son: false, mus: false }), disparo = j.elemento("bDisp");
  j.ejecutar("empezar(1); arma = ARMAS[0]; mun = 10");
  disparo.emitir("pointerdown", { pointerId: 7, clientY: 100, preventDefault() {} });
  j.ejecutar("act(0.016)");
  disparo.emitir("pointermove", { pointerId: 7, clientY: 140 });
  j.terminarEspera(250);
  j.ejecutar("act(0.016)");
  disparo.emitir("pointerup", { pointerId: 7 });
  j.ejecutar("act(0.016); fin(true)");
  assert.equal(j.ejecutar("mun"), 10);
  assert.equal(j.ejecutar("especialUsada"), false);
  assert.equal(j.ejecutar("S.misiones.includes(1)"), true);
});

test("un toque dispara y una pulsación mantenida permite fuego continuo", () => {
  const toque = juego({ son: false }), boton = toque.elemento("bDisp");
  toque.ejecutar("empezar(1)");
  boton.emitir("pointerdown", { pointerId: 1, clientY: 100, preventDefault() {} });
  boton.emitir("pointerup", { pointerId: 1 });
  toque.terminarEspera(250);
  toque.ejecutar("act(0.016)");
  assert.equal(toque.ejecutar("bal.length"), 1);
  const mantenido = juego({ son: false }), fuego = mantenido.elemento("bDisp");
  mantenido.ejecutar("empezar(1)");
  fuego.emitir("pointerdown", { pointerId: 2, clientY: 100, preventDefault() {} });
  mantenido.terminarEspera(250);
  mantenido.ejecutar("act(0.016); act(0.3)");
  assert.equal(mantenido.ejecutar("bal.length"), 2);
  fuego.emitir("pointerup", { pointerId: 2 });
  mantenido.ejecutar("act(0.3)");
  assert.equal(mantenido.ejecutar("bal.length"), 2);
});

test("cancelar o pausar una pulsación pendiente no dispara después", () => {
  for (const salida of ["cancelar", "pausa"]) {
    const j = juego({ son: false }), boton = j.elemento("bDisp");
    j.ejecutar("empezar(1)");
    boton.emitir("pointerdown", { pointerId: 2, clientY: 100, preventDefault() {} });
    if (salida === "cancelar") boton.emitir("pointercancel", { pointerId: 2 });
    else j.ejecutar("alternar(); alternar()");
    j.terminarEspera(250);
    j.ejecutar("act(0.016)");
    assert.equal(j.ejecutar("bal.length"), 0, salida);
  }
});

test("los disparos avanzan, los proyectiles enemigos siguen la cámara y los jefes atacan", () => {
  const j = juego();
  j.ejecutar(`empezar(1); prox = Infinity; px = 160; derecha = true;
    bal = [{x: 300, y: 10, vx: 640, dm: 1}]; balE = [{x: 400, y: 10, vx: -260}]; act(0.1)`);
  assert.ok(Math.abs(j.ejecutar("bal[0].x") - 364) < 0.001);
  assert.ok(Math.abs(j.ejecutar("balE[0].x") - (400 + (-260 - j.ejecutar("vel")) * 0.1)) < 0.001);
  j.ejecutar("empezar(1); jefe = nuevoJefe(); jefe.x = 500; jefe.cd = 0; act(0.016)");
  assert.equal(j.ejecutar("dist"), 0);
  assert.ok(j.ejecutar("balE.length") > 0);
  j.ejecutar("jefe = null; bandera = {x: px + PW + 10}; px = 160; bandera.x = px + PW + 10; derecha = true; act(0.1)");
  assert.equal(j.ejecutar("modo"), "fin");
});

test("las armas avanzan incluso al correr y el rayo permanece ligado al escenario", () => {
  for (const [nivel, dificultad] of [[5, 2], [6, 1], [9, 2]]) {
    const j = juego({ son: false, mus: false, dif: dificultad });
    j.ejecutar(`empezar(${nivel}); px = 160; derecha = true; sost = true; holdT = 1;
      arma = ARMAS[${nivel - 1}]; mun = 10; disparar()`);
    const anterior = j.ejecutar("bal[0].x");
    j.ejecutar("act(0.033)");
    assert.ok(j.ejecutar("bal[0].x") > anterior, `región ${nivel}`);
  }
  const j = juego({ son: false, mus: false });
  j.ejecutar("empezar(7); px = 160; derecha = true; arma = ARMAS[6]; mun = 1; disparar()");
  const anterior = j.ejecutar("bal[0].x");
  j.ejecutar("act(0.033)");
  assert.ok(j.ejecutar("bal[0].x") < anterior);
});

test("la escopeta alcanza el ojo del vigía y del jefe de Fábrica desde la posición de combate", () => {
  for (const mini of [true, false]) {
    const j = juego({ son: false, mus: false });
    j.ejecutar(`empezar(8); jefe = nuevoJefe(${mini}); jefe.x = 500; jefe.cd = Infinity;
      prox = Infinity; px = 160; py = puntoDebil(jefe).cy - 15; arma = ARMAS[7]; mun = 18;
      let numeroAzar = 0; Math.random = () => numeroAzar++ % 2 ? 0.5 : 0; disparar()`);
    const vida = j.ejecutar("jefe.hp");
    j.ejecutar("for (let i = 0; i < 50; i++) act(0.016)");
    assert.ok(j.ejecutar("jefe.hp") < vida, mini ? "vigía" : "jefe final");
  }
});

test("un proyectil rápido alcanza a Chispa entre cuadros sin alcanzar trayectorias lejanas", () => {
  for (const [altura, vidasEsperadas] of [[-20, 1], [-80, 2]]) {
    const j = juego({ son: false, mus: false, dif: 2 });
    j.ejecutar(`empezar(9); px = 160; derecha = true; sost = true; holdT = 1;
      balE = [{x: 188, y: SUELO + ${altura}, vx: -365}]; act(0.033)`);
    assert.equal(j.ejecutar("vidas"), vidasEsperadas);
  }
});

test("los disparos rápidos siguen alcanzando enemigos durante persecuciones", () => {
  const j = juego({ son: false, mus: false, dif: 2 });
  j.ejecutar(`empezar(9); px = 160; derecha = true; sost = true; holdT = 1;
    tt = Math.PI / 1.8; evento = {tipo: "persecucion", hasta: 100};
    obs = [{t: "bicho", x: 220, y: SUELO - 22, w: 28, h: 22, hp: 1, vx: 130}];
    bal = [{x: 200, y: SUELO - 15, vx: 700, dm: 1}]; bucle(33)`);
  assert.equal(j.ejecutar("kills"), 1);
});

test("la dificultad del intento permanece coherente hasta reiniciar", () => {
  const j = juego({ son: false, mus: false, dif: 1 });
  j.ejecutar('empezar(3); alternar(); acc("opc"); acc("dif")');
  assert.match(j.elemento("cont").innerHTML, /al comenzar o reiniciar una partida/);
  assert.equal(j.ejecutar("S.dif"), 2);
  assert.equal(j.ejecutar("vidas"), 3);
  assert.equal(j.ejecutar("vel"), 245);
  assert.equal(j.ejecutar("nuevoJefe(false).hp"), 12);
  j.ejecutar('acc("reiniciar")');
  assert.equal(j.ejecutar("vidas"), 2);
  assert.equal(j.ejecutar("nuevoJefe(false).hp"), 15);
});

test("plataformas y huecos se detectan en su posición tras mover la cámara", () => {
  const j = juego();
  j.ejecutar(`empezar(1); prox = Infinity; px = 160; derecha = true;
    plats = [{x: px + PW + 5, y: SUELO - 80, w: 100}];
    py = plats[0].y - PH - 1; vy = 100; enS = false; act(0.1)`);
  assert.equal(j.ejecutar("py + PH"), j.ejecutar("plats[0].y"));
  j.ejecutar(`empezar(1); prox = Infinity; px = 160; derecha = true;
    obs = [{t: "hueco", x: px + 15, y: SUELO, w: 110, h: 0, hp: 99, vx: 0}]; act(0.1)`);
  assert.ok(j.ejecutar("py > SUELO - PH"));
});

test("saltar poco después de salir de un borde conserva el doble salto", () => {
  const tecla = { key: "ArrowUp", repeat: false, preventDefault() {} };
  for (let nivel = 1; nivel <= 10; nivel++) for (let dificultad = 0; dificultad <= 2; dificultad++) for (const borde of ["plataforma", "hueco"]) {
    const j = juego({ son: false, mus: false, vib: false, dif: dificultad });
    j.ejecutar(`empezar(${nivel}); prox = proxPl = proxPoder = proxArma = Infinity; px = 160; derecha = true;
      ${borde === "plataforma"
        ? 'plats = [{x: 105, y: SUELO - 80, w: 60}]; py = plats[0].y - PH; act(0);'
        : 'obs = [{t: "hueco", x: 150, y: SUELO, w: 110, h: 0, hp: 99, vx: 0}];'}
      act(0.016);`);
    const caso = `región ${nivel}, dificultad ${dificultad}, ${borde}`;
    assert.equal(j.ejecutar("enS"), false, caso);
    j.ejecutar("for (let i = 0; i < 5; i++) act(0.016)");
    j.evento("keydown", tecla); j.evento("keyup", tecla); j.ejecutar("act(0.016)");
    assert.equal(j.ejecutar("saltos"), 1, caso);
    assert.ok(j.ejecutar("vy") < -580, caso);
    j.evento("keydown", tecla); j.evento("keyup", tecla); j.ejecutar("act(0.016)");
    assert.equal(j.ejecutar("saltos"), 2, caso);
    j.evento("keydown", tecla); j.evento("keyup", tecla); j.ejecutar("act(0.016)");
    assert.equal(j.ejecutar("S.jumps"), 2, caso);
  }
});

test("el margen de salto caduca y se limpia al rebotar o reiniciar", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(1); prox = proxPl = proxPoder = proxArma = Infinity; px = 160; derecha = true;
    plats = [{x: 105, y: SUELO - 80, w: 60}]; py = plats[0].y - PH;
    act(0.016); for (let i = 0; i < 6; i++) act(0.016); sp = 0.12; act(0.016)`);
  assert.equal(j.ejecutar("saltos"), 2);
  j.ejecutar(`empezar(1); prox = proxPl = proxPoder = proxArma = Infinity; px = 160; derecha = true;
    plats = [{x: 105, y: SUELO - 36, w: 60}]; py = plats[0].y - PH; act(0);
    obs = [{t: "bicho", x: px, y: SUELO - 34, w: 28, h: 22, hp: 1, vx: 0}];
    for (let i = 0; i < 5 && !kills; i++) act(0.016)`);
  assert.equal(j.ejecutar("kills"), 1);
  assert.equal(j.ejecutar("margenSalto"), 0);
  j.ejecutar("sp = 0.12; act(0.016)");
  assert.equal(j.ejecutar("saltos"), 2);
  j.ejecutar("margenSalto = 0.1; empezar(1)");
  assert.equal(j.ejecutar("margenSalto"), 0);
});

test("el botón táctil conserva el doble salto y la anticipación al aterrizar", () => {
  const j = juego({ son: false, mus: false, vib: false });
  const pulsar = id => {
    const evento = { pointerId: id, preventDefault() {} };
    j.elemento("bSalto").emitir("pointerdown", evento);
    j.elemento("bSalto").emitir("pointerup", evento);
  };
  j.ejecutar(`empezar(1); prox = proxPl = proxPoder = proxArma = Infinity; px = 160; derecha = true;
    plats = [{x: 105, y: SUELO - 80, w: 60}]; py = plats[0].y - PH; act(0); act(0.016)`);
  pulsar(1); j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("saltos"), 1);
  pulsar(2); j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("saltos"), 2);
  j.ejecutar("plats = []; obs = []; py = SUELO - PH - 2; vy = 100; enS = false; saltos = 2");
  pulsar(3); j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("enS"), true);
  j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("saltos"), 1);
  assert.ok(j.ejecutar("vy") < 0);
});

test("el primer salto conserva su altura y el doble salto gana un 30 % menos de altura", () => {
  for (const nivel of [1, 6]) {
    const j = juego({ son: false, mus: false, vib: false });
    const medir = (plataforma, doble) => JSON.parse(j.ejecutar(`JSON.stringify((() => {
      empezar(${nivel}); prox = proxPl = proxPoder = proxArma = Infinity;
      if (${plataforma}) { plats = [{x: 40, y: SUELO - 20, w: 160}]; py = plats[0].y - PH; act(0); }
      if (${doble}) { enS = false; saltos = 1; }
      const inicio = py; let minimo = py, tiempo = 0; sp = 0.12;
      do { act(0.004); minimo = Math.min(minimo, py); tiempo += 0.004; } while (!enS && tiempo < 3);
      return {altura: inicio - minimo, tiempo, aterrizo: enS};
    })())`));
    const suelo = medir(false, false), plataforma = medir(true, false), doble = medir(false, true);
    const gravedad = j.ejecutar("cfg.gr || 1800");
    assert.equal(suelo.aterrizo && plataforma.aterrizo && doble.aterrizo, true, `región ${nivel}`);
    assert.ok(Math.abs(plataforma.altura / suelo.altura - 1) < 0.01, `primer salto desde plataforma en región ${nivel}`);
    assert.ok(Math.abs(suelo.altura / (620 ** 2 / (2 * gravedad)) - 1) < 0.02, `primer salto en región ${nivel}`);
    assert.ok(Math.abs(doble.altura / (560 ** 2 / (2 * gravedad)) - 0.7) < 0.02, `doble salto en región ${nivel}`);
  }
});

test("al caer sobre plataformas superpuestas Chispa aterriza en la superior", () => {
  for (const nivel of [4, 10]) for (const superiorPrimero of [false, true]) for (const superiorAlta of [false, true]) {
    const j = juego({ son: false, mus: false });
    j.ejecutar(`empezar(${nivel}); prox = proxPl = proxPoder = proxArma = Infinity;
      px = 160; py = 140 - PH - 2; vy = 600; enS = false;
      const superior = {x: 150, y: 140, w: 100, alta: ${superiorAlta}, indiceAlta: 2};
      const inferior = {x: 150, y: 145, w: 100, alta: ${!superiorAlta}, indiceAlta: 1};
      plats = ${superiorPrimero ? "[superior, inferior]" : "[inferior, superior]"};
      act(0.016)`);
    assert.equal(j.ejecutar("py + PH"), 140, `región ${nivel}`);
    assert.equal(j.ejecutar("enS"), true);
    assert.equal(j.ejecutar("plataformasVisitadas.has(2)"), superiorAlta);
    assert.equal(j.ejecutar("plataformasVisitadas.has(1)"), false);
  }
});

test("cada ruta alta es distinta y varía entre intentos sin alterar su identidad", () => {
  const rutas = new Set();
  for (let nivel = 1; nivel <= 10; nivel++) {
    const j = juego();
    for (const [azar, cantidad] of [[0, 5], [0.5, 4], [0.999, 6]]) {
      j.ejecutar(`Math.random = () => ${azar}; empezar(${nivel}); prox = Infinity; dist = meta * 0.25; act(0)`);
      const ruta = JSON.parse(j.ejecutar("JSON.stringify(plats.filter(p => p.alta).map(p => [p.pasoAlta, p.w, p.x]))"));
      assert.equal(ruta.length, cantidad, `región ${nivel}`);
      const secuencia = ruta.map(p => p[0]).join(",");
      assert.equal(rutas.has(secuencia), false, `secuencia repetida en región ${nivel}`);
      rutas.add(secuencia);
      assert.equal(j.ejecutar("mon.filter(m => m.pasoAlta !== undefined).length"), cantidad * 3);
      assert.ok(j.ejecutar("monSp") >= cantidad * 3);
      assert.equal(j.ejecutar('obs.filter(o => o.t === "dron").length'), cantidad - 2);
      assert.ok(j.ejecutar("forkHasta - dist") > ruta.at(-1)[2] + ruta.at(-1)[1]);
    }
    j.ejecutar(`Math.random = () => 0; empezar(${nivel}); prox = Infinity; dist = meta * 0.25; act(0)`);
    const primera = JSON.parse(j.ejecutar("JSON.stringify(plats.filter(p => p.alta).map(p => [p.pasoAlta, p.w, p.x]))"));
    j.ejecutar(`Math.random = () => 0.333; empezar(${nivel}); prox = Infinity; dist = meta * 0.25; act(0)`);
    const segunda = JSON.parse(j.ejecutar("JSON.stringify(plats.filter(p => p.alta).map(p => [p.pasoAlta, p.w, p.x]))"));
    assert.notDeepEqual(primera, segunda, `variación en región ${nivel}`);
    assert.deepEqual(primera.map(p => p[0]), segunda.map(p => p[0]));
  }
  assert.equal(rutas.size, 30);
});

test("las plataformas de cada ruta alta se pueden alcanzar y se adaptan al girar", () => {
  for (const [ancho, alto] of [[390, 844], [844, 390]]) for (let nivel = 1; nivel <= 10; nivel++) for (let variante = 0; variante < 3; variante++) for (const azar of [0, 0.999]) for (let dificultad = 0; dificultad <= 2; dificultad++) {
    const j = juego();
    j.ejecutar(`innerWidth = ${ancho}; innerHeight = ${alto}; ajustar(); S.dif = ${dificultad}; empezar(${nivel});
      prox = Infinity; proxPoder = Infinity; proxArma = Infinity; proxPl = Infinity;
      let primerAzarRuta = true; Math.random = () => { if (primerAzarRuta) { primerAzarRuta = false; return (${variante} + 0.5) / 3; } return ${azar}; };
      dist = meta * 0.25; act(0); dist = 0; forkHasta = Infinity;
      obs = []; mon = []; poderes = []; px = 160; derecha = true;
      plats = plats.filter(p => p.alta);
      const desplazamiento = plats.find(p => p.indiceAlta === 0).x - 210;
      plats.filter(p => p.alta).forEach(p => { p.x -= desplazamiento; });`);
    const cantidad = j.ejecutar("plats.length");
    for (let i = 0; i < cantidad; i++) {
      j.ejecutar("derecha = true");
      if (i > 0) {
        for (let t = 0; t < 100 && j.ejecutar(`px + 20 < plats.find(p => p.indiceAlta === ${i - 1}).x + plats.find(p => p.indiceAlta === ${i - 1}).w - 15`); t++) j.ejecutar("act(0.016)");
        assert.equal(j.ejecutar("enS"), true, `antes del salto ${i}, región ${nivel}`);
      }
      j.ejecutar("sp = 0.12");
      let llegada = false;
      for (let t = 0; t < 100; t++) {
        j.ejecutar(`derecha = plats.some(p => p.indiceAlta === ${i} && p.x > px + PW - 12)`);
        j.ejecutar("act(0.016)");
        if (j.ejecutar(`enS && plats.some(p => p.indiceAlta === ${i} && Math.abs(py + PH - p.y) < 1)`)) { llegada = true; break; }
      }
      assert.equal(llegada, true, `plataforma ${i}, región ${nivel}, variante ${variante}, dificultad ${dificultad}, ${ancho}x${alto}, azar ${azar}`);
    }
    if (alto > ancho) {
      j.ejecutar("derecha = false; innerWidth = 844; innerHeight = 390; ajustar()");
      assert.ok(j.ejecutar("py >= 0"));
      assert.ok(j.ejecutar(`Math.abs(py + PH - plats.find(p => p.indiceAlta === ${cantidad - 1}).y) < 1`));
    }
  }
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

test("cada región genera intentos diferentes, conserva sus tipos y alterna tramos con descansos", () => {
  const j = juego();
  function simular(nivel, semilla) {
    return JSON.parse(j.ejecutar(`JSON.stringify((() => {
      let semilla = ${semilla};
      Math.random = () => { semilla = (Math.imul(1664525, semilla) + 1013904223) >>> 0; return semilla / 4294967296; };
      empezar(${nivel}); meta = 1e9; miniHecho = true; forkHecho = true;
      reparacion = {x: -10000, hecha: true}; secretoCreado = true;
      proxPoder = Infinity; proxArma = Infinity; proxPl = Infinity; proximoEvento = Infinity;
      const resultado = [];
      for (let i = 0; i < 60; i++) {
        obs = []; dist = prox; act(0);
        resultado.push({tipos: obs.map(o => o.t), posiciones: obs.map(o => o.x), distancia: prox - dist, tramo: tramoActual.n});
      }
      return {resultado, tipos: cfg.t, originales: NIV[${nivel - 1}].t, vel};
    })())`));
  }
  for (let nivel = 1; nivel <= 10; nivel++) {
    const a = simular(nivel, 100 + nivel), b = simular(nivel, 200 + nivel);
    assert.ok(a.tipos.length > a.originales.length, `variedad en región ${nivel}`);
    assert.equal(new Set(a.tipos).size, a.tipos.length);
    assert.ok(a.originales.every(tipo => a.tipos.includes(tipo)));
    assert.notDeepEqual(a.resultado.map(t => t.tipos), b.resultado.map(t => t.tipos), `intentos de región ${nivel}`);
    assert.deepEqual(new Set(a.resultado.map(t => t.tramo)), new Set(["calma", "normal", "intenso"]));
    let anterior, tramoAnterior;
    for (const tanda of a.resultado) {
      assert.ok(tanda.distancia >= a.vel * 1.1 - 1e-8);
      if (tanda.tipos.length === 2) {
        const separacion = tanda.posiciones[1] - tanda.posiciones[0];
        assert.ok(separacion >= 170 && separacion <= 210);
        assert.ok(tanda.distancia >= separacion + a.vel * 1.25 - 1e-8);
      }
      for (const tipo of tanda.tipos) {
        assert.notEqual(tipo, anterior, `repetición en región ${nivel}`);
        anterior = tipo;
      }
      if (tramoAnterior === "intenso" && tanda.tramo !== tramoAnterior) assert.equal(tanda.tramo, "calma");
      tramoAnterior = tanda.tramo;
    }
  }
});

test("los tramos tranquilos separan más los obstáculos sin cambiar la dificultad elegida", () => {
  const j = juego();
  for (let dificultad = 0; dificultad < 3; dificultad++) {
    for (let nivel = 1; nivel <= 10; nivel++) {
      const distancia = indice => j.ejecutar(`(() => {
        S.dif = ${dificultad}; empezar(${nivel}); Math.random = () => 0.99; meta = 1e9;
        miniHecho = true; forkHecho = true; reparacion = {x: -10000, hecha: true}; secretoCreado = true;
        tramoActual = TRAMOS[${indice}]; tandasTramo = 1; bolsaObstaculos = ["pico"]; dist = 0; prox = 0;
        act(0); return prox;
      })()`);
      const calma = distancia(0), intenso = distancia(2);
      assert.ok(calma > intenso, `región ${nivel}, dificultad ${dificultad}`);
      assert.equal(j.ejecutar("vidas"), j.ejecutar(`DIF[${dificultad}].l`));
      assert.equal(j.ejecutar("vel"), j.ejecutar(`NIV[${nivel - 1}].v * DIF[${dificultad}].v`));
    }
  }
});

test("las tandas reservan tiempo para reaccionar al correr, incluso tras parejas", () => {
  for (let nivel = 1; nivel <= 10; nivel++) for (let dificultad = 0; dificultad <= 2; dificultad++) for (const pareja of [false, true]) {
    const j = juego({ son: false, mus: false, dif: dificultad });
    j.ejecutar(`empezar(${nivel}); Math.random = () => ${pareja ? 0.1 : 0.99};
      miniHecho = true; forkHecho = true; reparacion = {x: -10000, hecha: true}; secretoCreado = true;
      tramoActual = TRAMOS[2]; tandasTramo = 1; bolsaObstaculos = ["pico"]; prox = 0; act(0)`);
    const distanciaPareja = pareja ? j.ejecutar("obs[1].x - obs[0].x") : 0;
    if (pareja) assert.equal(j.ejecutar("obs.length"), 2);
    const velocidadMaxima = j.ejecutar("vel * 1.5 * (cfg.viento ? 1.3 : 1) * 1.12");
    const separacion = j.ejecutar("prox - dist") - distanciaPareja;
    const margen = (separacion - 110 - 26) / velocidadMaxima + 650 / (velocidadMaxima + 130) - 650 / velocidadMaxima;
    assert.ok(margen >= 0.8 - 1e-9, `región ${nivel}, dificultad ${dificultad}, pareja ${pareja}`);
  }
});

test("el ritmo de generación de supervivencia conserva su separación anterior", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(1, true); Math.random = () => 0.99;
    tramoActual = TRAMOS[2]; tandasTramo = 1; bolsaObstaculos = ["pico"]; prox = 0; act(0)`);
  const esperada = j.ejecutar("Math.max(vel * 1.1, vel * cfg.g * (0.7 + 0.99 * 0.6) * TRAMOS[2].separacion)");
  assert.ok(Math.abs(j.ejecutar("prox") - esperada) < 1e-8);
});

test("la estación espera a que pase la tanda anterior y reserva espacio para la siguiente", () => {
  const j = juego({ son: false, mus: false });
  j.ejecutar(`empezar(1); dist = meta * 0.13; prox = Infinity;
    obs = [{t: "pico", x: 680, y: SUELO - 24, w: 28, h: 24, hp: 99, vx: 0}]; act(0)`);
  assert.equal(j.ejecutar("reparacion"), null);
  j.ejecutar("obs[0].x = -100; prox = dist; act(0)");
  assert.equal(j.ejecutar("!!reparacion"), true);
  assert.equal(j.ejecutar('obs.filter(o => o.x >= W).length'), 1);
  assert.ok(j.ejecutar("prox - dist >= 140 + separacionSegura() - 1e-8"));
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
  j.ejecutar("px = 160; derecha = true; act(0.1)");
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

test("cada mecanismo detiene la ruta y se resuelve con el arma de su región", () => {
  for (let nivel = 1; nivel <= 10; nivel++) {
    const j = juego({ son: false, mus: false, vib: false });
    j.ejecutar(`empezar(${nivel}); miniHecho = forkHecho = secretoCreado = true;
      reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
      dist = meta * 0.78; px = 160; derecha = true; act(0);
      encuentro.x = 400; act(0); encuentro.guardiaEn = Infinity; derecha = false;
      Math.random = () => 0.5; disp = true`);
    assert.equal(j.ejecutar("!!arma && arma === ARMAS[nivel - 1]"), true, `recarga inicial región ${nivel}`);
    for (let i = 0; i < 3750 && !j.ejecutar("encuentro.resuelto"); i++) {
      j.ejecutar(`if (${i} % 150 === 0 && enS) sp = 0.1; act(0.016)`);
    }
    assert.equal(j.ejecutar("encuentro.resuelto"), true, `región ${nivel}: ${j.ejecutar("JSON.stringify(encuentro.puntos)")}`);
    assert.equal(j.ejecutar("especialUsada"), false, `misión región ${nivel}`);
    const distancia = j.ejecutar("dist");
    j.ejecutar("derecha = true; disp = false; act(0.1)");
    assert.ok(j.ejecutar("dist") > distancia, `continuar región ${nivel}`);
  }
});

test("el mecanismo rechaza el cañón básico y ofrece recargas repetibles sin avanzar", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(1); miniHecho = forkHecho = secretoCreado = true;
    reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    dist = meta * 0.78; px = 160; derecha = true; act(0); encuentro.x = 400; act(0);
    encuentro.guardiaEn = Infinity; arma = null; mun = 0; armas = [];
    bal = [{x: 400, y: SUELO - 20, vx: 0, dm: 99}]; act(0)`);
  assert.equal(j.ejecutar("encuentro.puntos.every(p => p.hp > 0)"), true);
  assert.equal(j.ejecutar("arma === ARMAS[0]"), true);
  const distancia = j.ejecutar("dist");
  j.ejecutar("for (let i = 0; i < 60; i++) act(0.016)");
  assert.equal(j.ejecutar("dist"), distancia);
  j.ejecutar("arma = ARMAS[0]; mun = 1; disparar(); bal = []; act(0)");
  assert.equal(j.ejecutar("arma === ARMAS[0] && mun === ARMAS[0].mun"), true);
  j.ejecutar("arma = null; mun = 0; act(0)");
  assert.equal(j.ejecutar("arma === ARMAS[0] && mun === ARMAS[0].mun"), true);
  j.ejecutar("empezar(1)");
  assert.equal(j.ejecutar("encuentro === null && !encuentroHecho"), true);
});

test("la recarga alcanza a Chispa atrapada sobre una plataforma y vuelve al agotarse", () => {
  for (const nivel of [4, 10]) {
    const j = juego({ son: false, mus: false, vib: false });
    j.ejecutar(`empezar(${nivel}); miniHecho = forkHecho = secretoCreado = true;
      reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
      dist = meta * 0.78; crearEncuentro(); plats = [{x: 469, y: SUELO - 90, w: 120}];
      px = 160; derecha = true;
      while (plats[0].x > 195) act(0.016);
      sp = 0.12; while (!encuentro.activo) act(0.016); encuentro.guardiaEn = Infinity`);
    assert.equal(j.ejecutar("enS && Math.abs(py + PH - plats[0].y) < 1"), true, `región ${nivel}`);
    assert.equal(j.ejecutar("arma === ARMAS[nivel - 1]"), true, `arma inicial región ${nivel}`);
    j.ejecutar("mun = 1; disparar(); bal = []; act(0.016)");
    assert.equal(j.ejecutar("arma === ARMAS[nivel - 1] && mun === ARMAS[nivel - 1].mun"), true, `recarga región ${nivel}`);
    j.ejecutar("cambiarArma(); act(0.016)");
    assert.equal(j.ejecutar("!arma && armaGuardada === ARMAS[nivel - 1] && !armas.some(a => a.recargaEncuentro)"), true);
    j.ejecutar("cambiarArma(); mun = 1; disparar(); bal = []; act(0.016)");
    assert.equal(j.ejecutar("arma === ARMAS[nivel - 1] && mun === ARMAS[nivel - 1].mun"), true, `segunda recarga región ${nivel}`);
    j.evento("keydown", { key: "s", repeat: false, preventDefault() {} });
    j.evento("keydown", { key: "z", repeat: false, preventDefault() {} });
    j.ejecutar("act(0.016)");
    j.evento("keyup", { key: "s" }); j.evento("keyup", { key: "z" });
    j.ejecutar("for (let i = 0; i < 120 && !enS; i++) act(0.016)");
    assert.equal(j.ejecutar("enS && py + PH === SUELO && plats.length === 1"), true, `salida región ${nivel}`);
    j.ejecutar("disp = true; for (let i = 0; i < 1000 && !encuentro.resuelto; i++) act(0.016)");
    assert.equal(j.ejecutar("encuentro.resuelto"), true, `mecanismo región ${nivel}`);
  }
});

test("agacharse y saltar permite bajar durante el encuentro sin cambiar el salto normal", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(4); crearEncuentro(); encuentro.x = 400; encuentro.activo = true;
    encuentro.guardiaEn = Infinity; px = 100; plats = [{x: 40, y: SUELO - 90, w: 150}];
    py = plats[0].y - PH; enS = true`);
  const disparo = j.elemento("bDisp"), salto = j.elemento("bSalto");
  disparo.emitir("pointerdown", { pointerId: 1, clientY: 100, preventDefault() {} });
  disparo.emitir("pointermove", { pointerId: 1, clientY: 140 });
  salto.emitir("pointerdown", { pointerId: 2, preventDefault() {} });
  j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("!enS && vy > 0 && py + PH > plats[0].y"), true);
  disparo.emitir("pointerup", { pointerId: 1 });
  salto.emitir("pointerup", { pointerId: 2 });
  j.ejecutar(`empezar(4); prox = proxPl = proxPoder = proxArma = Infinity;
    plats = [{x: 40, y: SUELO - 90, w: 150}]; px = 100; py = plats[0].y - PH;
    enS = true; agacha = true; sp = 0.12; act(0.016)`);
  assert.ok(j.ejecutar("vy") < 0);
});

test("al resolver el mecanismo se conserva el arma y la misión sigue usando el cañón básico", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(1); miniHecho = forkHecho = secretoCreado = true;
    reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    dist = meta * 0.78; crearEncuentro(); encuentro.x = 400; px = 160; act(0);
    encuentro.guardiaEn = Infinity; mun = 7; encuentro.puntos[1].hp = 0; tt = 0;
    bal = [{x: 413, y: SUELO - 20, vx: 0, dm: 1, especial: true}]; act(0)`);
  assert.equal(j.ejecutar("encuentro.resuelto && !arma && armaGuardada === ARMAS[0] && mun === 7"), true);
  assert.equal(j.elemento("bCambioArma").disabled, false);
  assert.equal(j.elemento("bCambioArma").getAttribute("aria-pressed"), "false");
  j.ejecutar("derecha = true; while (encuentro) act(0.016); derecha = false; disparar()");
  assert.equal(j.ejecutar("!especialUsada && mun === 7"), true);
  j.ejecutar("fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(1)"), true);
});

test("el botón y la tecla C cambian de arma sin perder munición ni actuar en pausa", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar("empezar(1); armas = [{x: px + 13, y: SUELO - 22}]; act(0); mun = 3");
  assert.equal(j.elemento("bCambioArma").disabled, false);
  j.elemento("bCambioArma").emitir("click", {});
  assert.equal(j.ejecutar("!arma && armaGuardada === ARMAS[0] && mun === 3"), true);
  j.ejecutar("disparar()");
  assert.equal(j.ejecutar("mun"), 3);
  const tecla = { key: "c", repeat: false, preventDefault() {} };
  j.evento("keydown", tecla);
  assert.equal(j.ejecutar("arma === ARMAS[0] && !armaGuardada && mun === 3"), true);
  assert.equal(j.elemento("bCambioArma").getAttribute("aria-pressed"), "true");
  j.evento("keydown", { ...tecla, repeat: true });
  assert.equal(j.ejecutar("arma === ARMAS[0]"), true);
  j.ejecutar("alternar()");
  j.elemento("bCambioArma").emitir("click", {});
  j.evento("keydown", tecla);
  assert.equal(j.ejecutar("arma === ARMAS[0]"), true);
  j.ejecutar("alternar(); mun = 1; disparar()");
  assert.equal(j.ejecutar("!arma && !armaGuardada"), true);
  assert.equal(j.elemento("bCambioArma").disabled, true);
  j.ejecutar("empezar(2)");
  assert.equal(j.ejecutar("!arma && !armaGuardada && mun === 0"), true);
});

test("el encuentro llega desde la ruta y sus guardianes tienen patrones sin generar orbes", () => {
  for (let nivel = 1; nivel <= 10; nivel++) {
    const j = juego({ son: false, mus: false, vib: false });
    j.ejecutar(`empezar(${nivel}); miniHecho = forkHecho = secretoCreado = true;
      reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
      dist = meta * 0.78; px = 160; derecha = true; act(0);
      for (let i = 0; i < 500 && !encuentro.activo; i++) act(0.016)`);
    assert.equal(j.ejecutar("encuentro.activo && encuentro.x === 400 && !jefe"), true, `entrada región ${nivel}`);
    const distancia = j.ejecutar("dist"), orbes = j.ejecutar("monSp");
    j.ejecutar("for (let i = 0; i < 320; i++) act(0.016)");
    assert.equal(j.ejecutar("dist"), distancia);
    assert.equal(j.ejecutar("monSp"), orbes);
    assert.equal(j.ejecutar("obs.filter(o => o.guardiaEncuentro).length"), 1);
    if (j.ejecutar("encuentro.guardia !== 'torreta'")) {
      j.ejecutar("act(0.5); const lento = obs.find(o => o.guardiaEncuentro).vx; act(0.6); var rapido = obs.find(o => o.guardiaEncuentro).vx; var cambioRitmo = lento !== rapido");
      assert.equal(j.ejecutar("cambioRitmo"), true, `ritmo región ${nivel}`);
    } else {
      j.ejecutar("act(1.6); act(1.8)");
      assert.deepEqual(Array.from(j.ejecutar("balE.map(b => SUELO - b.y)")), [18, 55]);
    }
  }
});

test("el mecanismo y la recarga permanecen accesibles al girar y pausar", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(6); miniHecho = forkHecho = secretoCreado = true;
    reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    dist = meta * 0.78; px = 30; act(0); encuentro.x = 400; act(0);
    innerWidth = 390; innerHeight = 844; ajustar(); dib()`);
  assert.equal(j.ejecutar("armas.some(a => a.recargaEncuentro && a.y === SUELO - 22)"), true);
  assert.ok(j.textos.includes("SIN MUNICIÓN: RECOGE LA RECARGA"));
  const tiempo = j.ejecutar("tt"), distancia = j.ejecutar("dist");
  j.ejecutar("alternar(); bucle(500); innerWidth = 844; innerHeight = 390; ajustar()");
  assert.equal(j.ejecutar("tt"), tiempo);
  assert.equal(j.ejecutar("dist"), distancia);
  j.ejecutar("alternar(); px = 160; py = SUELO - PH; enS = true; act(0)");
  assert.equal(j.ejecutar("arma === ARMAS[5]"), true);
});

test("el encuentro deja pasar orbes pendientes y solo permite el arma en la zona de misión", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(1); miniHecho = forkHecho = secretoCreado = true;
    reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
    dist = meta * 0.78; px = 160; derecha = true; monSp = 1; mon = [{x: 500, y: py + 15}]; act(0);
    encuentro.x = 400; act(0); encuentro.guardiaEn = Infinity;
    encuentro.puntos.forEach(p => danarPunto(p, 99)); derecha = true;
    for (let i = 0; i < 100 && mon.length; i++) act(0.016)`);
  assert.equal(j.ejecutar("orbesRecogidos"), 1);
  j.ejecutar("empezar(1); arma = ARMAS[0]; mun = 3; disparar(); crearEncuentro(); encuentro.x = 400; act(0); disparar(); fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(1)"), false);
  j.ejecutar("empezar(1); crearEncuentro(); encuentro.x = 400; px = 160; act(0); disparar(); fin(true)");
  assert.equal(j.ejecutar("S.misiones.includes(1)"), true);
});

test("el avance de la región se detiene durante el combate y continúa después", () => {
  const j = juego({ son: false });
  j.ejecutar("empezar(1); miniHecho = true; dist = meta * 0.5; prox = Infinity; px = 160; derecha = true; jefe = nuevoJefe(true); jefe.cd = Infinity");
  const distancia = j.ejecutar("dist");
  j.ejecutar("for (let i = 0; i < 1000; i++) act(0.033)");
  assert.equal(j.ejecutar("dist"), distancia);
  assert.equal(j.ejecutar("jefe.mini"), true);
  j.ejecutar("danarJefe(999); congelar = 0; act(0.033)");
  assert.ok(j.ejecutar("dist") > distancia);
  assert.equal(j.ejecutar("jefe"), null);
});

test("recoger todos los orbes activa la forma solar durante el jefe final de cada región", () => {
  for (let nivel = 1; nivel <= 10; nivel++) {
    const j = juego({ son: false, mus: false, vib: false });
    j.ejecutar(`empezar(${nivel}); miniHecho = forkHecho = secretoCreado = encuentroHecho = true;
      reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity;
      dist = meta; px = 160; derecha = true; monSp = 3; orbesRecogidos = 2;
      mon = [{x: px + 130, y: py + 15}]; act(0.016)`);
    assert.equal(j.ejecutar("jefe"), null, `último orbe pendiente en región ${nivel}`);
    for (let i = 0; i < 120 && !j.ejecutar("jefe"); i++) j.ejecutar("act(0.016)");
    assert.equal(j.ejecutar("orbesRecogidos"), 3, `último orbe en región ${nivel}`);
    assert.equal(j.ejecutar("!!jefe && !jefe.mini && formaSolar"), true, `región ${nivel}`);
    j.ejecutar("derecha = false; jefe.cd = Infinity; jefe.x = 500; for (let i = 0; i < 600; i++) act(0.016); dib()");
    assert.equal(j.ejecutar("formaSolar"), true);
    assert.ok(j.textos.includes("FORMA SOLAR · SOLO VISUAL"));
    j.ejecutar("disparar()");
    assert.equal(j.ejecutar("bal[0].dm"), 1);
    const vidas = j.ejecutar("vidas");
    j.ejecutar("golpe()");
    assert.equal(j.ejecutar("vidas"), vidas - 1);
    j.ejecutar("danarJefe(999)");
    assert.equal(j.ejecutar("formaSolar"), false);
    j.ejecutar(`empezar(${nivel})`);
    assert.equal(j.ejecutar("formaSolar"), false);
  }
});

test("la transformación solar se anima sin alterar la partida y se detiene al pausar", () => {
  const j = juego({ son: false, mus: false, vib: false }, "loading", { registrarRectangulos: true });
  j.ejecutar(`empezar(1); miniHecho = forkHecho = secretoCreado = encuentroHecho = true; reparacion = {x: -10000, hecha: true};
    prox = proxPl = proxPoder = proxArma = proximoEvento = Infinity; dist = meta; monSp = orbesRecogidos = 2; act(0);
    jefe.cd = Infinity; jefe.x = 500`);
  const dibujar = () => {
    j.rectangulos.length = 0;
    const estado = j.ejecutar("JSON.stringify({px, py, vidas, jefe, bal, formaSolar, tt})");
    j.ejecutar("dib()");
    assert.equal(j.ejecutar("JSON.stringify({px, py, vidas, jefe, bal, formaSolar, tt})"), estado);
    return {
      armadura: j.rectangulos.find(r => r.color === "#c9872d").alpha,
      destellos: j.rectangulos.filter(r => r.color === "#fff0ac").map(r => [r.x, r.y])
    };
  };
  const inicio = dibujar();
  j.ejecutar("act(0.4)");
  const medio = dibujar();
  assert.ok(inicio.armadura < medio.armadura && medio.armadura < 1);
  assert.notDeepEqual(inicio.destellos, medio.destellos);
  j.ejecutar("alternar(); bucle(500)");
  assert.deepEqual(dibujar(), medio);
  j.ejecutar("alternar(); act(0.8)");
  const final = dibujar();
  assert.equal(final.armadura, 1);
  assert.notDeepEqual(final.destellos, medio.destellos);
  j.ejecutar("danarJefe(999)");
  j.rectangulos.length = 0; j.ejecutar("dib()");
  assert.equal(j.rectangulos.some(r => r.color === "#c9872d" || r.color === "#fff0ac"), false);
});

test("perder un orbe impide la forma solar sin bloquear al jefe final", () => {
  const j = juego({ son: false, mus: false, vib: false });
  j.ejecutar(`empezar(1); miniHecho = forkHecho = secretoCreado = encuentroHecho = true;
    reparacion = {x: -10000, hecha: true}; prox = proxPl = proxPoder = proxArma = Infinity;
    dist = meta; px = 160; derecha = true; monSp = 2; orbesRecogidos = 1; monTom = 6;
    mon = [{x: -19, y: py + 15}]; act(0.016); dib()`);
  assert.equal(j.ejecutar("jefe"), null);
  assert.ok(j.textos.includes("FORMA SOLAR: 1/2 · ORBE PERDIDO"));
  j.ejecutar("act(0.016)");
  assert.equal(j.ejecutar("!!jefe && !jefe.mini"), true);
  assert.equal(j.ejecutar("formaSolar"), false);
  j.ejecutar(`empezar(1); miniHecho = forkHecho = secretoCreado = encuentroHecho = true; reparacion = {x: -10000, hecha: true};
    dist = meta; monSp = 3; orbesRecogidos = 1; monTom = 6; mon = [{x: 400, y: py + 15}]; act(0)`);
  assert.equal(j.ejecutar("!!jefe && !formaSolar"), true);
  j.ejecutar("empezar(1); miniHecho = forkHecho = secretoCreado = encuentroHecho = true; reparacion = {x: -10000, hecha: true}; dist = meta; act(0)");
  assert.equal(j.ejecutar("!!jefe && !formaSolar"), true);
});

test("el premio del vigía no cuenta como orbes recogidos para las estrellas", () => {
  const j = juego({ son: false });
  j.ejecutar('empezar(1); monSp = 10; mon = [{x:px+10,y:py+15},{x:px+15,y:py+15}]; act(0); jefe = nuevoJefe(true); danarJefe(999); fin(true)');
  assert.equal(j.ejecutar("orbesRecogidos"), 2);
  assert.equal(j.ejecutar("monTom"), 7);
  assert.equal(j.ejecutar("S.est[1]"), 2);
  j.ejecutar("empezar(1); monSp = 10; orbesRecogidos = 7; fin(true)");
  assert.equal(j.ejecutar("S.est[1]"), 3);
});

test("un golpe mortal no recoge premios después de guardar la partida", () => {
  const j = juego({ son: false });
  j.ejecutar('empezar(1); vidas = 1; monSp = 1; obs = [{t:"pico",x:px,y:SUELO-24,w:28,h:24,hp:99,vx:0}]; mon = [{x:px+10,y:py+15}]; act(0)');
  assert.equal(j.ejecutar("modo"), "fin");
  assert.equal(j.ejecutar("S.orbes"), 0);
  assert.equal(j.ejecutar("orbesRecogidos"), 0);
  assert.equal(j.guardado().orbes, 0);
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
  j.ejecutar("empezar(1); poderJefe = 9; poderTiempo = 2; px = 160; derecha = true; act(0.1)");
  assert.ok(Math.abs(j.ejecutar("dist - vel * 0.08")) < 0.0001);
  j.ejecutar("empezar(1); poderJefe = 10; poderTiempo = 2; golpe()");
  assert.equal(j.ejecutar("vidas"), 3);
  j.ejecutar("poderTiempo = 0; golpe()");
  assert.equal(j.ejecutar("vidas"), 2);
});

test("supervivencia conserva regiones y estrellas y guarda el mejor tiempo", () => {
  const j = juego({ niv: 4, des: 5, est: { 1: 3 }, jefesVencidos: [10], son: false });
  j.ejecutar('acc("iniciarSupervivencia"); tiempoSupervivencia = 43.9; fin(false)');
  assert.equal(j.ejecutar("S.niv"), 4);
  assert.equal(j.ejecutar("S.des"), 5);
  assert.equal(j.ejecutar("S.est[1]"), 3);
  assert.equal(j.ejecutar("poderTiempo"), 0);
  assert.equal(j.guardado().recordSupervivencia, 43);
  j.terminarEspera(700);
  assert.match(j.elemento("cont").innerHTML, /Tiempo: 43 segundos/);
  j.ejecutar('acc("iniciarSupervivencia"); tiempoSupervivencia = 10; fin(false)');
  assert.equal(j.guardado().recordSupervivencia, 43);
  j.ejecutar('acc("reiniciar")');
  assert.equal(j.ejecutar("supervivencia"), true);
  j.ejecutar("empezar(4)");
  assert.equal(j.ejecutar("supervivencia"), false);
});

test("salir, reiniciar o cambiar de región guarda el récord y los orbes de supervivencia", () => {
  for (const salida of ['acc("menu")', 'acc("reiniciar")', "empezar(3)"]) {
    const j = juego({ niv: 2, des: 3, est: { 1: 2 }, orbes: 10, recordSupervivencia: 5, son: false });
    j.ejecutar(`acc("iniciarSupervivencia"); mon = [{x: px + 10, y: py + 15}]; act(0);
      tiempoSupervivencia = 30.9; alternar(); ${salida}`);
    const guardado = j.guardado();
    assert.equal(guardado.orbes, 11, salida);
    assert.equal(guardado.recordSupervivencia, 30, salida);
    assert.equal(guardado.niv, 2, salida);
    assert.equal(guardado.des, 3, salida);
    assert.equal(guardado.est[1], 2, salida);
  }
});

test("al salir de supervivencia se avisa si no se puede guardar y se conserva el récord en memoria", () => {
  const j = juego({ orbes: 10, recordSupervivencia: 40, son: false });
  j.ejecutar(`acc("iniciarSupervivencia"); mon = [{x: px + 10, y: py + 15}]; act(0);
    tiempoSupervivencia = 55; alternar(); const original = localStorage.setItem;
    localStorage.setItem = () => { throw new Error("almacenamiento lleno"); }; acc("menu")`);
  assert.equal(j.guardado().recordSupervivencia, 40);
  assert.equal(j.guardado().orbes, 10);
  assert.equal(j.ejecutar("S.recordSupervivencia"), 55);
  assert.equal(j.ejecutar("S.orbes"), 11);
  assert.match(j.elemento("toast").textContent, /No se pudo guardar/);
  j.ejecutar('localStorage.setItem = original; acc("guardar")');
  assert.equal(j.guardado().recordSupervivencia, 55);
  assert.equal(j.guardado().orbes, 11);
});

test("supervivencia avanza y genera obstáculos aunque Chispa permanezca quieta", () => {
  const j = juego({ son: false });
  j.ejecutar("empezar(1, true); for (let i = 0; i < 70; i++) act(0.033)");
  assert.equal(j.ejecutar("px"), 90);
  assert.ok(j.ejecutar("dist") > 0);
  assert.ok(j.ejecutar("obs.length") > 0);
  const x = j.ejecutar("obs[0].x");
  j.ejecutar("act(0.033)");
  assert.ok(j.ejecutar("obs[0].x") < x);
  j.ejecutar("izquierda = true; act(0.033)");
  assert.ok(j.ejecutar("px") < 90);
});

test("el récord de supervivencia usa tiempo real y excluye pausas y orientación vertical", () => {
  const j = juego({ son: false });
  j.ejecutar("empezar(1, true); inv = Infinity; for (let i = 1; i <= 200; i++) bucle(i * 50)");
  assert.ok(Math.abs(j.ejecutar("tiempoSupervivencia") - 10) < 0.001);
  assert.ok(Math.abs(j.ejecutar("tt") - 10) < 0.001);
  j.ajustarReloj(10000);
  j.ejecutar("alternar(); bucle(15000)");
  j.ajustarReloj(15000);
  j.ejecutar("alternar(); bucle(15050)");
  j.ajustarReloj(15050);
  j.ejecutar("innerWidth = 390; innerHeight = 844; ajustar(); bucle(20000)");
  j.ajustarReloj(20000);
  j.ejecutar("innerWidth = 844; innerHeight = 390; ajustar(); bucle(20050)");
  assert.ok(Math.abs(j.ejecutar("tiempoSupervivencia") - 10.1) < 0.001);
  j.ejecutar("fin(false)");
  assert.equal(j.guardado().recordSupervivencia, 10);
  j.ejecutar("empezar(1, true)");
  assert.equal(j.ejecutar("tiempoSupervivencia"), 0);
});

test("una interrupción larga pausa supervivencia en lugar de simular tiempo sin control", () => {
  const j = juego({ son: false });
  j.ejecutar("empezar(1, true); bucle(2000)");
  assert.equal(j.ejecutar("modo"), "pausa");
  assert.equal(j.ejecutar("tiempoSupervivencia"), 0);
  assert.match(j.elemento("toast").textContent, /interrupción/);
});

test("la campaña mantiene el ritmo con pocos cuadros y pausa interrupciones largas", () => {
  for (const fps of [15, 60]) {
    const j = juego({ son: false, mus: false });
    j.ejecutar(`empezar(1); px = 160; derecha = true; for (let i = 1; i <= ${fps}; i++) bucle(i * 1000 / ${fps})`);
    assert.ok(Math.abs(j.ejecutar("tt") - 1) < 0.001);
    assert.ok(Math.abs(j.ejecutar("dist") - 220) < 0.001);
    j.ejecutar("bucle(2500)");
    assert.equal(j.ejecutar("modo"), "pausa");
    assert.match(j.elemento("toast").textContent, /interrupción/);
  }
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
  assert.equal(recargado.ejecutar("mon.length"), recargado.ejecutar("plats.filter(p => p.alta).length * 3"));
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
  j.ejecutar("S.mus = true; S.son = false; mt = 0; act(1)");
  assert.equal(j.ejecutar("notasPrueba"), 3);
});
