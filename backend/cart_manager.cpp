#include "cart_manager.h"
#include <algorithm>

// LRU Cache Implementation
LRUCache::LRUCache(int cap) : capacity(cap), size(0) {
    head = new CacheNode(0, Json::Value());
    tail = new CacheNode(0, Json::Value());
    head->next = tail;
    tail->prev = head;
}

LRUCache::~LRUCache() {
    for (auto& pair : cache) {
        delete pair.second;
    }
    delete head;
    delete tail;
}

void LRUCache::addToHead(CacheNode* node) {
    node->prev = head;
    node->next = head->next;
    head->next->prev = node;
    head->next = node;
}

void LRUCache::removeNode(CacheNode* node) {
    node->prev->next = node->next;
    node->next->prev = node->prev;
}

void LRUCache::moveToHead(CacheNode* node) {
    removeNode(node);
    addToHead(node);
}

LRUCache::CacheNode* LRUCache::removeTail() {
    CacheNode* lastNode = tail->prev;
    removeNode(lastNode);
    return lastNode;
}

Json::Value LRUCache::get(int productId) {
    auto it = cache.find(productId);
    if (it != cache.end()) {
        CacheNode* node = it->second;
        moveToHead(node);
        return node->productData;
    }
    return Json::Value(); // Return null if not found
}

void LRUCache::put(int productId, const Json::Value& productData) {
    auto it = cache.find(productId);
    if (it != cache.end()) {
        CacheNode* node = it->second;
        node->productData = productData;
        moveToHead(node);
    } else {
        CacheNode* newNode = new CacheNode(productId, productData);
        
        if (size >= capacity) {
            CacheNode* tail = removeTail();
            cache.erase(tail->productId);
            delete tail;
            size--;
        }
        
        cache[productId] = newNode;
        addToHead(newNode);
        size++;
    }
}

// CartManager Implementation
CartManager::CartManager(ProductManager* pm, int cacheCapacity) 
    : productCache(cacheCapacity), productManager(pm) {}

CartManager::~CartManager() {
    // Clean up recently viewed lists
    for (auto& pair : recentlyViewedHeads) {
        RecentlyViewedNode* current = pair.second;
        while (current) {
            RecentlyViewedNode* next = current->next;
            delete current;
            current = next;
        }
    }
}

bool CartManager::addToCart(const std::string& userId, int productId, int quantity) {
    Product* product = productManager->getProductById(productId);
    if (!product || quantity <= 0) {
        return false;
    }
    
    auto& cart = userCarts[userId];
    
    // Check if product already exists in cart
    for (auto& item : cart) {
        if (item.productId == productId) {
            item.quantity += quantity;
            return true;
        }
    }
    
    // Add new item to cart (using linked list)
    cart.emplace_back(productId, quantity, product->price, product->name);
    return true;
}

bool CartManager::removeFromCart(const std::string& userId, int productId) {
    auto it = userCarts.find(userId);
    if (it == userCarts.end()) {
        return false;
    }
    
    auto& cart = it->second;
    cart.remove_if([productId](const CartItem& item) {
        return item.productId == productId;
    });
    
    return true;
}

bool CartManager::updateCartItemQuantity(const std::string& userId, int productId, int newQuantity) {
    auto it = userCarts.find(userId);
    if (it == userCarts.end()) {
        return false;
    }
    
    if (newQuantity <= 0) {
        return removeFromCart(userId, productId);
    }
    
    auto& cart = it->second;
    for (auto& item : cart) {
        if (item.productId == productId) {
            item.quantity = newQuantity;
            return true;
        }
    }
    
    return false;
}

std::list<CartItem> CartManager::getCart(const std::string& userId) {
    auto it = userCarts.find(userId);
    if (it != userCarts.end()) {
        return it->second;
    }
    return std::list<CartItem>();
}

double CartManager::getCartTotal(const std::string& userId) {
    auto cart = getCart(userId);
    double total = 0.0;
    
    for (const auto& item : cart) {
        total += item.price * item.quantity;
    }
    
    return total;
}

void CartManager::clearCart(const std::string& userId) {
    userCarts[userId].clear();
}

void CartManager::addToRecentlyViewed(const std::string& userId, int productId) {
    // Check if product already exists in recently viewed
    auto userMapIt = recentlyViewedMap.find(userId);
    if (userMapIt != recentlyViewedMap.end()) {
        auto nodeIt = userMapIt->second.find(productId);
        if (nodeIt != userMapIt->second.end()) {
            // Move to front
            RecentlyViewedNode* node = nodeIt->second;
            removeFromRecentlyViewed(userId, node);
        }
    }
    
    // Add to front of list
    RecentlyViewedNode* newNode = new RecentlyViewedNode(productId);
    
    if (recentlyViewedHeads.find(userId) != recentlyViewedHeads.end()) {
        RecentlyViewedNode* oldHead = recentlyViewedHeads[userId];
        newNode->next = oldHead;
        oldHead->prev = newNode;
    }
    
    recentlyViewedHeads[userId] = newNode;
    recentlyViewedMap[userId][productId] = newNode;
    
    // Limit to 20 recently viewed items
    int count = 0;
    RecentlyViewedNode* current = newNode;
    while (current && count < 20) {
        current = current->next;
        count++;
    }
    
    // Remove excess items
    while (current) {
        RecentlyViewedNode* next = current->next;
        recentlyViewedMap[userId].erase(current->productId);
        delete current;
        current = next;
    }
}

void CartManager::removeFromRecentlyViewed(const std::string& userId, RecentlyViewedNode* node) {
    if (node->prev) {
        node->prev->next = node->next;
    } else {
        recentlyViewedHeads[userId] = node->next;
    }
    
    if (node->next) {
        node->next->prev = node->prev;
    }
    
    recentlyViewedMap[userId].erase(node->productId);
    delete node;
}

std::vector<int> CartManager::getRecentlyViewed(const std::string& userId, int limit) {
    std::vector<int> result;
    
    auto it = recentlyViewedHeads.find(userId);
    if (it == recentlyViewedHeads.end()) {
        return result;
    }
    
    RecentlyViewedNode* current = it->second;
    int count = 0;
    
    while (current && count < limit) {
        result.push_back(current->productId);
        current = current->next;
        count++;
    }
    
    return result;
}

Json::Value CartManager::getProductFromCache(int productId) {
    return productCache.get(productId);
}

void CartManager::cacheProduct(int productId, const Json::Value& productData) {
    productCache.put(productId, productData);
}

Json::Value CartManager::cartToJson(const std::list<CartItem>& cart) {
    Json::Value jsonArray(Json::arrayValue);
    
    for (const auto& item : cart) {
        Json::Value jsonItem;
        jsonItem["productId"] = item.productId;
        jsonItem["productName"] = item.productName;
        jsonItem["quantity"] = item.quantity;
        jsonItem["price"] = item.price;
        jsonItem["subtotal"] = item.price * item.quantity;
        jsonArray.append(jsonItem);
    }
    
    return jsonArray;
}
