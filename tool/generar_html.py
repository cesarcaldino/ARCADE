#!/usr/bin/env python3
"""Genera un único .html autocontenido con el carrusel y todos los juegos.

Uso: python3 tool/generar_html.py [salida]   (por defecto build/arcade.html)

Lee el catálogo de lib/datos/juegos.dart e incrusta el CSS y JS de cada
assets/juegos/<id>/index.html, así el archivo funciona sin servidor ni internet.
"""
import json
import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
CATALOGO = RAIZ / "lib" / "datos" / "juegos.dart"
JUEGOS = RAIZ / "assets" / "juegos"

# Equivalentes de los iconos de Material usados en el catálogo.
EMOJIS = {
    "castle_rounded": "🏰",
    "smart_toy_rounded": "🤖",
    "sports_soccer_rounded": "⚽",
}


def cadena_dart(texto):
    """Une literales Dart adyacentes ('a' 'b') y quita las comillas."""
    partes = re.findall(r"'((?:[^'\\]|\\.)*)'", texto)
    return "".join(p.replace("\\'", "'") for p in partes)


def leer_catalogo():
    fuente = CATALOGO.read_text(encoding="utf-8")
    juegos = []
    for bloque in re.findall(r"Juego\((.*?)\n\s*\),", fuente, re.S):
        bloque += "\n fin:"

        def campo(nombre):
            return re.search(rf"{nombre}:\s*(.*?),\s*\n\s*\w+:", bloque, re.S).group(1)

        icono = re.search(r"Icons\.(\w+)", bloque).group(1)
        colores = re.findall(r"Color\(0x[0-9A-Fa-f]{2}([0-9A-Fa-f]{6})\)", bloque)
        juegos.append({
            "id": cadena_dart(campo("id")),
            "titulo": cadena_dart(campo("titulo")),
            "descripcion": cadena_dart(campo("descripcion")),
            "etiquetas": re.findall(r"'([^']*)'", campo("etiquetas")),
            "icono": EMOJIS.get(icono, "🎮"),
            "colores": ["#" + c for c in colores],
        })
    if not juegos:
        sys.exit(f"No se encontraron juegos en {CATALOGO}")
    return juegos


def incrustar_juego(id_juego):
    carpeta = JUEGOS / id_juego
    html = (carpeta / "index.html").read_text(encoding="utf-8")

    def css(m):
        contenido = (carpeta / m.group(1)).read_text(encoding="utf-8")
        return "<style>\n" + contenido.replace("</style", "<\\/style") + "\n</style>"

    def js(m):
        contenido = (carpeta / m.group(1)).read_text(encoding="utf-8")
        return "<script>\n" + contenido.replace("</script", "<\\/script") + "\n</script>"

    html = re.sub(r'<link[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>', css, html)
    html = re.sub(r'<script[^>]*src="([^"]+)"[^>]*>\s*</script>', js, html)
    return html


