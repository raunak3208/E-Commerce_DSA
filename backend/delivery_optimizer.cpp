#include "delivery_optimizer.h"
#include <algorithm>
#include <cmath>
#include <iomanip>
#include <sstream>

DeliveryOptimizer::DeliveryOptimizer() : nextNodeId(1) {
    initializeSampleNetwork();
    buildGraph();
    optimizeRegionalDelivery();
}

void DeliveryOptimizer::initializeSampleNetwork() {
    // Add warehouses
    addNode(NodeType::WAREHOUSE, Location(40.7128, -74.0060, "New York Warehouse"), "NYC Warehouse", 1000);
    addNode(NodeType::WAREHOUSE, Location(34.0522, -118.2437, "Los Angeles Warehouse"), "LA Warehouse", 800);
    addNode(NodeType::WAREHOUSE, Location(41.8781, -87.6298, "Chicago Warehouse"), "Chicago Warehouse", 600);
    
    // Add distribution hubs
    addNode(NodeType::HUB, Location(39.7392, -104.9903, "Denver Hub"), "Denver Hub", 400);
    addNode(NodeType::HUB, Location(32.7767, -96.7970, "Dallas Hub"), "Dallas Hub", 500);
    addNode(NodeType::HUB, Location(25.7617, -80.1918, "Miami Hub"), "Miami Hub", 300);
    
    // Add sellers
    addNode(NodeType::SELLER, Location(40.7589, -73.9851, "Manhattan Store"), "Electronics Plus", 50);
    addNode(NodeType::SELLER, Location(34.0928, -118.3287, "Hollywood Store"), "Tech World", 75);
    addNode(NodeType::SELLER, Location(41.8369, -87.6847, "Chicago Store"), "Gadget Central", 60);
    
    // Add customers
    addNode(NodeType::CUSTOMER, Location(40.6782, -73.9442, "Brooklyn"), "Customer A");
    addNode(NodeType::CUSTOMER, Location(34.0194, -118.4108, "Santa Monica"), "Customer B");
    addNode(NodeType::CUSTOMER, Location(41.9028, -87.6317, "Lincoln Park"), "Customer C");
    addNode(NodeType::CUSTOMER, Location(39.7817, -104.9476, "Denver Customer"), "Customer D");
    addNode(NodeType::CUSTOMER, Location(32.7555, -97.3308, "Fort Worth Customer"), "Customer E");
}

void DeliveryOptimizer::buildGraph() {
    // Connect all nodes with edges based on distance
    std::vector<int> nodeIds;
    for (const auto& pair : nodes) {
        nodeIds.push_back(pair.first);
    }
    
    // Create edges between nearby nodes (within reasonable distance)
    for (int i = 0; i < nodeIds.size(); i++) {
        for (int j = i + 1; j < nodeIds.size(); j++) {
            int id1 = nodeIds[i];
            int id2 = nodeIds[j];
            
            double distance = nodes[id1].location.distanceTo(nodes[id2].location);
            
            // Only connect nodes within 2000km to keep graph manageable
            if (distance <= 2000.0) {
                addEdge(id1, id2, distance);
            }
        }
    }
}

int DeliveryOptimizer::addNode(NodeType type, const Location& location, const std::string& name, int capacity) {
    int nodeId = nextNodeId++;
    nodes[nodeId] = DeliveryNode(nodeId, type, location, name, capacity);
    return nodeId;
}

bool DeliveryOptimizer::removeNode(int nodeId) {
    auto it = nodes.find(nodeId);
    if (it == nodes.end()) {
        return false;
    }
    
    // Remove all edges connected to this node
    adjacencyList.erase(nodeId);
    for (auto& pair : adjacencyList) {
        auto& edges = pair.second;
        edges.erase(std::remove_if(edges.begin(), edges.end(),
                                  [nodeId](const DeliveryEdge& edge) {
                                      return edge.to == nodeId;
                                  }), edges.end());
    }
    
    nodes.erase(nodeId);
    return true;
}

DeliveryNode* DeliveryOptimizer::getNode(int nodeId) {
    auto it = nodes.find(nodeId);
    return (it != nodes.end()) ? &it->second : nullptr;
}

