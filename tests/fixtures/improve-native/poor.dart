import 'package:flutter/material.dart';

// A settings card with the usual problems: literal sizes and colours, clamped text, small unlabelled targets.
class SettingsCard extends StatelessWidget {
  const SettingsCard({super.key, required this.onClose});
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    return MediaQuery(
      data: MediaQuery.of(context).copyWith(textScaler: TextScaler.noScaling),
      child: Container(
        color: Colors.white,
        padding: const EdgeInsets.all(13),
        child: Column(
          children: [
            const Text('Notifications', style: TextStyle(fontSize: 15, color: Color(0xFFAAAAAA))),
            SizedBox(
              width: 32,
              height: 32,
              child: IconButton(icon: const Icon(Icons.close), onPressed: onClose),
            ),
            GestureDetector(
              onTap: onClose,
              child: const Icon(Icons.more_horiz),
            ),
            Image.asset('assets/hero.png'),
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 10),
              child: MediaQuery.withClampedTextScaling(maxScaleFactor: 1.3, child: const Text('Body')),
            ),
          ],
        ),
      ),
    );
  }
}
