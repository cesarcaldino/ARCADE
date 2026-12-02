# ARCADE

Aplicación móvil que carga videojuegos hechos con HTML, CSS y JavaScript.

## App Flutter

- `lib/pantallas/carrusel_juegos.dart`: carrusel vertical de tarjetas que bajan solas; tocar la tarjeta destacada abre el juego.
- `lib/pantallas/pantalla_juego.dart`: pantalla completa que carga `assets/juegos/<juego>/index.html` mediante `lib/widgets/vista_juego.dart` (WebView en Android/iOS, `<iframe>` en web).
- `lib/datos/juegos.dart`: catálogo de juegos. Para añadir uno, agrega su entrada aquí y declara sus carpetas en `pubspec.yaml`.

```
flutter run              # móvil
flutter run -d chrome    # web
flutter build web        # genera build/web para publicar
```

## Estructura

```
assets/juegos/
├── nila-serpiente/         # Nila, serpiente de Eldoria
│   ├── index.html
│   ├── css/estilos.css
│   └── js/juego.js
├── chispa-nucleo-solar/    # Chispa y el Núcleo Solar
│   ├── index.html
│   ├── css/estilos.css
│   └── js/juego.js
└── trivia-futbol/          # Trivia Football Arcade
    ├── index.html
    ├── css/
    │   ├── estilos.css
    │   └── mi-liga.css
    └── js/
        ├── banco-preguntas.js   # Preguntas, separadas de la lógica
        ├── juego.js
        └── mi-liga/             # Gestión local de equipos, liga y estadísticas
            ├── modelo.js
            ├── calendario.js
            ├── estadisticas.js
            ├── partidos.js
            ├── ui.js
            └── tests/
```

Cada juego es independiente: su `index.html` enlaza su propio CSS y JavaScript.

## Probar en local

```
cd assets/juegos && python3 -m http.server 8080
```

Abrir la carpeta de cualquier juego, p. ej. `http://localhost:8080/nila-serpiente/`.

Pruebas de Mi Liga:

```
cd assets/juegos/trivia-futbol && node --test js/mi-liga/tests/mi-liga.test.cjs
```

## Compartir en un solo archivo

```
python3 tool/generar_html.py
```

Genera `build/arcade.html`: un único archivo con el carrusel y todos los juegos incrustados (CSS y JS incluidos). Se abre con doble clic, sin servidor ni internet. Lee el catálogo de `lib/datos/juegos.dart`, así que basta con volver a ejecutarlo al añadir juegos.
