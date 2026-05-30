class Dish {
  String id, name, description;
  List<String> ingredients, tags;
  double price, ocrConfidence;
  int qty;
  bool editedByAdmin;

  Dish({
    required this.id,
    required this.name,
    required this.ingredients,
    required this.price,
    required this.qty,
    required this.description,
    required this.tags,
    required this.ocrConfidence,
    required this.editedByAdmin,
  });

  Dish copyWith({
    String? name,
    List<String>? ingredients,
    double? price,
    int? qty,
    String? description,
    List<String>? tags,
  }) {
    return Dish(
      id: id,
      name: name ?? this.name,
      ingredients: ingredients ?? this.ingredients,
      price: price ?? this.price,
      qty: qty ?? this.qty,
      description: description ?? this.description,
      tags: tags ?? this.tags,
      ocrConfidence: ocrConfidence,
      editedByAdmin: editedByAdmin,
    );
  }
}