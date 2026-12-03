import 'package:flutter/material.dart';

// The same card from the theme: text roles, colour roles, 48 px targets, labelled icons and images.
const brand = Color(0xFF1F6FEB);

final theme = ThemeData(
  colorScheme: ColorScheme.fromSeed(seedColor: brand),
  textTheme: const TextTheme(bodyLarge: TextStyle(fontSize: 17)),
);

class SettingsCard extends StatelessWidget {
  const SettingsCard({super.key, required this.onClose});
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    final scheme = Theme.of(context).colorScheme;
    return Container(
      color: scheme.surface,
      padding: const EdgeInsets.all(16),
      child: Column(
        spacing: 8,
        children: [
          Text('Notifications', style: Theme.of(context).textTheme.titleMedium),
          IconButton(icon: const Icon(Icons.close), tooltip: 'Close', onPressed: onClose),
          Semantics(
            label: 'More options',
            button: true,
            child: GestureDetector(onTap: onClose, child: const Icon(Icons.more_horiz)),
          ),
          Image.asset('assets/hero.png', semanticLabel: 'A team planning on a whiteboard'),
          Image.asset('assets/divider.png', excludeFromSemantics: true),
        ],
      ),
    );
  }
}
