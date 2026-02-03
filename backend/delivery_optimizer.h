#ifndef DELIVERY_OPTIMIZER_H
#define DELIVERY_OPTIMIZER_H

#include <vector>
#include <unordered_map>
#include <unordered_set>
#include <queue>
#include <limits>
#include <cmath>
#include <string>
#include <json/json.h>

// Location structure for coordinates
struct Location {
    double latitude;
    double longitude;
    std::string address;
    
    Location(double lat = 0.0, double lon = 0.0, const std::string& addr = "")
        : latitude(lat), longitude(lon), address(addr) {}
    
    // Calculate distance between two locations (Haversine formula)
    double distanceTo(const Location& other) const {
        const double R = 6371.0; // Earth's radius in kilometers
        double lat1Rad = latitude * M_PI / 180.0;
        double lat2Rad = other.latitude * M_PI / 180.0;
        double deltaLat = (other.latitude - latitude) * M_PI / 180.0;
        double deltaLon = (other.longitude - longitude) * M_PI / 180.0;
        
        double a = sin(deltaLat / 2) * sin(deltaLat / 2) +
                   cos(lat1Rad) * cos(lat2Rad) *
                   sin(deltaLon / 2) * sin(deltaLon / 2);
        double c = 2 * atan2(sqrt(a), sqrt(1 - a));
        
        return R * c;
    }
};

// Node types in the delivery network
enum class NodeType {
    WAREHOUSE,
    SELLER,
    CUSTOMER,
    HUB
};

// Graph node representing locations in delivery network
struct DeliveryNode {
    int nodeId;
    NodeType type;
    Location location;
    std::string name;
    int capacity; // For warehouses and hubs
    std::vector<int> inventory; // Product IDs available at this location
    
    DeliveryNode(int id, NodeType t, const Location& loc, const std::string& n, int cap = 0)
        : nodeId(id), type(t), location(loc), name(n), capacity(cap) {}
};

// Edge in the delivery graph with weight (distance/cost)
struct DeliveryEdge {
    int from;
    int to;
    double weight; // Distance or cost
    double travelTime; // Estimated travel time in hours
    
    DeliveryEdge(int f, int t, double w, double time = 0.0)
        : from(f), to(t), weight(w), travelTime(time) {}
};

// Disjoint Set Union for regional grouping
class DSU {
private:
    std::vector<int> parent;
    std::vector<int> rank;
    
public:
    DSU(int n) : parent(n), rank(n, 0) {
        for (int i = 0; i < n; i++) {
            parent[i] = i;
        }
    }
    
    int find(int x) {
        if (parent[x] != x) {
            parent[x] = find(parent[x]); // Path compression
        }
        return parent[x];
    }
    
    bool unite(int x, int y) {
        int px = find(x);
        int py = find(y);
        
        if (px == py) return false;
        
        // Union by rank
        if (rank[px] < rank[py]) {
            parent[px] = py;
        } else if (rank[px] > rank[py]) {
            parent[py] = px;
        } else {
            parent[py] = px;
            rank[px]++;
        }
        
        return true;
    }
    
    bool connected(int x, int y) {
        return find(x) == find(y);
    }
    
    std::vector<std::vector<int>> getComponents() {
        std::unordered_map<int, std::vector<int>> components;
        for (int i = 0; i < parent.size(); i++) {
            components[find(i)].push_back(i);
        }
        
        std::vector<std::vector<int>> result;
        for (const auto& pair : components) {
            result.push_back(pair.second);
        }
        return result;
    }
};

// Delivery route information
struct DeliveryRoute {
    std::vector<int> path;
    double totalDistance;
    double totalTime;
    double estimatedCost;
    std::vector<std::string> instructions;
    
    DeliveryRoute() : totalDistance(0.0), totalTime(0.0), estimatedCost(0.0) {}
};

class DeliveryOptimizer {
private:
    // Graph representation
    std::unordered_map<int, DeliveryNode> nodes;
    std::unordered_map<int, std::vector<DeliveryEdge>> adjacencyList;
    
    // Regional grouping using DSU
    std::unique_ptr<DSU> regionalDSU;
    
    int nextNodeId;
    
    // Helper methods
    void buildGraph();
    std::vector<int> dijkstraShortestPath(int start, int end);
    std::vector<int> aStarSearch(int start, int end);
    double heuristic(int nodeId, int targetId);
    void groupNodesByRegion();
    
public:
    DeliveryOptimizer();
    
    // Node management
    int addNode(NodeType type, const Location& location, const std::string& name, int capacity = 0);
    bool removeNode(int nodeId);
    DeliveryNode* getNode(int nodeId);
    std::vector<DeliveryNode> getNodesByType(NodeType type);
    
    // Edge management
    bool addEdge(int from, int to, double weight = -1.0);
    bool removeEdge(int from, int to);
    void updateEdgeWeights();
    
    // Route optimization
    DeliveryRoute findOptimalRoute(int startNodeId, int endNodeId, bool useAStar = true);
    std::vector<DeliveryRoute> findMultipleRoutes(int startNodeId, 
                                                  const std::vector<int>& destinations);
    
    // Regional optimization using DSU
    void optimizeRegionalDelivery(double maxRegionDistance = 50.0);
    std::vector<std::vector<int>> getRegionalGroups();
    int findNearestWarehouse(int customerNodeId);
    
    // Delivery scheduling
    struct DeliverySchedule {
        int orderId;
        int warehouseId;
        int customerId;
        DeliveryRoute route;
        std::chrono::system_clock::time_point scheduledTime;
        std::chrono::system_clock::time_point estimatedArrival;
    };
    
    std::vector<DeliverySchedule> optimizeDeliverySchedule(const std::vector<int>& orderIds,
                                                          const std::vector<int>& customerIds);
    
    // Analytics
    struct DeliveryStats {
        double averageDeliveryDistance;
        double averageDeliveryTime;
        int totalRoutes;
        int totalRegions;
        double networkEfficiency;
    };
    
    DeliveryStats getDeliveryStatistics();
    
    // JSON conversion
    Json::Value nodeToJson(const DeliveryNode& node);
    Json::Value routeToJson(const DeliveryRoute& route);
    Json::Value scheduleToJson(const DeliverySchedule& schedule);
    
    // Network visualization data
    Json::Value getNetworkGraph();
    
    // Initialize with sample data
    void initializeSampleNetwork();
};

#endif
