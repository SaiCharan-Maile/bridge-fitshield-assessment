import 'dart:async';
import 'package:flutter/material.dart';
import 'package:file_picker/file_picker.dart';
import '../mock/api.dart';
import 'review_screen.dart';

class UploadScreen extends StatefulWidget {
  const UploadScreen({super.key});
  @override
  State<UploadScreen> createState() => _UploadScreenState();
}

class _UploadScreenState extends State<UploadScreen> {
  PlatformFile? _selectedFile;
  bool _isUploading = false;
  bool _isProcessing = false;
  String? _errorMessage;

  // Countdown
  Timer? _countdownTimer;
  int _secondsLeft = 24 * 60 * 60; // 24 hours

  @override
  void dispose() {
    _countdownTimer?.cancel();
    super.dispose();
  }

  Future<void> _pickFile() async {
    final result = await FilePicker.platform.pickFiles(
      type: FileType.custom,
      allowedExtensions: ['pdf', 'jpg', 'jpeg', 'png', 'webp'],
    );
    if (!mounted) return; // ← mandatory after every await
    if (result != null) {
      final file = result.files.first;
      if (file.size > 10 * 1024 * 1024) {
        setState(() => _errorMessage = 'File too large. Maximum size is 10MB.');
        return;
      }
      setState(() { _selectedFile = file; _errorMessage = null; });
    }
  }

  Future<void> _uploadFile() async {
    if (_selectedFile == null) return;
    setState(() { _isUploading = true; _errorMessage = null; });

    try {
      await uploadMenu('restro_001');
      if (!mounted) return; // ← mandatory
      setState(() { _isUploading = false; _isProcessing = true; });
      _startCountdown();
    } catch (e) {
      if (!mounted) return; // ← mandatory
      setState(() { _isUploading = false; _errorMessage = 'Upload failed. Please retry.'; });
    }
  }

  void _startCountdown() {
    _countdownTimer = Timer.periodic(const Duration(seconds: 1), (timer) {
      if (!mounted) { timer.cancel(); return; }
      if (_secondsLeft <= 0) {
        timer.cancel();
        _navigateToReview();
      } else {
        setState(() => _secondsLeft--);
      }
    });
  }

  void _navigateToReview() {
    Navigator.of(context).push(
      PageRouteBuilder(  // custom transition — required
        pageBuilder: (_, animation, __) => const ReviewScreen(),
        transitionsBuilder: (_, animation, __, child) {
          return FadeTransition(opacity: animation, child: child);
        },
        transitionDuration: const Duration(milliseconds: 500),
      ),
    );
  }

  String _formatCountdown() {
    final h = (_secondsLeft ~/ 3600).toString().padLeft(2, '0');
    final m = ((_secondsLeft % 3600) ~/ 60).toString().padLeft(2, '0');
    final s = (_secondsLeft % 60).toString().padLeft(2, '0');
    return '$h:$m:$s';
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Bridge by Fitshield')),
      body: _isProcessing ? _buildCountdownView() : _buildUploadView(),
    );
  }

  Widget _buildUploadView() {
    return Padding(
      padding: const EdgeInsets.all(24),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Welcome card
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
                const Text('Welcome, Raj Mehta', style: TextStyle(fontSize: 20, fontWeight: FontWeight.bold)),
                const SizedBox(height: 4),
                const Text('Spice Garden · Professional Plan', style: TextStyle(color: Colors.grey)),
              ]),
            ),
          ),
          const SizedBox(height: 24),

          // File picker area
          GestureDetector(
            onTap: _pickFile,
            child: AnimatedContainer(
              duration: const Duration(milliseconds: 300),
              width: double.infinity,
              height: 160,
              decoration: BoxDecoration(
                border: Border.all(
                  color: _selectedFile != null ? Colors.green : Colors.grey,
                  width: 2,
                  style: BorderStyle.solid,
                ),
                borderRadius: BorderRadius.circular(12),
                color: _selectedFile != null ? Colors.green.withOpacity(0.05) : Colors.grey.withOpacity(0.05),
              ),
              child: _selectedFile == null
                ? const Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                    Icon(Icons.upload_file, size: 48, color: Colors.grey),
                    SizedBox(height: 8),
                    Text('Tap to select menu file', style: TextStyle(color: Colors.grey)),
                    Text('PDF, JPG, PNG, WEBP · Max 10MB', style: TextStyle(fontSize: 12, color: Colors.grey)),
                  ])
                : Column(mainAxisAlignment: MainAxisAlignment.center, children: [
                    const Icon(Icons.check_circle, color: Colors.green, size: 36),
                    const SizedBox(height: 8),
                    Text(_selectedFile!.name, style: const TextStyle(fontWeight: FontWeight.bold)),
                    Text('${(_selectedFile!.size / 1024).toStringAsFixed(1)} KB',
                        style: const TextStyle(color: Colors.grey)),
                  ]),
            ),
          ),

          if (_errorMessage != null) ...[
            const SizedBox(height: 12),
            Text(_errorMessage!, style: const TextStyle(color: Colors.red)),
          ],

          const SizedBox(height: 24),

          // Upload button
          SizedBox(
            width: double.infinity,
            child: ElevatedButton(
              onPressed: (_selectedFile == null || _isUploading) ? null : _uploadFile,
              style: ElevatedButton.styleFrom(
                padding: const EdgeInsets.symmetric(vertical: 16),
                backgroundColor: Colors.green,
                foregroundColor: Colors.white,
              ),
              child: _isUploading
                ? const SizedBox(height: 20, width: 20,
                    child: CircularProgressIndicator(color: Colors.white, strokeWidth: 2))
                : const Text('Upload Menu', style: TextStyle(fontSize: 16)),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildCountdownView() {
    return Center(
      child: Column(mainAxisAlignment: MainAxisAlignment.center, children: [
        const Icon(Icons.hourglass_top, size: 64, color: Colors.green),
        const SizedBox(height: 24),
        Text(_formatCountdown(),
          style: const TextStyle(fontSize: 48, fontWeight: FontWeight.bold, letterSpacing: 4)),
        const SizedBox(height: 16),
        const Text('Our team is preparing your menu',
          style: TextStyle(fontSize: 16, color: Colors.grey)),
        const SizedBox(height: 8),
        // Status pill
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
          decoration: BoxDecoration(color: Colors.green.withOpacity(0.1),
            borderRadius: BorderRadius.circular(20)),
          child: Row(mainAxisSize: MainAxisSize.min, children: [
            Container(width: 8, height: 8,
              decoration: const BoxDecoration(color: Colors.green, shape: BoxShape.circle)),
            const SizedBox(width: 8),
            const Text('Processing', style: TextStyle(color: Colors.green)),
          ]),
        ),
        const SizedBox(height: 32),
        TextButton(onPressed: _navigateToReview, child: const Text('Skip to Review (Dev)')),
      ]),
    );
  }
}