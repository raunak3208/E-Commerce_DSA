#ifndef CART_MANAGER_H
#define CART_MANAGER_H

#include <unordered_map>
#include <list>
#include <string>
#include <json/json.h>
#include "product_manager.h"

// Cart item structure
struct CartItem {
    int productId;
    int quantity;
    double price;
    std::string productName;
    
    CartItem(int id, int qty, double p, const std::string& name)
        : productId(id), quantity(qty), price(p), productName(name) {}
};

// Doubly Linked List node for recently viewed products
struct RecentlyViewedNode {
    int productId;
    RecentlyViewedNode* prev;
    RecentlyViewedNode* next;
    
    RecentlyViewedNode(int id) : productId(id), prev(nullptr), next(nullptr) {}
};

// LRU Cache for recently accessed product pages
class LRUCache {
private:
    struct CacheNode {
        int productId;
        Json::Value productData;
        CacheNode* prev;
        CacheNode* next;
        
        CacheNode(int id, const Json::Value& data) 
            : productId(id), productData(data), prev(nullptr), next(nullptr) {}
    };
    
    std::unordered_map<int, CacheNode*> cache;
    CacheNode* head;
    CacheNode* tail;
    int capacity;
    int size;
    
    void addToHead(CacheNode* node);
    void removeNode(CacheNode* node);
    void moveToHead(CacheNode* node);
    CacheNode* removeTail();

public:
    LRUCache(int cap);
    ~LRUCache();
    
    Json::Value get(int productId);
    void put(int productId, const Json::Value& productData);
};

class CartManager {
private:
    // Hash map for storing user carts (userId -> list of cart items)
    std::unordered_map<std::string, std::list<CartItem>> userCarts;
    
    // Recently viewed products using doubly linked list
    std::unordered_map<std::string, RecentlyViewedNode*> recentlyViewedHeads;
    std::unordered_map<std::string, std::unordered_map<int, RecentlyViewedNode*>> recentlyViewedMap;
    
    // LRU Cache for product pages
    LRUCache productCache;
    
    ProductManager* productManager;
    
    // Helper methods for recently viewed list
    void addToRecentlyViewed(const std::string& userId, int productId);
    void removeFromRecentlyViewed(const std::string& userId, RecentlyViewedNode* node);

public:
    CartManager(ProductManager* pm, int cacheCapacity = 100);
    ~CartManager();
    
    // Cart operations using linked list
    bool addToCart(const std::string& userId, int productId, int quantity);
    bool removeFromCart(const std::string& userId, int productId);
    bool updateCartItemQuantity(const std::string& userId, int productId, int newQuantity);
    std::list<CartItem> getCart(const std::string& userId);
    double getCartTotal(const std::string& userId);
    void clearCart(const std::string& userId);
    
    // Recently viewed products operations
    void addToRecentlyViewed(const std::string& userId, int productId);
    std::vector<int> getRecentlyViewed(const std::string& userId, int limit = 10);
    
    // Product page caching
    Json::Value getProductFromCache(int productId);
    void cacheProduct(int productId, const Json::Value& productData);
    
    // Convert to JSON
    Json::Value cartToJson(const std::list<CartItem>& cart);
};

#endif
