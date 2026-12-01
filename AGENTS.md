# Proyecto ARCADE – Guía de Desarrollo

## 1. Descripción general de ARCADE
ARCADE es una **aplicación Flutter** que actúa como un contenedor y catálogo de juegos independientes.
Cada juego se distribuye como una carpeta con su propio `index.html`, CSS y JavaScript.
La app sirve estos juegos en un **WebView** (Android/iOS) o en un **iframe** (Web). La navegación y el catálogo se gestionan en código Dart.

## 2. Arquitectura Flutter y su función como contenedor de juegos
* **Flutter** se encarga únicamente de la UI, navegación y de **cargar** los archivos estáticos de cada juego.
* No existe lógica de negocio de los juegos dentro de Flutter; todo el gameplay permanece dentro de las carpetas de `assets/juegos/`.
* El flujo de la app:
  1. Se muestra un carrusel con los juegos (`CarruselJuegos`).
  2. Al seleccionar uno, se navega a `PantallaJuego`, que muestra el juego en un WebView o iframe.

## 3. Funcionamiento del catálogo mediante `lib/datos/juegos.dart`
* El catálogo es una lista estática `catalogoJuegos` que contiene objetos `Juego`.
* Cada `Juego` tiene:
  - `id` (identificador único).
  - `titulo`, `descripcion`, `etiquetas`, `icono`, `colores`.
  - `rutaAsset`: construye la ruta a `assets/juegos/<id>/index.html`.
* La UI consume esta lista para construir el carrusel y pasar el objeto seleccionado a la pantalla de juego.

## 4. Funcionamiento de WebView en Android/iOS e iframe en Web
* **Móvil (Android/iOS)**: `VistaJuego` en `lib/widgets/vista_juego_movil.dart` usa el plugin `webview_flutter`.
  - Se crea un `WebViewController` y se llama a `loadFlutterAsset(juego.rutaAsset)`.
* **Web**: `VistaJuego` en `lib/widgets/vista_juego_web.dart` crea un `<iframe>` con `HtmlElementView.fromTagName`.
  - Se obtiene la URL del asset con `ui_web.assetManager.getAssetUrl(juego.rutaAsset)`.
* La selección entre ambos se realiza en `lib/widgets/vista_juego.dart` mediante imports condicionales:
  ```dart
  export 'vista_juego_movil.dart'
      if (dart.library.js_interop) 'vista_juego_web.dart';
  ```

## 5. Organización de los juegos dentro de `assets/juegos/`
* Cada juego tiene su propia carpeta: `assets/juegos/<id>/`.
* Dentro de esa carpeta deben existir al menos:
  - `index.html` (punto de entrada).
  - `css/` con los estilos.
  - `js/` con el código JavaScript.
* Los archivos de cada juego son referenciados directamente por el `WebView`/iframe; no se mezclan con los de otros juegos.

## 6. Reglas de desarrollo establecidas
1. **No modificar archivos de Flutter** cuando el trabajo solicitado corresponda exclusivamente a un juego.
2. Mantener separados los archivos HTML, CSS y JavaScript de cada juego.
3. Evitar dependencias externas innecesarias.
4. Mantener compatibilidad con navegadores y WebView móvil.
5. No modificar otros juegos cuando se trabaje en uno específico.
6. Antes de modificar archivos, analizar sus dependencias.
7. Antes de finalizar, revisar errores y comprobar que las funcionalidades solicitadas estén implementadas.
8. No eliminar ni reemplazar funcionalidades existentes sin autorización.
9. Explicar los cambios realizados y enumerar los archivos modificados.
10. Preguntar antes de realizar modificaciones que afecten la arquitectura general.

## 7. Procedimiento para incorporar nuevos juegos
1. **Añadir los archivos** del nuevo juego a `assets/juegos/<nuevo-id>/` (con `index.html`, `css/`, `js/`).
2. **Actualizar `pubspec.yaml`** para incluir las rutas de los assets:
   ```yaml
   flutter:
     assets:
       - assets/juegos/<nuevo-id>/
       - assets/juegos/<nuevo-id>/css/
       - assets/juegos/<nuevo-id>/js/
   ```
3. **Añadir un objeto `Juego`** a `catalogoJuegos` en `lib/datos/juegos.dart` con el mismo `id` y demás metadatos.
4. **Revisar** que la ruta `rutaAsset` apunte correctamente.
5. **Probar** en las tres plataformas (Android, iOS, Web) para confirmar que se carga sin errores.

## 8. Reglas para evitar modificaciones innecesarias
* **Flutter**: No tocar código de Flutter a menos que el cambio sea requerido por un juego (por ejemplo, un ajuste de UI que afecte a todos los juegos). Preguntar siempre antes de hacer cambios.
* **Otros juegos**: Cuando trabajes en un juego, edita únicamente sus archivos internos. No modificar `catalogoJuegos` ni la lógica de carga a menos que sea parte de la incorporación del juego.

## 9. Criterios de revisión y pruebas antes de finalizar cualquier tarea
* **Revisión de código**: Asegurarse de que no hay líneas de código comentado innecesario, que los nombres de archivos siguen la convención y que los imports están correctos.
* **Pruebas de funcionamiento**: Ejecutar la app en Android, iOS y Web. Confirmar que el carrusel muestra todos los juegos y que cada juego se carga sin errores.
* **Validación de assets**: Revisar que `pubspec.yaml` incluya todas las rutas de assets y que `flutter pub get` no reporte advertencias.
* **Documentación**: Si se han añadido nuevos juegos, actualizar `catalogoJuegos` y documentar en este archivo la adición.
* **Pruebas de regresión**: Ejecutar el test `test/widget_test.dart` y cualquier test adicional disponible.

---
**Ubicación**: `ARCADE/AGENTS.md`
