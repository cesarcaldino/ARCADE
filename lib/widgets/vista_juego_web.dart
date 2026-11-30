import 'dart:js_interop';
import 'dart:ui_web' as ui_web;

import 'package:material_ui/material_ui.dart';
import 'package:web/web.dart' as web;

import '../datos/juegos.dart';

/// Muestra el juego HTML dentro de un <iframe> en la versión web.
class VistaJuego extends StatelessWidget {
  const VistaJuego({super.key, required this.juego, required this.alCargar});

  final Juego juego;
  final VoidCallback alCargar;

  @override
  Widget build(BuildContext context) {
    return HtmlElementView.fromTagName(
      key: ValueKey(juego.id),
      tagName: 'iframe',
      onElementCreated: (elemento) {
        final iframe = elemento as web.HTMLIFrameElement;
        iframe
          ..src = ui_web.assetManager.getAssetUrl(juego.rutaAsset)
          ..allow = 'autoplay; fullscreen'
          ..style.border = 'none'
          ..style.width = '100%'
          ..style.height = '100%'
          ..style.backgroundColor = 'black';
        iframe.onload = (web.Event _) {
          // Da el foco al juego para que reciba las flechas del teclado.
          iframe.contentWindow?.focus();
          alCargar();
        }.toJS;
      },
    );
  }
}
