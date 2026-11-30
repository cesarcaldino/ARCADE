import 'package:flutter_test/flutter_test.dart';

import 'package:arcade/datos/juegos.dart';
import 'package:arcade/main.dart';
import 'package:arcade/widgets/tarjeta_juego.dart';

void main() {
  Juego destacado(WidgetTester tester) => tester
      .widgetList<TarjetaJuego>(find.byType(TarjetaJuego))
      .singleWhere((t) => t.destacada)
      .juego;

  testWidgets('El carrusel muestra el juego destacado', (tester) async {
    await tester.pumpWidget(const ArcadeApp());
    await tester.pump();

    expect(find.text('ARCADE LAB'), findsOneWidget);
    expect(destacado(tester), catalogoJuegos.first);
  });

  testWidgets('El carrusel avanza solo hacia abajo', (tester) async {
    await tester.pumpWidget(const ArcadeApp());
    await tester.pump(const Duration(seconds: 4));
    await tester.pumpAndSettle(const Duration(milliseconds: 100));

    // Retroceder una página desde el primer juego destaca el último.
    expect(destacado(tester), catalogoJuegos.last);
  });
}