PLANTILLA = r"""<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>ARCADE LAB</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; height: 100%; background: #0F121B; color: #fff;
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; overflow: hidden; }
  #menu { height: 100%; display: flex; flex-direction: column; align-items: center; }
  h1 { margin: 24px 0 4px; font-size: 34px; font-weight: 900; letter-spacing: 6px; }
  .sub { color: rgba(255,255,255,.54); font-size: 15px; }
  #carrusel { position: relative; flex: 1; width: 100%; max-width: 480px; overflow: hidden;
    touch-action: none; user-select: none; }
  .tarjeta { position: absolute; left: 28px; right: 28px; top: 50%; height: 62%; padding: 22px;
    border-radius: 28px; border: 1px solid rgba(255,255,255,.24); overflow: hidden; cursor: pointer;
    display: flex; flex-direction: column;
    transition: transform .7s cubic-bezier(.65,0,.35,1), opacity .7s, box-shadow .3s, border-color .3s;
    box-shadow: 0 8px 12px rgba(0,0,0,.5); }
  .tarjeta.destacada { border: 3px solid #FFD740; box-shadow: 0 8px 28px rgba(255,215,64,.35); }
  .tarjeta .fondo { position: absolute; right: -30px; top: -20px; font-size: 150px; opacity: .12;
    pointer-events: none; }
  .tarjeta .icono { font-size: 40px; }
  .tarjeta h2 { margin: 12px 0 8px; font-size: 22px; font-weight: 800; }
  .tarjeta p { margin: 0; flex: 1; overflow: hidden; color: rgba(255,255,255,.7); font-size: 14px; line-height: 1.35; }
  .etiquetas { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
  .etiquetas span { background: rgba(0,0,0,.26); border-radius: 20px; padding: 4px 10px; font-size: 11px; }
  .jugar { margin-top: 14px; color: #FFD740; font-weight: 700; opacity: 0; transition: opacity .25s; }
  .destacada .jugar { opacity: 1; }
  #puntos { display: flex; gap: 8px; padding: 4px 0 16px; }
  #puntos i { width: 8px; height: 8px; border-radius: 4px; background: rgba(255,255,255,.24); transition: all .25s; }
  #puntos i.activo { width: 22px; background: #FFD740; }
  #pantalla { position: fixed; inset: 0; z-index: 100; background: #000; display: none; }
  #pantalla.abierta { display: block; }
  #pantalla iframe { width: 100%; height: 100%; border: 0; display: block; }
  #volver { position: fixed; top: calc(8px + env(safe-area-inset-top)); left: 8px; z-index: 2;
    width: 48px; height: 48px; border-radius: 50%; border: 0; background: rgba(0,0,0,.54);
    color: #fff; font-size: 24px; cursor: pointer; }
</style>
</head>
<body>
<div id="menu">
  <h1>ARCADE LAB</h1>
  <div class="sub">Elige tu aventura</div>
  <div id="carrusel"></div>
  <div id="puntos"></div>
</div>
<div id="pantalla">
  <button id="volver" title="Volver a los juegos" aria-label="Volver a los juegos">←</button>
</div>
<script id="datos" type="application/json">__DATOS__</script>
<script>
(() => {
  const { juegos, html } = JSON.parse(document.getElementById("datos").textContent);
  const n = juegos.length;
  const carrusel = document.getElementById("carrusel");
  const puntos = document.getElementById("puntos");
  const pantalla = document.getElementById("pantalla");
  const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  let actual = 0;
  let temporizador = null;
  let ruedaBloqueada = false;

  const tarjetas = juegos.map((j, i) => {
    const t = document.createElement("div");
    t.className = "tarjeta";
    t.style.background = `linear-gradient(135deg, ${j.colores.join(", ")})`;
    t.innerHTML = `<div class="fondo">${j.icono}</div><div class="icono">${j.icono}</div>
      <h2>${esc(j.titulo)}</h2><p>${esc(j.descripcion)}</p>
      <div class="etiquetas">${j.etiquetas.map((e) => `<span>${esc(e)}</span>`).join("")}</div>
      <div class="jugar">▶ Toca para jugar</div>`;
    t.addEventListener("click", () => {
      if (i === actual) abrir(i);
      else { ir(i); reiniciar(); }
    });
    carrusel.appendChild(t);
    puntos.appendChild(document.createElement("i"));
    return t;
  });

  function pintar() {
    tarjetas.forEach((t, i) => {
      // Desplazamiento circular respecto a la tarjeta destacada: -1, 0, 1...
      let d = (i - actual) % n;
      if (d > n / 2) d -= n;
      if (d < -n / 2) d += n;
      const distancia = Math.min(Math.abs(d), 1);
      t.style.transform = `translateY(calc(-50% + ${d * 106}%)) scale(${1 - distancia * 0.18})`;
      t.style.opacity = Math.abs(d) > 1 ? 0 : 1 - distancia * 0.5;
      t.style.zIndex = 10 - Math.abs(d);
      t.classList.toggle("destacada", d === 0);
    });
    [...puntos.children].forEach((p, i) => p.classList.toggle("activo", i === actual));
  }

  const ir = (i) => { actual = ((i % n) + n) % n; pintar(); };
  // Retroceder hace que las tarjetas bajen, igual que en la app.
  const reiniciar = () => { clearInterval(temporizador); temporizador = setInterval(() => ir(actual - 1), 4000); };

  function abrir(i) {
    clearInterval(temporizador);
    const iframe = document.createElement("iframe");
    iframe.title = juegos[i].titulo;
    iframe.allow = "autoplay; fullscreen";
    iframe.srcdoc = html[juegos[i].id];
    // Da el foco al juego para que reciba las flechas del teclado.
    iframe.onload = () => iframe.contentWindow.focus();
    pantalla.appendChild(iframe);
    pantalla.classList.add("abierta");
  }

  document.getElementById("volver").addEventListener("click", () => {
    pantalla.querySelector("iframe")?.remove();
    pantalla.classList.remove("abierta");
    reiniciar();
  });

  let inicioY = null;
  carrusel.addEventListener("pointerdown", (e) => { inicioY = e.clientY; });
  carrusel.addEventListener("pointerup", (e) => {
    if (inicioY === null) return;
    const dy = e.clientY - inicioY;
    inicioY = null;
    if (Math.abs(dy) > 40) { ir(actual + (dy < 0 ? 1 : -1)); reiniciar(); }
  });
  carrusel.addEventListener("wheel", (e) => {
    e.preventDefault();
    if (Math.abs(e.deltaY) < 20 || ruedaBloqueada) return;
    ruedaBloqueada = true;
    setTimeout(() => (ruedaBloqueada = false), 500);
    ir(actual + (e.deltaY > 0 ? 1 : -1));
    reiniciar();
  }, { passive: false });
  document.addEventListener("keydown", (e) => {
    if (pantalla.classList.contains("abierta")) return;
    if (e.key === "ArrowUp") { ir(actual - 1); reiniciar(); }
    else if (e.key === "ArrowDown") { ir(actual + 1); reiniciar(); }
    else if (e.key === "Enter") abrir(actual);
  });

  pintar();
  reiniciar();
})();
</script>
</body>
</html>
"""


def main():
    salida = Path(sys.argv[1]) if len(sys.argv) > 1 else RAIZ / "build" / "arcade.html"
    juegos = leer_catalogo()
    datos = {"juegos": juegos, "html": {j["id"]: incrustar_juego(j["id"]) for j in juegos}}
    # "<\/" evita que un "</script>" dentro de los juegos cierre el bloque de datos.
    json_datos = json.dumps(datos, ensure_ascii=False).replace("</", "<\\/")
    salida.parent.mkdir(parents=True, exist_ok=True)
    salida.write_text(PLANTILLA.replace("__DATOS__", json_datos), encoding="utf-8")
    print(f"Generado {salida} ({salida.stat().st_size // 1024} KB, {len(juegos)} juegos)")


if __name__ == "__main__":
    main()
