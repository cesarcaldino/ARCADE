import 'package:material_ui/material_ui.dart';
import 'package:webview_flutter/webview_flutter.dart';

import '../datos/juegos.dart';

/// Muestra el juego HTML dentro de un WebView nativo.
class VistaJuego extends StatefulWidget {
  const VistaJuego({super.key, required this.juego, required this.alCargar});

  final Juego juego;
  final VoidCallback alCargar;

  @override
  State<VistaJuego> createState() => _VistaJuegoState();
}

class _VistaJuegoState extends State<VistaJuego> {
  late final WebViewController _controlador;

  @override
  void initState() {
    super.initState();
    _controlador = WebViewController()
      ..setJavaScriptMode(JavaScriptMode.unrestricted)
      ..setBackgroundColor(Colors.black)
      ..setNavigationDelegate(
        NavigationDelegate(onPageFinished: (_) => widget.alCargar()),
      )
      ..loadFlutterAsset(widget.juego.rutaAsset);
  }

  @override
  Widget build(BuildContext context) =>
      WebViewWidget(controller: _controlador);
}
