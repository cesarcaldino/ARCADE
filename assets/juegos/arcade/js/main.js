  const $ = id => document.getElementById(id);
  const leer = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };

  function estados() {                          // resumen del progreso de cada juego
    const d = Number(leer("snake-desbloqueado")), r = Number(leer("snake-record")) || 0;
    $("e-snake").textContent = d ? "Región " + d + " desbloqueada · Récord: " + r : "Aún sin partidas";
    let c = {}; try { c = JSON.parse(leer("chispa") || "{}"); } catch (e) {}
    const est = Object.values(c.est || {}).reduce((a, b) => a + b, 0);
    $("e-chispa").textContent = c.des ? "Región " + c.des + " desbloqueada · " + est + " ★ · " + (c.orbes || 0) + " orbes" : "Aún sin partidas";
  }

  const rutas = { snake: "../nila-serpiente/index.html", chispa: "../chispa-nucleo-solar/index.html" };

  function abrir(id) {                          // carga el juego elegido dentro de la app
    const f = document.createElement("iframe");
    f.title = id === "snake" ? "Nila, serpiente de Eldoria" : "Chispa y el Núcleo Solar";
    f.setAttribute("allow", "autoplay; fullscreen");
    f.addEventListener("load", () => { try { f.contentWindow.focus(); } catch (e) {} });
    f.src = rutas[id];
    $("juego").prepend(f); $("juego").hidden = false; document.body.style.overflow = "hidden";
  }
  function cerrar() {
    const f = $("juego").querySelector("iframe"); if (f) f.remove();   // al quitarlo se detienen el sonido y la animación
    $("juego").hidden = true; document.body.style.overflow = ""; estados();
  }

  document.querySelectorAll("[data-juego]").forEach(b => b.addEventListener("click", () => abrir(b.dataset.juego)));
  let armado = 0;                               // salir pide un segundo toque para evitar toques accidentales
  $("salir").addEventListener("click", e => {
    const b = e.currentTarget;
    if (armado) { clearTimeout(armado); armado = 0; b.textContent = "⌂"; cerrar(); return; }
    b.textContent = "¿Salir?";
    armado = setTimeout(() => { armado = 0; b.textContent = "⌂"; }, 2200);
  });
  estados();
