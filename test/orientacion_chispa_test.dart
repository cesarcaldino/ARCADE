import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:material_ui/material_ui.dart';
import 'package:webview_flutter_platform_interface/webview_flutter_platform_interface.dart';

import 'package:arcade/datos/juegos.dart';
import 'package:arcade/widgets/vista_juego_movil.dart';

class _WebViewDePrueba extends WebViewPlatform {
  @override
  PlatformWebViewController createPlatformWebViewController(
    PlatformWebViewControllerCreationParams params,
  ) => _ControladorDePrueba(params);

  @override
  PlatformNavigationDelegate createPlatformNavigationDelegate(
    PlatformNavigationDelegateCreationParams params,
  ) => _NavegacionDePrueba(params);

  @override
  PlatformWebViewWidget createPlatformWebViewWidget(
    PlatformWebViewWidgetCreationParams params,
  ) => _WidgetDePrueba(params);
}

class _ControladorDePrueba extends PlatformWebViewController {
  _ControladorDePrueba(super.params) : super.implementation();

  @override
  Future<void> setJavaScriptMode(JavaScriptMode javaScriptMode) async {}

  @override
  Future<void> setBackgroundColor(Color color) async {}

  @override
  Future<void> setPlatformNavigationDelegate(
    PlatformNavigationDelegate handler,
  ) async {}

  @override
  Future<void> loadFlutterAsset(String key) async {}
}

class _NavegacionDePrueba extends PlatformNavigationDelegate {
  _NavegacionDePrueba(super.params) : super.implementation();

  @override
  Future<void> setOnPageFinished(PageEventCallback onPageFinished) async {}
}

class _WidgetDePrueba extends PlatformWebViewWidget {
  _WidgetDePrueba(super.params) : super.implementation();

  @override
  Widget build(BuildContext context) => const SizedBox();
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  WebViewPlatform.instance = _WebViewDePrueba();

  testWidgets('los juegos no modifican la orientación del dispositivo', (
    tester,
  ) async {
    final orientaciones = <Object?>[];
    final messenger = tester.binding.defaultBinaryMessenger;
    messenger.setMockMethodCallHandler(SystemChannels.platform, (call) async {
      if (call.method == 'SystemChrome.setPreferredOrientations') {
        orientaciones.add(call.arguments);
      }
      return null;
    });
    addTearDown(
      () => messenger.setMockMethodCallHandler(SystemChannels.platform, null),
    );

    for (final juego in catalogoJuegos) {
      await tester.pumpWidget(
        MaterialApp(
          home: VistaJuego(juego: juego, alCargar: () {}),
        ),
      );
      await tester.pumpWidget(const SizedBox());
    }
    expect(orientaciones, isEmpty);
  });
}
