import 'package:flutter/material.dart';
import '../mock/api.dart';
import '../models/dish.dart';
import '../widgets/dish_card.dart';
import 'success_screen.dart';

class ReviewScreen extends StatefulWidget {
  const ReviewScreen({super.key});
  @override
  State<ReviewScreen> createState() => _ReviewScreenState();
}

class _ReviewScreenState extends State<ReviewScreen> {
  List<Dish> _dishes = [];
  final Set<String> _reviewedIds = {};
  bool _isLoading = true;
  bool _isSubmitting = false;

  @override
  void initState() {
    super.initState();
    _loadDishes();
  }

  Future<void> _loadDishes() async {
    final dishes = await getRestaurantDishes('restro_001');
    if (!mounted) return; // ← mandatory
    setState(() { _dishes = dishes; _isLoading = false; });
  }

  void _onDishReviewed(String dishId) {
    if (!_reviewedIds.contains(dishId)) {
      setState(() => _reviewedIds.add(dishId));
    }
  }

  void _onDishUpdated(Dish updated) {
    setState(() {
      final idx = _dishes.indexWhere((d) => d.id == updated.id);
      if (idx != -1) _dishes[idx] = updated;
    });
  }

  Future<void> _submitForReview() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (_) => AlertDialog(
        title: const Text('Submit for Final Review?'),
        content: Text(
          'You have reviewed all ${_dishes.length} dishes.\n'
          'Submit to Fitshield team for final check?'),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel')),
          ElevatedButton(
            style: ElevatedButton.styleFrom(backgroundColor: Colors.green),
            onPressed: () => Navigator.pop(context, true),
            child: const Text('Confirm Submit',
              style: TextStyle(color: Colors.white))),
        ],
      ),
    );
    if (!mounted) return; // ← mandatory
    if (confirm != true) return;

    setState(() => _isSubmitting = true);
    await ownerSubmit('fitshield_job_001');
    if (!mounted) return; // ← mandatory

    Navigator.of(context).pushReplacement(
      PageRouteBuilder(
        pageBuilder: (_, animation, __) => const SuccessScreen(),
        transitionsBuilder: (_, animation, __, child) =>
          FadeTransition(opacity: animation, child: child),
        transitionDuration: const Duration(milliseconds: 400),
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    if (_isSubmitting) {
      return const Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              CircularProgressIndicator(color: Colors.green),
              SizedBox(height: 20),
              Text('Submitting your menu...',
                style: TextStyle(fontSize: 16)),
            ],
          ),
        ),
      );
    }

    final allReviewed = _dishes.isNotEmpty &&
        _reviewedIds.length == _dishes.length;
    final progress = _dishes.isEmpty
        ? 0.0 : _reviewedIds.length / _dishes.length;

    return Scaffold(
      appBar: AppBar(
        title: const Text('Review Your Menu'),
        backgroundColor: Colors.white,
        foregroundColor: Colors.black,
        elevation: 0,
      ),
      body: _isLoading
        ? const Center(child: CircularProgressIndicator(color: Colors.green))
        : Column(
            children: [
              // Progress bar
              Container(
                padding: const EdgeInsets.fromLTRB(16, 12, 16, 16),
                decoration: BoxDecoration(
                  color: Colors.white,
                  boxShadow: [BoxShadow(
                    color: Colors.grey.shade200,
                    blurRadius: 4, offset: const Offset(0, 2))],
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      mainAxisAlignment: MainAxisAlignment.spaceBetween,
                      children: [
                        Text('${_reviewedIds.length} of ${_dishes.length} reviewed',
                          style: const TextStyle(fontWeight: FontWeight.w600)),
                        Text('${(_dishes.length - _reviewedIds.length)} remaining',
                          style: TextStyle(
                            color: allReviewed
                              ? Colors.green : Colors.orange,
                            fontSize: 13)),
                      ],
                    ),
                    const SizedBox(height: 8),
                    ClipRRect(
                      borderRadius: BorderRadius.circular(4),
                      child: LinearProgressIndicator(
                        value: progress,
                        minHeight: 8,
                        backgroundColor: Colors.grey.shade200,
                        valueColor: const AlwaysStoppedAnimation(Colors.green),
                      ),
                    ),
                  ],
                ),
              ),
              // Dish list
              Expanded(
                child: ListView.builder(
                  itemCount: _dishes.length,
                  padding: const EdgeInsets.all(16),
                  itemBuilder: (context, index) {
                    final dish = _dishes[index];
                    return DishCard(
                      dish: dish,
                      isReviewed: _reviewedIds.contains(dish.id),
                      onReviewed: () => _onDishReviewed(dish.id),
                      onUpdated: _onDishUpdated,
                    );
                  },
                ),
              ),
            ],
          ),
      floatingActionButton: _isLoading ? null : FloatingActionButton.extended(
        onPressed: allReviewed ? _submitForReview : null,
        backgroundColor: allReviewed ? Colors.green : Colors.grey.shade400,
        icon: const Icon(Icons.send, color: Colors.white),
        label: Text(
          allReviewed
            ? 'Submit for Review'
            : '${_dishes.length - _reviewedIds.length} dishes left',
          style: const TextStyle(color: Colors.white),
        ),
      ),
    );
  }
}