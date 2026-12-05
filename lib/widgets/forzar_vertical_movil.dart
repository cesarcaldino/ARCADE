import 'package:material_ui/material_ui.dart';

/// En Android/iOS la orientación se bloquea con SystemChrome; no hace falta girar.
class ForzarVertical extends StatelessWidget {
  const ForzarVertical({super.key, required this.child});

  final Widget child;

  @override
  Widget build(BuildContext context) => child;
}
