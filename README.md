# ARCADE

Aplicación móvil que carga videojuegos hechos con HTML, CSS y JavaScript.

## App Flutter

- `lib/pantallas/carrusel_juegos.dart`: carrusel vertical de tarjetas que bajan solas; tocar la tarjeta destacada abre el juego.
- `lib/pantallas/pantalla_juego.dart`: WebView a pantalla completa que carga `assets/juegos/<juego>/index.html`.
- `lib/datos/juegos.dart`: catálogo de juegos. Para añadir uno, agrega su entrada aquí y declara sus carpetas en `pubspec.yaml`.

```
flutter run
```

## Estructura

```
assets/juegos/
├── arcade/                 # Menú principal: abre Nila y Chispa dentro de un iframe
│   ├── index.html
│   ├── css/estilos.css
│   └── js/main.js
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
    ├── css/estilos.css
    └── js/
        ├── banco-preguntas.js   # Preguntas, separadas de la lógica
        └── juego.js
```

Cada juego es independiente: su `index.html` enlaza su propio CSS y JavaScript.

## Probar en local

```
cd assets/juegos && python3 -m http.server 8080
```

Abrir `http://localhost:8080/arcade/` (o la carpeta de cualquier juego).
