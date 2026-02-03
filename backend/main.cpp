#include <iostream>
#include <string>
#include <json/json.h>
#include "httplib.h"
#include "product_manager.h"
#include "search_system.h"
#include "cart_manager.h"
#include "order_processor.h"
#include "delivery_optimizer.h"
#include "analytics_engine.h"

class ECommerceServer {
private:
    httplib::Server server;
    ProductManager productManager;
    SearchSystem searchSystem;
    CartManager cartManager;
    OrderProcessor orderProcessor;
    DeliveryOptimizer deliveryOptimizer;
    AnalyticsEngine analyticsEngine;

public:
    ECommerceServer() : searchSystem(&productManager), cartManager(&productManager), 
                       orderProcessor(&productManager, &cartManager) {
        setupRoutes();
        setupCORS();
    }

    void setupCORS() {
        server.set_pre_routing_handler([](const httplib::Request& req, httplib::Response& res) {
            res.set_header("Access-Control-Allow-Origin", "*");
            res.set_header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            res.set_header("Access-Control-Allow-Headers", "Content-Type, Authorization");
            return httplib::Server::HandlerResponse::Unhandled;
        });

        server.Options(".*", [](const httplib::Request&, httplib::Response& res) {
            return;
        });
    }

    void setupRoutes() {
        // Product Management Routes
        server.Get("/api/products", [this](const httplib::Request& req, httplib::Response& res) {
            handleGetProducts(req, res);
        });

        server.Post("/api/products", [this](const httplib::Request& req, httplib::Response& res) {
            handleAddProduct(req, res);
        });

        server.Get("/api/products/top-rated", [this](const httplib::Request& req, httplib::Response& res) {
            handleGetTopRatedProducts(req, res);
        });

        // Search System Routes
        server.Get("/api/search", [this](const httplib::Request& req, httplib::Response& res) {
            handleSearch(req, res);
        });

        server.Get("/api/search/autocomplete", [this](const httplib::Request& req, httplib::Response& res) {
            handleAutocomplete(req, res);
        });

        // Cart Management Routes
        server.Post("/api/cart/add", [this](const httplib::Request& req, httplib::Response& res) {
            handleAddToCart(req, res);
        });

        server.Get("/api/cart/:userId", [this](const httplib::Request& req, httplib::Response& res) {
            handleGetCart(req, res);
        });

        // Order Processing Routes
        server.Post("/api/orders", [this](const httplib::Request& req, httplib::Response& res) {
            handleCreateOrder(req, res);
        });

        server.Get("/api/orders/:userId", [this](const httplib::Request& req, httplib::Response& res) {
            handleGetOrders(req, res);
        });

        // Delivery Optimization Routes
        server.Post("/api/delivery/optimize", [this](const httplib::Request& req, httplib::Response& res) {
            handleOptimizeDelivery(req, res);
        });

        // Analytics Routes
        server.Get("/api/analytics/sales", [this](const httplib::Request& req, httplib::Response& res) {
            handleGetSalesAnalytics(req, res);
        });
    }

