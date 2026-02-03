#ifndef ORDER_PROCESSOR_H
#define ORDER_PROCESSOR_H

#include <queue>
#include <stack>
#include <vector>
#include <string>
#include <unordered_map>
#include <chrono>
#include <json/json.h>
#include "product_manager.h"
#include "cart_manager.h"

enum class OrderStatus {
    PENDING,
    PROCESSING,
    SHIPPED,
    DELIVERED,
    CANCELLED
};

enum class OrderPriority {
    STANDARD = 1,
    EXPRESS = 2,
    URGENT = 3
};

struct OrderItem {
    int productId;
    std::string productName;
    int quantity;
    double price;
    double subtotal;
    
    OrderItem(int id, const std::string& name, int qty, double p)
        : productId(id), productName(name), quantity(qty), price(p), subtotal(p * qty) {}
};

struct Order {
    int orderId;
    std::string userId;
    std::vector<OrderItem> items;
    double totalAmount;
    OrderStatus status;
    OrderPriority priority;
    std::chrono::system_clock::time_point orderTime;
    std::chrono::system_clock::time_point estimatedDelivery;
    std::string shippingAddress;
    std::string paymentMethod;
    
    Order(int id, const std::string& user, const std::vector<OrderItem>& orderItems,
          OrderPriority prio = OrderPriority::STANDARD)
        : orderId(id), userId(user), items(orderItems), priority(prio),
          status(OrderStatus::PENDING), orderTime(std::chrono::system_clock::now()) {
        
        totalAmount = 0.0;
        for (const auto& item : items) {
            totalAmount += item.subtotal;
        }
        
        // Set estimated delivery based on priority
        auto now = std::chrono::system_clock::now();
        switch (priority) {
            case OrderPriority::URGENT:
                estimatedDelivery = now + std::chrono::hours(24);
                break;
            case OrderPriority::EXPRESS:
                estimatedDelivery = now + std::chrono::hours(48);
                break;
            default:
                estimatedDelivery = now + std::chrono::hours(120); // 5 days
        }
    }
};

// Custom comparator for priority queue (higher priority first)
struct OrderPriorityComparator {
    bool operator()(const Order& a, const Order& b) const {
        if (a.priority != b.priority) {
            return static_cast<int>(a.priority) < static_cast<int>(b.priority);
        }
        // If same priority, earlier orders first
        return a.orderTime > b.orderTime;
    }
};

// Order action for undo/redo functionality
struct OrderAction {
    enum ActionType { CREATE, UPDATE_STATUS, CANCEL };
    
    ActionType type;
    int orderId;
    OrderStatus oldStatus;
    OrderStatus newStatus;
    std::chrono::system_clock::time_point timestamp;
    
    OrderAction(ActionType t, int id, OrderStatus oldStat = OrderStatus::PENDING, 
                OrderStatus newStat = OrderStatus::PENDING)
        : type(t), orderId(id), oldStatus(oldStat), newStatus(newStat),
          timestamp(std::chrono::system_clock::now()) {}
};

class OrderProcessor {
private:
    // Standard order queue (FIFO)
    std::queue<Order> standardOrderQueue;
    
    // Priority queue for express/urgent orders
    std::priority_queue<Order, std::vector<Order>, OrderPriorityComparator> priorityOrderQueue;
    
    // Stack for order history (undo/redo)
    std::stack<OrderAction> actionHistory;
    std::stack<OrderAction> redoStack;
    
    // Hash map for quick order lookup
    std::unordered_map<int, Order> allOrders;
    
    // User order history
    std::unordered_map<std::string, std::vector<int>> userOrderHistory;
    
    ProductManager* productManager;
    CartManager* cartManager;
    
    int nextOrderId;
    
    // Helper methods
    std::vector<OrderItem> convertCartToOrderItems(const std::list<CartItem>& cart);
    void processNextOrder();
    void addToActionHistory(const OrderAction& action);

public:
    OrderProcessor(ProductManager* pm, CartManager* cm);
    
    // Order creation
    int createOrder(const std::string& userId, OrderPriority priority = OrderPriority::STANDARD,
                   const std::string& shippingAddress = "", const std::string& paymentMethod = "");
    
    // Order management
    bool updateOrderStatus(int orderId, OrderStatus newStatus);
    bool cancelOrder(int orderId);
    Order* getOrder(int orderId);
    std::vector<Order> getUserOrders(const std::string& userId);
    
    // Queue operations
    void processOrders(int maxOrders = 10);
    int getQueueSize();
    int getPriorityQueueSize();
    
    // Undo/Redo functionality using Stack
    bool undoLastAction();
    bool redoLastAction();
    std::vector<OrderAction> getActionHistory(int limit = 20);
    
    // Order statistics
    struct OrderStats {
        int totalOrders;
        int pendingOrders;
        int processingOrders;
        int shippedOrders;
        int deliveredOrders;
        int cancelledOrders;
        double totalRevenue;
        double averageOrderValue;
    };
    
    OrderStats getOrderStatistics();
    
    // JSON conversion
    Json::Value orderToJson(const Order& order);
    Json::Value ordersToJson(const std::vector<Order>& orders);
    Json::Value actionToJson(const OrderAction& action);
    
    // Order filtering and sorting
    std::vector<Order> getOrdersByStatus(OrderStatus status);
    std::vector<Order> getOrdersByPriority(OrderPriority priority);
    std::vector<Order> getOrdersInDateRange(const std::chrono::system_clock::time_point& start,
                                           const std::chrono::system_clock::time_point& end);
};

#endif
