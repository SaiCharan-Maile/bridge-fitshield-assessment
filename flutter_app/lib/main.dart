import 'package:flutter/material.dart';
import 'screens/upload_screen.dart';

void main() => runApp(const BridgeApp());

class BridgeApp extends StatelessWidget {
  const BridgeApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Bridge by Fitshield',
      theme: ThemeData(colorSchemeSeed: Colors.green, useMaterial3: true),
      home: const UploadScreen(),
    );
  }
}