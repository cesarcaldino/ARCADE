import 'package:material_ui/material_ui.dart';

import '../datos/juegos.dart';

class TarjetaJuego extends StatelessWidget {
  const TarjetaJuego({
    super.key,
    required this.juego,
    required this.destacada,
    required this.onTap,
  });

  final Juego juego;
  final bool destacada;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 300),
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(28),
          gradient: LinearGradient(
            begin: Alignment.topLeft,
            end: Alignment.bottomRight,
            colors: juego.colores,
          ),
          border: Border.all(
            color: destacada ? Colors.amberAccent : Colors.white24,
            width: destacada ? 3 : 1,
          ),
          boxShadow: [
            BoxShadow(
              color: (destacada ? Colors.amberAccent : Colors.black)
                  .withValues(alpha: destacada ? 0.35 : 0.5),
              blurRadius: destacada ? 28 : 12,
              offset: const Offset(0, 8),
            ),
          ],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(26),
          child: Stack(
            children: [
              Positioned(
                right: -30,
                top: -20,
                child: Icon(
                  juego.icono,
                  size: 180,
                  color: Colors.white.withValues(alpha: 0.12),
                ),
              ),
              Padding(
                padding: const EdgeInsets.all(22),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Hero(
                      tag: 'icono-${juego.id}',
                      child: Icon(juego.icono, size: 44, color: Colors.white),
                    ),
                    const SizedBox(height: 12),
                    Text(
                      juego.titulo,
                      style: const TextStyle(
                        color: Colors.white,
                        fontSize: 22,
                        fontWeight: FontWeight.w800,
                      ),
                    ),
                    const SizedBox(height: 8),
                    Expanded(
                      child: Text(
                        juego.descripcion,
                        overflow: TextOverflow.fade,
                        style: const TextStyle(
                          color: Colors.white70,
                          fontSize: 14,
                          height: 1.35,
                        ),
                      ),
                    ),
                    Wrap(
                      spacing: 6,
                      runSpacing: 6,
                      children: [
                        for (final e in juego.etiquetas)
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 10,
                              vertical: 4,
                            ),
                            decoration: BoxDecoration(
                              color: Colors.black26,
                              borderRadius: BorderRadius.circular(20),
                            ),
                            child: Text(
                              e,
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 11,
                              ),
                            ),
                          ),
                      ],
                    ),
                    const SizedBox(height: 14),
                    AnimatedOpacity(
                      duration: const Duration(milliseconds: 250),
                      opacity: destacada ? 1 : 0,
                      child: const Row(
                        children: [
                          Icon(Icons.play_circle_fill, color: Colors.amberAccent),
                          SizedBox(width: 6),
                          Text(
                            'Toca para jugar',
                            style: TextStyle(
                              color: Colors.amberAccent,
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