std::vector<DeliveryNode> DeliveryOptimizer::getNodesByType(NodeType type) {
    std::vector<DeliveryNode> result;
    for (const auto& pair : nodes) {
        if (pair.second.type == type) {
            result.push_back(pair.second);
        }
    }
    return result;
}

bool DeliveryOptimizer::addEdge(int from, int to, double weight) {
    if (nodes.find(from) == nodes.end() || nodes.find(to) == nodes.end()) {
        return false;
    }
    
    if (weight < 0) {
        weight = nodes[from].location.distanceTo(nodes[to].location);
    }
    
    double travelTime = weight / 60.0; // Assume 60 km/h average speed
    
    // Add bidirectional edges
    adjacencyList[from].emplace_back(from, to, weight, travelTime);
    adjacencyList[to].emplace_back(to, from, weight, travelTime);
    
    return true;
}

bool DeliveryOptimizer::removeEdge(int from, int to) {
    auto it1 = adjacencyList.find(from);
    auto it2 = adjacencyList.find(to);
    
    bool removed = false;
    
    if (it1 != adjacencyList.end()) {
        auto& edges = it1->second;
        edges.erase(std::remove_if(edges.begin(), edges.end(),
                                  [to](const DeliveryEdge& edge) {
                                      return edge.to == to;
                                  }), edges.end());
        removed = true;
    }
    
    if (it2 != adjacencyList.end()) {
        auto& edges = it2->second;
        edges.erase(std::remove_if(edges.begin(), edges.end(),
                                  [from](const DeliveryEdge& edge) {
                                      return edge.to == from;
                                  }), edges.end());
        removed = true;
    }
    
    return removed;
}

std::vector<int> DeliveryOptimizer::dijkstraShortestPath(int start, int end) {
    std::unordered_map<int, double> distances;
    std::unordered_map<int, int> previous;
    std::priority_queue<std::pair<double, int>, std::vector<std::pair<double, int>>, 
                       std::greater<std::pair<double, int>>> pq;
    
    // Initialize distances
    for (const auto& pair : nodes) {
        distances[pair.first] = std::numeric_limits<double>::infinity();
    }
    distances[start] = 0.0;
    pq.push({0.0, start});
    
    while (!pq.empty()) {
        double currentDist = pq.top().first;
        int currentNode = pq.top().second;
        pq.pop();
        
        if (currentNode == end) break;
        if (currentDist > distances[currentNode]) continue;
        
        auto it = adjacencyList.find(currentNode);
        if (it != adjacencyList.end()) {
            for (const auto& edge : it->second) {
                double newDist = distances[currentNode] + edge.weight;
                
                if (newDist < distances[edge.to]) {
                    distances[edge.to] = newDist;
                    previous[edge.to] = currentNode;
                    pq.push({newDist, edge.to});
                }
            }
        }
    }
    
    // Reconstruct path
    std::vector<int> path;
    int current = end;
    
    while (current != start && previous.find(current) != previous.end()) {
        path.push_back(current);
        current = previous[current];
    }
    
    if (current == start) {
        path.push_back(start);
        std::reverse(path.begin(), path.end());
    } else {
        path.clear(); // No path found
    }
    
    return path;
}

