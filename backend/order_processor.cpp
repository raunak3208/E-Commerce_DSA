#include "order_processor.h"
#include <algorithm>
#include <iomanip>
#include <sstream>

OrderProcessor::OrderProcessor(ProductManager* pm, CartManager* cm) 
    : productManager(pm), cartManager(cm), nextOrderId(1) {}

int OrderProcessor::createOrder(const std::string& userId, OrderPriority priority,
                               const std::string& shippingAddress, const std::string& paymentMethod) {
    // Get user's cart
    auto cart = cartManager->getCart(userId);
    if (cart.empty()) {
        return -1; // No items in cart
    }
    
    // Convert cart items to order items
    auto orderItems = convertCartToOrderItems(cart);
    
    // Create new order
    Order newOrder(nextOrderId++, userId, orderItems, priority);
    newOrder.shippingAddress = shippingAddress;
    newOrder.paymentMethod = paymentMethod;
    
    // Store order in hash map for quick lookup
    allOrders[newOrder.orderId] = newOrder;
    
    // Add to user's order history
    userOrderHistory[userId].push_back(newOrder.orderId);
    
    // Add to appropriate queue based on priority
    if (priority == OrderPriority::STANDARD) {
        standardOrderQueue.push(newOrder);
    } else {
        priorityOrderQueue.push(newOrder);
    }
    
    // Add to action history for undo functionality
    addToActionHistory(OrderAction(OrderAction::CREATE, newOrder.orderId));
    
    // Clear user's cart after successful order creation
    cartManager->clearCart(userId);
    
    return newOrder.orderId;
}

bool OrderProcessor::updateOrderStatus(int orderId, OrderStatus newStatus) {
    auto it = allOrders.find(orderId);
    if (it == allOrders.end()) {
        return false;
    }
    
    OrderStatus oldStatus = it->second.status;
    it->second.status = newStatus;
    
    // Add to action history
    addToActionHistory(OrderAction(OrderAction::UPDATE_STATUS, orderId, oldStatus, newStatus));
    
    return true;
}

bool OrderProcessor::cancelOrder(int orderId) {
    auto it = allOrders.find(orderId);
    if (it == allOrders.end() || it->second.status == OrderStatus::DELIVERED) {
        return false;
    }
    
    OrderStatus oldStatus = it->second.status;
    it->second.status = OrderStatus::CANCELLED;
    
    // Add to action history
    addToActionHistory(OrderAction(OrderAction::CANCEL, orderId, oldStatus, OrderStatus::CANCELLED));
    
    return true;
}

Order* OrderProcessor::getOrder(int orderId) {
    auto it = allOrders.find(orderId);
    return (it != allOrders.end()) ? &it->second : nullptr;
}

std::vector<Order> OrderProcessor::getUserOrders(const std::string& userId) {
    std::vector<Order> userOrders;
    
    auto it = userOrderHistory.find(userId);
    if (it != userOrderHistory.end()) {
        for (int orderId : it->second) {
            auto orderIt = allOrders.find(orderId);
            if (orderIt != allOrders.end()) {
                userOrders.push_back(orderIt->second);
            }
        }
    }
    
    // Sort by order time (most recent first)
    std::sort(userOrders.begin(), userOrders.end(), 
              [](const Order& a, const Order& b) { return a.orderTime > b.orderTime; });
    
    return userOrders;
}

void OrderProcessor::processOrders(int maxOrders) {
    int processed = 0;
    
    // Process priority orders first
    while (!priorityOrderQueue.empty() && processed < maxOrders) {
        Order order = priorityOrderQueue.top();
        priorityOrderQueue.pop();
        
        // Update order status to processing
        updateOrderStatus(order.orderId, OrderStatus::PROCESSING);
        processed++;
    }
    
    // Process standard orders
    while (!standardOrderQueue.empty() && processed < maxOrders) {
        Order order = standardOrderQueue.front();
        standardOrderQueue.pop();
        
        // Update order status to processing
        updateOrderStatus(order.orderId, OrderStatus::PROCESSING);
        processed++;
    }
}

