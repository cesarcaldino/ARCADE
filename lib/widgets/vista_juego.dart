// En web se usa un <iframe>; en Android/iOS, webview_flutter.
export 'vista_juego_movil.dart'
    if (dart.library.js_interop) 'vista_juego_web.dart';