std::vector<int> DeliveryOptimizer::aStarSearch(int start, int end) {
    std::unordered_map<int, double> gScore;
    std::unordered_map<int, double> fScore;
    std::unordered_map<int, int> previous;
    std::priority_queue<std::pair<double, int>, std::vector<std::pair<double, int>>, 
                       std::greater<std::pair<double, int>>> openSet;
    std::unordered_set<int> closedSet;
    
    // Initialize scores
    for (const auto& pair : nodes) {
        gScore[pair.first] = std::numeric_limits<double>::infinity();
        fScore[pair.first] = std::numeric_limits<double>::infinity();
    }
    
    gScore[start] = 0.0;
    fScore[start] = heuristic(start, end);
    openSet.push({fScore[start], start});
    
    while (!openSet.empty()) {
        int current = openSet.top().second;
        openSet.pop();
        
        if (current == end) {
            // Reconstruct path
            std::vector<int> path;
            while (current != start && previous.find(current) != previous.end()) {
                path.push_back(current);
                current = previous[current];
            }
            path.push_back(start);
            std::reverse(path.begin(), path.end());
            return path;
        }
        
        closedSet.insert(current);
        
        auto it = adjacencyList.find(current);
        if (it != adjacencyList.end()) {
            for (const auto& edge : it->second) {
                if (closedSet.find(edge.to) != closedSet.end()) continue;
                
                double tentativeGScore = gScore[current] + edge.weight;
                
                if (tentativeGScore < gScore[edge.to]) {
                    previous[edge.to] = current;
                    gScore[edge.to] = tentativeGScore;
                    fScore[edge.to] = gScore[edge.to] + heuristic(edge.to, end);
                    openSet.push({fScore[edge.to], edge.to});
                }
            }
        }
    }
    
    return std::vector<int>(); // No path found
}

double DeliveryOptimizer::heuristic(int nodeId, int targetId) {
    auto nodeIt = nodes.find(nodeId);
    auto targetIt = nodes.find(targetId);
    
    if (nodeIt == nodes.end() || targetIt == nodes.end()) {
        return std::numeric_limits<double>::infinity();
    }
    
    return nodeIt->second.location.distanceTo(targetIt->second.location);
}

DeliveryRoute DeliveryOptimizer::findOptimalRoute(int startNodeId, int endNodeId, bool useAStar) {
    DeliveryRoute route;
    
    if (useAStar) {
        route.path = aStarSearch(startNodeId, endNodeId);
    } else {
        route.path = dijkstraShortestPath(startNodeId, endNodeId);
    }
    
    if (route.path.empty()) {
        return route; // No route found
    }
    
    // Calculate route metrics
    for (int i = 0; i < route.path.size() - 1; i++) {
        int from = route.path[i];
        int to = route.path[i + 1];
        
        auto it = adjacencyList.find(from);
        if (it != adjacencyList.end()) {
            for (const auto& edge : it->second) {
                if (edge.to == to) {
                    route.totalDistance += edge.weight;
                    route.totalTime += edge.travelTime;
                    break;
                }
            }
        }
        
        // Generate instruction
        DeliveryNode* fromNode = getNode(from);
        DeliveryNode* toNode = getNode(to);
        if (fromNode && toNode) {
            std::string instruction = "Travel from " + fromNode->name + " to " + toNode->name;
            route.instructions.push_back(instruction);
        }
    }
    
    // Estimate cost (simplified: $0.50 per km + $20 base fee)
    route.estimatedCost = route.totalDistance * 0.5 + 20.0;
    
    return route;
}

void DeliveryOptimizer::optimizeRegionalDelivery(double maxRegionDistance) {
    regionalDSU = std::make_unique<DSU>(nextNodeId);
    
    // Group nodes that are within maxRegionDistance of each other
    std::vector<int> nodeIds;
    for (const auto& pair : nodes) {
        nodeIds.push_back(pair.first);
    }
    
    for (int i = 0; i < nodeIds.size(); i++) {
        for (int j = i + 1; j < nodeIds.size(); j++) {
            int id1 = nodeIds[i];
            int id2 = nodeIds[j];
            
            double distance = nodes[id1].location.distanceTo(nodes[id2].location);
            if (distance <= maxRegionDistance) {
                regionalDSU->unite(id1, id2);
            }
        }
    }
}

std::vector<std::vector<int>> DeliveryOptimizer::getRegionalGroups() {
    if (!regionalDSU) {
        optimizeRegionalDelivery();
    }
    return regionalDSU->getComponents();
}

int DeliveryOptimizer::findNearestWarehouse(int customerNodeId) {
    auto customerNode = getNode(customerNodeId);
    if (!customerNode) return -1;
    
    auto warehouses = getNodesByType(NodeType::WAREHOUSE);
    if (warehouses.empty()) return -1;
    
    int nearestWarehouse = warehouses[0].nodeId;
    double minDistance = customerNode->location.distanceTo(warehouses[0].location);
    
    for (const auto& warehouse : warehouses) {
        double distance = customerNode->location.distanceTo(warehouse.location);
        if (distance < minDistance) {
            minDistance = distance;
            nearestWarehouse = warehouse.nodeId;
        }
    }
    
    return nearestWarehouse;
}