int OrderProcessor::getQueueSize() {
    return standardOrderQueue.size();
}

int OrderProcessor::getPriorityQueueSize() {
    return priorityOrderQueue.size();
}

bool OrderProcessor::undoLastAction() {
    if (actionHistory.empty()) {
        return false;
    }
    
    OrderAction lastAction = actionHistory.top();
    actionHistory.pop();
    
    // Perform undo based on action type
    switch (lastAction.type) {
        case OrderAction::CREATE: {
            // Remove order (mark as cancelled)
            auto it = allOrders.find(lastAction.orderId);
            if (it != allOrders.end()) {
                it->second.status = OrderStatus::CANCELLED;
            }
            break;
        }
        case OrderAction::UPDATE_STATUS:
        case OrderAction::CANCEL: {
            // Revert status change
            auto it = allOrders.find(lastAction.orderId);
            if (it != allOrders.end()) {
                it->second.status = lastAction.oldStatus;
            }
            break;
        }
    }
    
    // Add to redo stack
    redoStack.push(lastAction);
    return true;
}

bool OrderProcessor::redoLastAction() {
    if (redoStack.empty()) {
        return false;
    }
    
    OrderAction action = redoStack.top();
    redoStack.pop();
    
    // Perform redo based on action type
    switch (action.type) {
        case OrderAction::CREATE: {
            // Restore order
            auto it = allOrders.find(action.orderId);
            if (it != allOrders.end()) {
                it->second.status = OrderStatus::PENDING;
            }
            break;
        }
        case OrderAction::UPDATE_STATUS:
        case OrderAction::CANCEL: {
            // Reapply status change
            auto it = allOrders.find(action.orderId);
            if (it != allOrders.end()) {
                it->second.status = action.newStatus;
            }
            break;
        }
    }
    
    // Add back to action history
    actionHistory.push(action);
    return true;
}

std::vector<OrderAction> OrderProcessor::getActionHistory(int limit) {
    std::vector<OrderAction> history;
    std::stack<OrderAction> tempStack = actionHistory;
    
    int count = 0;
    while (!tempStack.empty() && count < limit) {
        history.push_back(tempStack.top());
        tempStack.pop();
        count++;
    }
    
    return history;
}

OrderProcessor::OrderStats OrderProcessor::getOrderStatistics() {
    OrderStats stats = {0, 0, 0, 0, 0, 0, 0.0, 0.0};
    
    for (const auto& pair : allOrders) {
        const Order& order = pair.second;
        stats.totalOrders++;
        stats.totalRevenue += order.totalAmount;
        
        switch (order.status) {
            case OrderStatus::PENDING:
                stats.pendingOrders++;
                break;
            case OrderStatus::PROCESSING:
                stats.processingOrders++;
                break;
            case OrderStatus::SHIPPED:
                stats.shippedOrders++;
                break;
            case OrderStatus::DELIVERED:
                stats.deliveredOrders++;
                break;
            case OrderStatus::CANCELLED:
                stats.cancelledOrders++;
                break;
        }
    }
    
    if (stats.totalOrders > 0) {
        stats.averageOrderValue = stats.totalRevenue / stats.totalOrders;
    }
    
    return stats;
}

std::vector<OrderItem> OrderProcessor::convertCartToOrderItems(const std::list<CartItem>& cart) {
    std::vector<OrderItem> orderItems;
    
    for (const auto& cartItem : cart) {
        orderItems.emplace_back(cartItem.productId, cartItem.productName, 
                               cartItem.quantity, cartItem.price);
    }
    
    return orderItems;
}

