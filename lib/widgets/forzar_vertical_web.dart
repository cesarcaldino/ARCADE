import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:web/web.dart' as web;

/// En navegadores móviles/tablet, si la pantalla está en horizontal gira el
/// contenido 90° para que siga viéndose en vertical. En escritorio no hace nada.
class ForzarVertical extends StatelessWidget {
  const ForzarVertical({super.key, required this.child});

  final Widget child;

  static bool get _esTactil =>
      defaultTargetPlatform == TargetPlatform.android ||
      defaultTargetPlatform == TargetPlatform.iOS;

  // Compensa el giro del dispositivo según el ángulo reportado por el navegador.
  static int _cuartosDeGiro() {
    final angulo = web.window.screen.orientation.angle % 360;
    return angulo == 270 ? 1 : 3;
  }

  @override
  Widget build(BuildContext context) {
    final datos = MediaQuery.of(context);
    if (!_esTactil || datos.size.width <= datos.size.height) return child;

    final giros = _cuartosDeGiro();
    EdgeInsets girar(EdgeInsets e) => giros == 3
        ? EdgeInsets.fromLTRB(e.bottom, e.left, e.top, e.right)
        : EdgeInsets.fromLTRB(e.top, e.right, e.bottom, e.left);

    return RotatedBox(
      quarterTurns: giros,
      child: MediaQuery(
        data: datos.copyWith(
          size: datos.size.flipped,
          padding: girar(datos.padding),
          viewPadding: girar(datos.viewPadding),
          viewInsets: girar(datos.viewInsets),
        ),
        child: child,
      ),
    );
  }
}
