import 'package:material_ui/material_ui.dart';

/// Juego HTML empaquetado en `assets/juegos/<carpeta>/index.html`.
class Juego {
  const Juego({
    required this.id,
    required this.titulo,
    required this.descripcion,
    required this.etiquetas,
    required this.icono,
    required this.colores,
  });

  final String id;
  final String titulo;
  final String descripcion;
  final List<String> etiquetas;
  final IconData icono;
  final List<Color> colores;

  String get rutaAsset => 'assets/juegos/$id/index.html';
}

const List<Juego> catalogoJuegos = [
  Juego(
    id: 'nila-serpiente',
    titulo: 'Nila, serpiente de Eldoria',
    descripcion:
        'Una serpiente medieval que come, crece y esquiva obstáculos para romper el hechizo del Archimago.',
    etiquetas: ['10 regiones', 'Desliza o usa flechas', 'Logros'],
    icono: Icons.castle_rounded,
    colores: [Color(0xFF5F9F4F), Color(0xFF2F7D3A)],
  ),
  Juego(
    id: 'chispa-nucleo-solar',
    titulo: 'Chispa y el Núcleo Solar',
    descripcion:
        'Un robot que corre, salta y dispara por diez regiones con jefes, armas, tienda y bifurcaciones.',
    etiquetas: ['Saltos y disparos', '10 jefes', 'Para celular'],
    icono: Icons.smart_toy_rounded,
    colores: [Color(0xFF2A1458), Color(0xFF0F1330)],
  ),
  Juego(
    id: 'trivia-futbol',
    titulo: 'Trivia Football Arcade',
    descripcion:
        'Responde preguntas de fútbol antes de que se acabe el tiempo y evita los goles en contra.',
    etiquetas: ['Preguntas', 'Contrarreloj', 'Niveles'],
    icono: Icons.sports_soccer_rounded,
    colores: [Color(0xFF1B8A3A), Color(0xFF0B3D1C)],
  ),
];
