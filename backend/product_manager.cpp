#include "product_manager.h"
#include <algorithm>
#include <limits>

bool ProductManager::addProduct(const std::string& name, const std::string& description,
                               double price, double rating, int stock, const std::string& category) {
    Product product(nextProductId++, name, description, price, rating, stock, category);
    
    // Add to hash map for O(1) lookup
    productMap[product.id] = product;
    
    // Add to BST for price-based sorting
    productsByPrice.insert(product);
    
    // Add to max heap for rating-based queries
    topRatedProducts.push(product);
    
    return true;
}

Product* ProductManager::getProductById(int id) {
    auto it = productMap.find(id);
    return (it != productMap.end()) ? &it->second : nullptr;
}

std::vector<Product> ProductManager::getAllProducts() {
    std::vector<Product> products;
    for (const auto& pair : productMap) {
        products.push_back(pair.second);
    }
    return products;
}

std::vector<Product> ProductManager::getProductsInPriceRange(double minPrice, double maxPrice) {
    std::vector<Product> result;
    
    
    Product minProduct(0, "", "", minPrice, 0, 0, "");
    Product maxProduct(std::numeric_limits<int>::max(), "", "", maxPrice, 0, 0, "");
    
    // Use BST's lower_bound and upper_bound for efficient range query
    auto lower = productsByPrice.lower_bound(minProduct);
    auto upper = productsByPrice.upper_bound(maxProduct);
    
    for (auto it = lower; it != upper; ++it) {
        result.push_back(*it);
    }
    
    return result;
}

std::vector<Product> ProductManager::getTopRatedProducts(int n) {
    std::vector<Product> result;
    std::priority_queue<Product, std::vector<Product>, RatingComparator> tempHeap = topRatedProducts;
    
    for (int i = 0; i < n && !tempHeap.empty(); ++i) {
        result.push_back(tempHeap.top());
        tempHeap.pop();
    }
    
    return result;
}

bool ProductManager::updateStock(int productId, int newStock) {
    auto it = productMap.find(productId);
    if (it != productMap.end()) {
        it->second.stock = newStock;
        return true;
    }
    return false;
}

Json::Value ProductManager::toJson(const Product& product) {
    Json::Value json;
    json["id"] = product.id;
    json["name"] = product.name;
    json["description"] = product.description;
    json["price"] = product.price;
    json["rating"] = product.rating;
    json["stock"] = product.stock;
    json["category"] = product.category;
    return json;
}

Json::Value ProductManager::toJson(const std::vector<Product>& products) {
    Json::Value jsonArray(Json::arrayValue);
    for (const auto& product : products) {
        jsonArray.append(toJson(product));
    }
    return jsonArray;
}

void ProductManager::initializeSampleProducts() {
    // Add sample products to demonstrate DSA concepts
    addProduct("iPhone 15 Pro", "Latest Apple smartphone with A17 Pro chip", 999.99, 4.8, 50, "Electronics");
    addProduct("Samsung Galaxy S24", "Premium Android smartphone with AI features", 899.99, 4.7, 75, "Electronics");
    addProduct("MacBook Air M3", "Lightweight laptop with M3 chip", 1299.99, 4.9, 30, "Electronics");
    addProduct("Sony WH-1000XM5", "Noise-canceling wireless headphones", 399.99, 4.6, 100, "Electronics");
    addProduct("Nike Air Max 270", "Comfortable running shoes", 150.00, 4.4, 200, "Footwear");
    addProduct("Adidas Ultraboost 22", "High-performance running shoes", 180.00, 4.5, 150, "Footwear");
    addProduct("Levi's 501 Jeans", "Classic straight-fit denim jeans", 89.99, 4.3, 300, "Clothing");
    addProduct("The Great Gatsby", "Classic American novel by F. Scott Fitzgerald", 12.99, 4.2, 500, "Books");
    addProduct("Instant Pot Duo 7-in-1", "Multi-functional pressure cooker", 79.99, 4.5, 80, "Home & Kitchen");
    addProduct("Dyson V15 Detect", "Cordless vacuum cleaner with laser detection", 749.99, 4.7, 25, "Home & Kitchen");
}

std::vector<Product> ProductManager::getProductsByCategory(const std::string& category) {
    std::vector<Product> result;
    for (const auto& pair : productMap) {
        if (pair.second.category == category) {
            result.push_back(pair.second);
        }
    }
    return result;
}

std::vector<Product> ProductManager::getProductsInPriceRange(double minPrice, double maxPrice, int limit) {
    std::vector<Product> result;
    
    // Create dummy products for range search
    Product minProduct(0, "", "", minPrice, 0, 0, "");
    Product maxProduct(std::numeric_limits<int>::max(), "", "", maxPrice, 0, 0, "");
    
    // Use BST's lower_bound and upper_bound for efficient range query
    auto lower = productsByPrice.lower_bound(minProduct);
    auto upper = productsByPrice.upper_bound(maxProduct);
    
    int count = 0;
    for (auto it = lower; it != upper && count < limit; ++it, ++count) {
        result.push_back(*it);
    }
    
    return result;
}

ProductManager::ProductStats ProductManager::getProductStatistics() {
    ProductStats stats = {0, 0.0, 0.0, 0};
    
    if (productMap.empty()) {
        return stats;
    }
    
    double totalPrice = 0.0;
    double totalRating = 0.0;
    
    for (const auto& pair : productMap) {
        const Product& product = pair.second;
        totalPrice += product.price;
        totalRating += product.rating;
        stats.totalStock += product.stock;
    }
    
    stats.totalProducts = productMap.size();
    stats.averagePrice = totalPrice / stats.totalProducts;
    stats.averageRating = totalRating / stats.totalProducts;
    
    return stats;
}