void OrderProcessor::addToActionHistory(const OrderAction& action) {
    actionHistory.push(action);
    
    // Clear redo stack when new action is performed
    while (!redoStack.empty()) {
        redoStack.pop();
    }
    
    // Limit action history size
    if (actionHistory.size() > 100) {
        // This is a simplified approach; in practice, you'd want a more efficient method
        std::stack<OrderAction> tempStack;
        int count = 0;
        while (!actionHistory.empty() && count < 99) {
            tempStack.push(actionHistory.top());
            actionHistory.pop();
            count++;
        }
        
        // Clear and rebuild with limited size
        while (!actionHistory.empty()) actionHistory.pop();
        while (!tempStack.empty()) {
            actionHistory.push(tempStack.top());
            tempStack.pop();
        }
    }
}

Json::Value OrderProcessor::orderToJson(const Order& order) {
    Json::Value json;
    json["orderId"] = order.orderId;
    json["userId"] = order.userId;
    json["totalAmount"] = order.totalAmount;
    json["status"] = static_cast<int>(order.status);
    json["priority"] = static_cast<int>(order.priority);
    json["shippingAddress"] = order.shippingAddress;
    json["paymentMethod"] = order.paymentMethod;
    
    // Convert time points to strings
    auto orderTime = std::chrono::system_clock::to_time_t(order.orderTime);
    auto deliveryTime = std::chrono::system_clock::to_time_t(order.estimatedDelivery);
    
    std::stringstream ss;
    ss << std::put_time(std::gmtime(&orderTime), "%Y-%m-%d %H:%M:%S");
    json["orderTime"] = ss.str();
    
    ss.str("");
    ss << std::put_time(std::gmtime(&deliveryTime), "%Y-%m-%d %H:%M:%S");
    json["estimatedDelivery"] = ss.str();
    
    // Add order items
    json["items"] = Json::Value(Json::arrayValue);
    for (const auto& item : order.items) {
        Json::Value itemJson;
        itemJson["productId"] = item.productId;
        itemJson["productName"] = item.productName;
        itemJson["quantity"] = item.quantity;
        itemJson["price"] = item.price;
        itemJson["subtotal"] = item.subtotal;
        json["items"].append(itemJson);
    }
    
    return json;
}

Json::Value OrderProcessor::ordersToJson(const std::vector<Order>& orders) {
    Json::Value jsonArray(Json::arrayValue);
    for (const auto& order : orders) {
        jsonArray.append(orderToJson(order));
    }
    return jsonArray;
}

Json::Value OrderProcessor::actionToJson(const OrderAction& action) {
    Json::Value json;
    json["orderId"] = action.orderId;
    json["type"] = static_cast<int>(action.type);
    json["oldStatus"] = static_cast<int>(action.oldStatus);
    json["newStatus"] = static_cast<int>(action.newStatus);
    
    auto timestamp = std::chrono::system_clock::to_time_t(action.timestamp);
    std::stringstream ss;
    ss << std::put_time(std::gmtime(&timestamp), "%Y-%m-%d %H:%M:%S");
    json["timestamp"] = ss.str();
    
    return json;
}

std::vector<Order> OrderProcessor::getOrdersByStatus(OrderStatus status) {
    std::vector<Order> result;
    for (const auto& pair : allOrders) {
        if (pair.second.status == status) {
            result.push_back(pair.second);
        }
    }
    return result;
}

std::vector<Order> OrderProcessor::getOrdersByPriority(OrderPriority priority) {
    std::vector<Order> result;
    for (const auto& pair : allOrders) {
        if (pair.second.priority == priority) {
            result.push_back(pair.second);
        }
    }
    return result;
}

std::vector<Order> OrderProcessor::getOrdersInDateRange(const std::chrono::system_clock::time_point& start,
                                                       const std::chrono::system_clock::time_point& end) {
    std::vector<Order> result;
    for (const auto& pair : allOrders) {
        if (pair.second.orderTime >= start && pair.second.orderTime <= end) {
            result.push_back(pair.second);
        }
    }
    return result;
}
