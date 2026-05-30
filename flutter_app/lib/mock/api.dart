import 'dart:async';
import '../models/dish.dart';

// Mock data — 8 dishes, 2 with low OCR confidence, 2 with editedByAdmin: true
final List<Dish> _mockDishes = [
  Dish(id: 'd1', name: 'Paneer Tikka', ingredients: ['paneer', 'yogurt', 'spices'],
    price: 280, qty: 1, description: 'Marinated paneer grilled in tandoor',
    tags: ['vegetarian', 'starter'], ocrConfidence: 0.91, editedByAdmin: false),

  Dish(id: 'd2', name: 'Dal Makhani', ingredients: ['black dal', 'butter', 'cream'],
    price: 220, qty: 1, description: 'Slow cooked black lentils',
    tags: ['vegetarian', 'main'], ocrConfidence: 0.45, editedByAdmin: false),  // low confidence

  Dish(id: 'd3', name: 'Butter Chicken', ingredients: ['chicken', 'butter', 'tomato'],
    price: 320, qty: 1, description: 'Creamy tomato based chicken curry',
    tags: ['non-veg', 'main'], ocrConfidence: 0.88, editedByAdmin: true),  // edited by admin

  Dish(id: 'd4', name: 'Garlic Naan', ingredients: ['flour', 'garlic', 'butter'],
    price: 60, qty: 1, description: 'Soft naan with garlic butter',
    tags: ['bread'], ocrConfidence: 0.76, editedByAdmin: false),

  Dish(id: 'd5', name: 'Chicken Biryani', ingredients: ['rice', 'chicken', 'spices'],
    price: 350, qty: 1, description: 'Fragrant basmati rice with spiced chicken',
    tags: ['non-veg', 'main'], ocrConfidence: 0.92, editedByAdmin: true),  // edited by admin

  Dish(id: 'd6', name: 'Mango Lassi', ingredients: ['mango', 'yogurt', 'sugar'],
    price: 90, qty: 1, description: 'Chilled mango yogurt drink',
    tags: ['beverage', 'vegetarian'], ocrConfidence: 0.38, editedByAdmin: false),  // low confidence

  Dish(id: 'd7', name: 'Samosa', ingredients: ['potato', 'peas', 'pastry'],
    price: 40, qty: 2, description: 'Crispy fried pastry with spiced potato filling',
    tags: ['vegetarian', 'starter'], ocrConfidence: 0.83, editedByAdmin: false),

  Dish(id: 'd8', name: 'Gulab Jamun', ingredients: ['milk solids', 'sugar syrup'],
    price: 80, qty: 2, description: 'Soft fried dumplings in rose sugar syrup',
    tags: ['dessert', 'vegetarian'], ocrConfidence: 0.79, editedByAdmin: false),
];

Future<List<Dish>> getRestaurantDishes(String restroId) async {
  await Future.delayed(const Duration(milliseconds: 600));
  // return a deep copy so edits don't mutate the original mock
  return _mockDishes.map((d) => d.copyWith()).toList();
}

Future<Map<String, dynamic>> patchDish(
    String jobId, String dishId, Map<String, dynamic> fields) async {
  await Future.delayed(const Duration(milliseconds: 600));
  // simulate occasional failure for testing — remove in prod
  return {
    'dish_id': dishId,
    'updated_fields': fields,
    'updated_at': DateTime.now().toIso8601String(),
  };
}

Future<Map<String, dynamic>> ownerSubmit(String jobId) async {
  await Future.delayed(const Duration(milliseconds: 800));
  return {
    'submitted_at': DateTime.now().toIso8601String(),
    'changes_count': 3,
  };
}