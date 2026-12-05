import 'dart:async';

import 'package:flutter/services.dart';
import 'package:material_ui/material_ui.dart';

import '../datos/juegos.dart';
import '../widgets/forzar_vertical.dart';
import '../widgets/tarjeta_juego.dart';
import 'pantalla_juego.dart';

/// Carrusel vertical infinito: las tarjetas bajan solas de arriba hacia abajo
/// y se pausa mientras el usuario lo manipula.
class CarruselJuegos extends StatefulWidget {
  const CarruselJuegos({super.key, this.juegos = catalogoJuegos});

  final List<Juego> juegos;

  @override
  State<CarruselJuegos> createState() => _CarruselJuegosState();
}

class _CarruselJuegosState extends State<CarruselJuegos> {
  static const _intervalo = Duration(seconds: 4);
  // Página inicial alta para poder retroceder "infinitamente".
  static const _paginaBase = 10000;

  late final PageController _controlador;
  Timer? _temporizador;
  late int _pagina;

  @override
  void initState() {
    super.initState();
    _pagina = _paginaBase - _paginaBase % widget.juegos.length;
    _controlador = PageController(initialPage: _pagina, viewportFraction: 0.62);
    _fijarVertical();
    _iniciarAutoavance();
  }

  @override
  void dispose() {
    _temporizador?.cancel();
    _controlador.dispose();
    super.dispose();
  }

  // La pantalla principal siempre en vertical; los juegos pueden rotar libremente.
  void _fijarVertical() => SystemChrome.setPreferredOrientations(const [
    DeviceOrientation.portraitUp,
  ]);

  void _liberarOrientacion() =>
      SystemChrome.setPreferredOrientations(DeviceOrientation.values);

  Juego _juegoEn(int pagina) => widget.juegos[pagina % widget.juegos.length];

  void _iniciarAutoavance() {
    _temporizador?.cancel();
    _temporizador = Timer.periodic(_intervalo, (_) {
      if (!_controlador.hasClients) return;
      // Ir a la página anterior hace que las tarjetas se desplacen hacia abajo.
      _controlador.previousPage(
        duration: const Duration(milliseconds: 700),
        curve: Curves.easeInOutCubic,
      );
    });
  }

  void _detenerAutoavance() => _temporizador?.cancel();

  Future<void> _alTocar(int pagina) async {
    if (pagina != _pagina) {
      _detenerAutoavance();
      await _controlador.animateToPage(
        pagina,
        duration: const Duration(milliseconds: 400),
        curve: Curves.easeOut,
      );
      _iniciarAutoavance();
      return;
    }
    _detenerAutoavance();
    _liberarOrientacion();
    await Navigator.of(context).push(
      PageRouteBuilder<void>(
        transitionDuration: const Duration(milliseconds: 450),
        pageBuilder: (_, _, _) => PantallaJuego(juego: _juegoEn(pagina)),
        transitionsBuilder: (_, animacion, _, hijo) => FadeTransition(
          opacity: animacion,
          child: ScaleTransition(
            scale: Tween(begin: 0.92, end: 1.0).animate(
              CurvedAnimation(parent: animacion, curve: Curves.easeOutCubic),
            ),
            child: hijo,
          ),
        ),
      ),
    );
    _fijarVertical();
    if (mounted) _iniciarAutoavance();
  }

  @override
  Widget build(BuildContext context) {
    return ForzarVertical(
      child: Scaffold(
        backgroundColor: const Color(0xFF0F121B),
        body: SafeArea(
          child: Column(
            children: [
              const Padding(
                padding: EdgeInsets.fromLTRB(24, 24, 24, 4),
                child: Text(
                  'ARCADE LAB',
                  style: TextStyle(
                    color: Colors.white,
                    fontSize: 34,
                    fontWeight: FontWeight.w900,
                    letterSpacing: 6,
                  ),
                ),
              ),
              const Text(
                'Elige tu aventura',
                style: TextStyle(color: Colors.white54, fontSize: 15),
              ),
              Expanded(
                child: NotificationListener<ScrollNotification>(
                  onNotification: (n) {
                    if (n is ScrollStartNotification && n.dragDetails != null) {
                      _detenerAutoavance();
                    } else if (n is ScrollEndNotification) {
                      if (_temporizador?.isActive != true) _iniciarAutoavance();
                    }
                    return false;
                  },
                  child: PageView.builder(
                    controller: _controlador,
                    scrollDirection: Axis.vertical,
                    onPageChanged: (p) => setState(() => _pagina = p),
                    itemBuilder: (context, i) => AnimatedBuilder(
                      animation: _controlador,
                      builder: (context, hijo) {
                        double pagina = _pagina.toDouble();
                        if (_controlador.hasClients &&
                            _controlador.position.haveDimensions) {
                          pagina = _controlador.page ?? pagina;
                        }
                        final distancia = (i - pagina).abs().clamp(0.0, 1.0);
                        return Opacity(
                          opacity: 1 - distancia * 0.5,
                          child: Transform.scale(
                            scale: 1 - distancia * 0.18,
                            child: hijo,
                          ),
                        );
                      },
                      child: Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 28,
                          vertical: 10,
                        ),
                        child: TarjetaJuego(
                          juego: _juegoEn(i),
                          destacada: i == _pagina,
                          onTap: () => _alTocar(i),
                        ),
                      ),
                    ),
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(bottom: 16, top: 4),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    for (var j = 0; j < widget.juegos.length; j++)
                      AnimatedContainer(
                        duration: const Duration(milliseconds: 250),
                        margin: const EdgeInsets.symmetric(horizontal: 4),
                        width: j == _pagina % widget.juegos.length ? 22 : 8,
                        height: 8,
                        decoration: BoxDecoration(
                          color: j == _pagina % widget.juegos.length
                              ? Colors.amberAccent
                              : Colors.white24,
                          borderRadius: BorderRadius.circular(4),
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
