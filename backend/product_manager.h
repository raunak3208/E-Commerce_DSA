#ifndef PRODUCT_MANAGER_H
#define PRODUCT_MANAGER_H

#include <unordered_map>
#include <queue>
#include <set>
#include <string>
#include <vector>
#include <json/json.h>

struct Product {
    int id;
    std::string name;
    std::string description;
    double price;
    double rating;
    int stock;
    std::string category;
    
    Product(int id, const std::string& name, const std::string& desc, 
            double price, double rating, int stock, const std::string& category)
        : id(id), name(name), description(desc), price(price), 
          rating(rating), stock(stock), category(category) {}
};

// Custom comparator for price-based BST
struct PriceComparator {
    bool operator()(const Product& a, const Product& b) const {
        if (a.price != b.price) return a.price < b.price;
        return a.id < b.id; // Secondary sort by ID for uniqueness
    }
};

// Custom comparator for rating-based max heap
struct RatingComparator {
    bool operator()(const Product& a, const Product& b) const {
        if (a.rating != b.rating) return a.rating < b.rating; // Max heap
        return a.id > b.id;
    }
};

class ProductManager {
private:
    // Hash Map for O(1) product lookup by ID
    std::unordered_map<int, Product> productMap;
    
    // BST for maintaining products sorted by price
    std::set<Product, PriceComparator> productsByPrice;
    
    // Max Heap for getting highest-rated products
    std::priority_queue<Product, std::vector<Product>, RatingComparator> topRatedProducts;
    
    int nextProductId;

public:
    ProductManager() : nextProductId(1) {
        initializeSampleProducts();
    }
    
    // Add product using Hash Map for O(1) insertion
    bool addProduct(const std::string& name, const std::string& description,
                   double price, double rating, int stock, const std::string& category);
    
    // Get product by ID using Hash Map - O(1)
    Product* getProductById(int id);
    
    // Get all products
    std::vector<Product> getAllProducts();
    
    // Get products in price range using BST - O(log n + k)
    std::vector<Product> getProductsInPriceRange(double minPrice, double maxPrice, int limit = 50);
    
    // Get top N rated products using Max Heap - O(n log n)
    std::vector<Product> getTopRatedProducts(int n);
    
    // Update product stock
    bool updateStock(int productId, int newStock);
    
    // Convert to JSON for API responses
    Json::Value toJson(const Product& product);
    Json::Value toJson(const std::vector<Product>& products);
    
    // Get products by category
    std::vector<Product> getProductsByCategory(const std::string& category);
    
    // Get product statistics
    struct ProductStats {
        int totalProducts;
        double averagePrice;
        double averageRating;
        int totalStock;
    };
    
    ProductStats getProductStatistics();

private:
    void initializeSampleProducts();
};

#endif