    void start(int port = 8080) {
        std::cout << "Starting E-commerce DSA Server on port " << port << std::endl;
        server.listen("0.0.0.0", port);
    }

private:
    void handleGetProducts(const httplib::Request& req, httplib::Response& res) {
        try {
            auto products = productManager.getAllProducts();
            Json::Value response = productManager.toJson(products);
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Failed to retrieve products";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleAddProduct(const httplib::Request& req, httplib::Response& res) {
        try {
            Json::Value root;
            Json::Reader reader;
            
            if (!reader.parse(req.body, root)) {
                Json::Value error;
                error["error"] = "Invalid JSON format";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            // Validate required fields
            if (!root.isMember("name") || !root.isMember("description") || 
                !root.isMember("price") || !root.isMember("rating") || 
                !root.isMember("stock") || !root.isMember("category")) {
                
                Json::Value error;
                error["error"] = "Missing required fields";
                error["required"] = Json::Value(Json::arrayValue);
                error["required"].append("name");
                error["required"].append("description");
                error["required"].append("price");
                error["required"].append("rating");
                error["required"].append("stock");
                error["required"].append("category");
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            bool success = productManager.addProduct(
                root["name"].asString(),
                root["description"].asString(),
                root["price"].asDouble(),
                root["rating"].asDouble(),
                root["stock"].asInt(),
                root["category"].asString()
            );
            
            if (success) {
                Json::Value response;
                response["success"] = true;
                response["message"] = "Product added successfully";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, response);
                
                res.set_content(jsonString, "application/json");
                res.status = 201;
            } else {
                Json::Value error;
                error["error"] = "Failed to add product";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 500;
            }
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Server error while adding product";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleGetTopRatedProducts(const httplib::Request& req, httplib::Response& res) {
        try {
            int limit = 10; // Default limit
            
            // Check if limit parameter is provided
            if (req.has_param("limit")) {
                try {
                    limit = std::stoi(req.get_param_value("limit"));
                    if (limit <= 0) limit = 10;
                    if (limit > 100) limit = 100; // Cap at 100
                } catch (const std::exception&) {
                    limit = 10; // Use default if parsing fails
                }
            }
            
            auto topProducts = productManager.getTopRatedProducts(limit);
            Json::Value response = productManager.toJson(topProducts);
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Failed to retrieve top-rated products";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleSearch(const httplib::Request& req, httplib::Response& res) {
        try {
            std::string query = req.get_param_value("q");
            if (query.empty()) {
                Json::Value error;
                error["error"] = "Search query parameter 'q' is required";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            // Optional filters
            double minPrice = 0.0;
            double maxPrice = std::numeric_limits<double>::max();
            double minRating = 0.0;
            
            if (req.has_param("minPrice")) {
                try {
                    minPrice = std::stod(req.get_param_value("minPrice"));
                } catch (const std::exception&) {
                    minPrice = 0.0;
                }
            }
            
            if (req.has_param("maxPrice")) {
                try {
                    maxPrice = std::stod(req.get_param_value("maxPrice"));
                } catch (const std::exception&) {
                    maxPrice = std::numeric_limits<double>::max();
                }
            }
            
            if (req.has_param("minRating")) {
                try {
                    minRating = std::stod(req.get_param_value("minRating"));
                } catch (const std::exception&) {
                    minRating = 0.0;
                }
            }
            
            std::vector<Product> results;
            if (minPrice > 0.0 || maxPrice < std::numeric_limits<double>::max() || minRating > 0.0) {
                results = searchSystem.advancedSearch(query, minPrice, maxPrice, minRating);
            } else {
                results = searchSystem.searchProducts(query);
            }
            
            Json::Value response;
            response["query"] = query;
            response["results"] = productManager.toJson(results);
            response["count"] = static_cast<int>(results.size());
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Search failed";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleAutocomplete(const httplib::Request& req, httplib::Response& res) {
        try {
            std::string prefix = req.get_param_value("prefix");
            if (prefix.empty()) {
                Json::Value error;
                error["error"] = "Prefix parameter is required";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            int limit = 10;
            if (req.has_param("limit")) {
                try {
                    limit = std::stoi(req.get_param_value("limit"));
                    if (limit <= 0) limit = 10;
                    if (limit > 50) limit = 50;
                } catch (const std::exception&) {
                    limit = 10;
                }
            }
            
            auto suggestions = searchSystem.getAutocompleteSuggestions(prefix, limit);
            
            Json::Value response;
            response["prefix"] = prefix;
            response["suggestions"] = Json::Value(Json::arrayValue);
            
            for (const auto& suggestion : suggestions) {
                response["suggestions"].append(suggestion);
            }
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Autocomplete failed";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleAddToCart(const httplib::Request& req, httplib::Response& res) {
        try {
            Json::Value root;
            Json::Reader reader;
            
            if (!reader.parse(req.body, root)) {
                Json::Value error;
                error["error"] = "Invalid JSON format";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            if (!root.isMember("userId") || !root.isMember("productId") || !root.isMember("quantity")) {
                Json::Value error;
                error["error"] = "Missing required fields: userId, productId, quantity";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            std::string userId = root["userId"].asString();
            int productId = root["productId"].asInt();
            int quantity = root["quantity"].asInt();
            
            if (quantity <= 0) {
                Json::Value error;
                error["error"] = "Quantity must be greater than 0";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            bool success = cartManager.addToCart(userId, productId, quantity);
            
            if (success) {
                // Add to recently viewed
                cartManager.addToRecentlyViewed(userId, productId);
                
                Json::Value response;
                response["success"] = true;
                response["message"] = "Item added to cart successfully";
                response["cartTotal"] = cartManager.getCartTotal(userId);
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, response);
                
                res.set_content(jsonString, "application/json");
                res.status = 200;
            } else {
                Json::Value error;
                error["error"] = "Failed to add item to cart";
                error["message"] = "Product not found or invalid quantity";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
            }
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Server error while adding to cart";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleGetCart(const httplib::Request& req, httplib::Response& res) {
        try {
            std::string userId = req.path_params.at("userId");
            
            if (userId.empty()) {
                Json::Value error;
                error["error"] = "User ID is required";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            auto cart = cartManager.getCart(userId);
            auto recentlyViewed = cartManager.getRecentlyViewed(userId, 10);
            
            Json::Value response;
            response["userId"] = userId;
            response["cart"] = cartManager.cartToJson(cart);
            response["cartTotal"] = cartManager.getCartTotal(userId);
            response["itemCount"] = static_cast<int>(cart.size());
            
            // Add recently viewed products
            response["recentlyViewed"] = Json::Value(Json::arrayValue);
            for (int productId : recentlyViewed) {
                Product* product = productManager.getProductById(productId);
                if (product) {
                    response["recentlyViewed"].append(productManager.toJson(*product));
                }
            }
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Failed to retrieve cart";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleCreateOrder(const httplib::Request& req, httplib::Response& res) {
        try {
            Json::Value root;
            Json::Reader reader;
            
            if (!reader.parse(req.body, root)) {
                Json::Value error;
                error["error"] = "Invalid JSON format";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            if (!root.isMember("userId")) {
                Json::Value error;
                error["error"] = "Missing required field: userId";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            std::string userId = root["userId"].asString();
            OrderPriority priority = OrderPriority::STANDARD;
            std::string shippingAddress = "";
            std::string paymentMethod = "";
            
            // Parse optional fields
            if (root.isMember("priority")) {
                int priorityInt = root["priority"].asInt();
                if (priorityInt >= 1 && priorityInt <= 3) {
                    priority = static_cast<OrderPriority>(priorityInt);
                }
            }
            
            if (root.isMember("shippingAddress")) {
                shippingAddress = root["shippingAddress"].asString();
            }
            
            if (root.isMember("paymentMethod")) {
                paymentMethod = root["paymentMethod"].asString();
            }
            
            int orderId = orderProcessor.createOrder(userId, priority, shippingAddress, paymentMethod);
            
            if (orderId > 0) {
                Order* order = orderProcessor.getOrder(orderId);
                Json::Value response;
                response["success"] = true;
                response["message"] = "Order created successfully";
                response["order"] = orderProcessor.orderToJson(*order);
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, response);
                
                res.set_content(jsonString, "application/json");
                res.status = 201;
            } else {
                Json::Value error;
                error["error"] = "Failed to create order";
                error["message"] = "Cart is empty or invalid";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
            }
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Server error while creating order";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleGetOrders(const httplib::Request& req, httplib::Response& res) {
        try {
            std::string userId = req.path_params.at("userId");
            
            if (userId.empty()) {
                Json::Value error;
                error["error"] = "User ID is required";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            auto orders = orderProcessor.getUserOrders(userId);
            auto stats = orderProcessor.getOrderStatistics();
            
            Json::Value response;
            response["userId"] = userId;
            response["orders"] = orderProcessor.ordersToJson(orders);
            response["orderCount"] = static_cast<int>(orders.size());
            
            // Add queue information
            response["queueInfo"]["standardQueue"] = orderProcessor.getQueueSize();
            response["queueInfo"]["priorityQueue"] = orderProcessor.getPriorityQueueSize();
            
            // Add order statistics
            Json::Value statsJson;
            statsJson["totalOrders"] = stats.totalOrders;
            statsJson["pendingOrders"] = stats.pendingOrders;
            statsJson["processingOrders"] = stats.processingOrders;
            statsJson["shippedOrders"] = stats.shippedOrders;
            statsJson["deliveredOrders"] = stats.deliveredOrders;
            statsJson["cancelledOrders"] = stats.cancelledOrders;
            statsJson["totalRevenue"] = stats.totalRevenue;
            statsJson["averageOrderValue"] = stats.averageOrderValue;
            response["statistics"] = statsJson;
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Failed to retrieve orders";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleOptimizeDelivery(const httplib::Request& req, httplib::Response& res) {
        try {
            Json::Value root;
            Json::Reader reader;
            
            if (!reader.parse(req.body, root)) {
                Json::Value error;
                error["error"] = "Invalid JSON format";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            if (!root.isMember("startNodeId") || !root.isMember("endNodeId")) {
                Json::Value error;
                error["error"] = "Missing required fields: startNodeId, endNodeId";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 400;
                return;
            }
            
            int startNodeId = root["startNodeId"].asInt();
            int endNodeId = root["endNodeId"].asInt();
            bool useAStar = root.get("useAStar", true).asBool();
            
            // Find optimal route
            auto route = deliveryOptimizer.findOptimalRoute(startNodeId, endNodeId, useAStar);
            
            if (route.path.empty()) {
                Json::Value error;
                error["error"] = "No route found between specified nodes";
                
                Json::StreamWriterBuilder builder;
                std::string jsonString = Json::writeString(builder, error);
                
                res.set_content(jsonString, "application/json");
                res.status = 404;
                return;
            }
            
            // Find nearest warehouse for the destination
            int nearestWarehouse = deliveryOptimizer.findNearestWarehouse(endNodeId);
            
            // Get delivery statistics
            auto stats = deliveryOptimizer.getDeliveryStatistics();
            
            // Get regional groups
            auto regions = deliveryOptimizer.getRegionalGroups();
            
            Json::Value response;
            response["success"] = true;
            response["route"] = deliveryOptimizer.routeToJson(route);
            response["nearestWarehouse"] = nearestWarehouse;
            response["algorithm"] = useAStar ? "A*" : "Dijkstra";
            
            // Add delivery statistics
            Json::Value statsJson;
            statsJson["averageDeliveryDistance"] = stats.averageDeliveryDistance;
            statsJson["averageDeliveryTime"] = stats.averageDeliveryTime;
            statsJson["totalRoutes"] = stats.totalRoutes;
            statsJson["totalRegions"] = stats.totalRegions;
            statsJson["networkEfficiency"] = stats.networkEfficiency;
            response["statistics"] = statsJson;
            
            // Add regional information
            Json::Value regionsJson(Json::arrayValue);
            for (const auto& region : regions) {
                Json::Value regionArray(Json::arrayValue);
                for (int nodeId : region) {
                    regionArray.append(nodeId);
                }
                regionsJson.append(regionArray);
            }
            response["regionalGroups"] = regionsJson;
            
            // Add network graph data for visualization
            if (root.get("includeGraph", false).asBool()) {
                response["networkGraph"] = deliveryOptimizer.getNetworkGraph();
            }
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Delivery optimization failed";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }

    void handleGetSalesAnalytics(const httplib::Request& req, httplib::Response& res) {
        try {
            // Parse query parameters
            int startDay = 1;
            int endDay = 90;
            
            if (req.has_param("startDay")) {
                try {
                    startDay = std::stoi(req.get_param_value("startDay"));
                } catch (const std::exception&) {
                    startDay = 1;
                }
            }
            
            if (req.has_param("endDay")) {
                try {
                    endDay = std::stoi(req.get_param_value("endDay"));
                } catch (const std::exception&) {
                    endDay = 90;
                }
            }
            
            // Validate range
            if (startDay <= 0) startDay = 1;
            if (endDay > 365) endDay = 365;
            if (startDay > endDay) {
                std::swap(startDay, endDay);
            }
            
            Json::Value response;
            
            // Get comprehensive analytics
            response["analytics"] = analyticsEngine.analyticsToJson();
            
            // Get sales data for specified range
            response["salesData"] = analyticsEngine.salesDataToJson(startDay, endDay);
            
            // Test inventory filter
            std::vector<std::string> testSkus = {"SKU1", "SKU50", "SKU101", "INVALID_SKU"};
            Json::Value inventoryTest(Json::arrayValue);
            
            for (const std::string& sku : testSkus) {
                Json::Value testResult;
                testResult["sku"] = sku;
                testResult["likelyInStock"] = analyticsEngine.isLikelyInStock(sku);
                inventoryTest.append(testResult);
            }
            response["inventoryTest"] = inventoryTest;
            
            // Test coupon optimization
            std::vector<double> testAmounts = {75.0, 150.0, 300.0, 600.0};
            Json::Value couponTest(Json::arrayValue);
            
            for (double amount : testAmounts) {
                Json::Value testResult;
                testResult["originalAmount"] = amount;
                testResult["optimalDiscount"] = analyticsEngine.optimizeCouponDiscount(amount);
                testResult["finalAmount"] = amount - analyticsEngine.optimizeCouponDiscount(amount);
                couponTest.append(testResult);
            }
            response["couponOptimization"] = couponTest;
            
            // Security features demo
            Json::Value securityDemo;
            securityDemo["userRegistrationAvailable"] = true;
            securityDemo["passwordHashingEnabled"] = true;
            securityDemo["bloomFilterAccuracy"] = analyticsEngine.getInventoryFilterAccuracy();
            response["security"] = securityDemo;
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, response);
            
            res.set_content(jsonString, "application/json");
            res.status = 200;
            
        } catch (const std::exception& e) {
            Json::Value error;
            error["error"] = "Analytics retrieval failed";
            error["message"] = e.what();
            
            Json::StreamWriterBuilder builder;
            std::string jsonString = Json::writeString(builder, error);
            
            res.set_content(jsonString, "application/json");
            res.status = 500;
        }
    }
};

int main() {
    ECommerceServer server;
    server.start(8080);
    return 0;
}