DeliveryOptimizer::DeliveryStats DeliveryOptimizer::getDeliveryStatistics() {
    DeliveryStats stats = {0.0, 0.0, 0, 0, 0.0};
    
    // Calculate average distances and times
    double totalDistance = 0.0;
    double totalTime = 0.0;
    int edgeCount = 0;
    
    for (const auto& pair : adjacencyList) {
        for (const auto& edge : pair.second) {
            totalDistance += edge.weight;
            totalTime += edge.travelTime;
            edgeCount++;
        }
    }
    
    if (edgeCount > 0) {
        stats.averageDeliveryDistance = totalDistance / edgeCount;
        stats.averageDeliveryTime = totalTime / edgeCount;
    }
    
    stats.totalRoutes = edgeCount / 2; // Bidirectional edges
    stats.totalRegions = getRegionalGroups().size();
    
    // Simple efficiency metric: nodes per region
    if (stats.totalRegions > 0) {
        stats.networkEfficiency = static_cast<double>(nodes.size()) / stats.totalRegions;
    }
    
    return stats;
}

Json::Value DeliveryOptimizer::nodeToJson(const DeliveryNode& node) {
    Json::Value json;
    json["nodeId"] = node.nodeId;
    json["type"] = static_cast<int>(node.type);
    json["name"] = node.name;
    json["latitude"] = node.location.latitude;
    json["longitude"] = node.location.longitude;
    json["address"] = node.location.address;
    json["capacity"] = node.capacity;
    
    Json::Value inventoryArray(Json::arrayValue);
    for (int productId : node.inventory) {
        inventoryArray.append(productId);
    }
    json["inventory"] = inventoryArray;
    
    return json;
}

Json::Value DeliveryOptimizer::routeToJson(const DeliveryRoute& route) {
    Json::Value json;
    json["totalDistance"] = route.totalDistance;
    json["totalTime"] = route.totalTime;
    json["estimatedCost"] = route.estimatedCost;
    
    Json::Value pathArray(Json::arrayValue);
    for (int nodeId : route.path) {
        pathArray.append(nodeId);
    }
    json["path"] = pathArray;
    
    Json::Value instructionsArray(Json::arrayValue);
    for (const std::string& instruction : route.instructions) {
        instructionsArray.append(instruction);
    }
    json["instructions"] = instructionsArray;
    
    return json;
}

Json::Value DeliveryOptimizer::getNetworkGraph() {
    Json::Value graph;
    
    // Add nodes
    Json::Value nodesArray(Json::arrayValue);
    for (const auto& pair : nodes) {
        nodesArray.append(nodeToJson(pair.second));
    }
    graph["nodes"] = nodesArray;
    
    // Add edges
    Json::Value edgesArray(Json::arrayValue);
    std::set<std::pair<int, int>> addedEdges;
    
    for (const auto& pair : adjacencyList) {
        for (const auto& edge : pair.second) {
            // Avoid duplicate edges (since graph is bidirectional)
            std::pair<int, int> edgePair = {std::min(edge.from, edge.to), std::max(edge.from, edge.to)};
            if (addedEdges.find(edgePair) == addedEdges.end()) {
                Json::Value edgeJson;
                edgeJson["from"] = edge.from;
                edgeJson["to"] = edge.to;
                edgeJson["weight"] = edge.weight;
                edgeJson["travelTime"] = edge.travelTime;
                edgesArray.append(edgeJson);
                addedEdges.insert(edgePair);
            }
        }
    }
    graph["edges"] = edgesArray;
    
    // Add regional groups
    Json::Value regionsArray(Json::arrayValue);
    auto regions = getRegionalGroups();
    for (const auto& region : regions) {
        Json::Value regionArray(Json::arrayValue);
        for (int nodeId : region) {
            regionArray.append(nodeId);
        }
        regionsArray.append(regionArray);
    }
    graph["regions"] = regionsArray;
    
    return graph;
}
