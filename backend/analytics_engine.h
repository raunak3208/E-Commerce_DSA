#ifndef ANALYTICS_ENGINE_H
#define ANALYTICS_ENGINE_H

#include <vector>
#include <unordered_map>
#include <unordered_set>
#include <string>
#include <chrono>
#include <algorithm>
#include <functional>
#include <bitset>
#include <json/json.h>
#include <openssl/sha.h>
#include <openssl/rand.h>

// Fenwick Tree (Binary Indexed Tree) for range sum queries
class FenwickTree {
private:
    std::vector<double> tree;
    int n;

public:
    FenwickTree(int size) : n(size) {
        tree.assign(n + 1, 0.0);
    }
    
    void update(int idx, double val) {
        for (int i = idx; i <= n; i += i & (-i)) {
            tree[i] += val;
        }
    }
    
    double query(int idx) {
        double sum = 0.0;
        for (int i = idx; i > 0; i -= i & (-i)) {
            sum += tree[i];
        }
        return sum;
    }
    
    double rangeQuery(int left, int right) {
        if (left > right) return 0.0;
        return query(right) - query(left - 1);
    }
    
    void clear() {
        std::fill(tree.begin(), tree.end(), 0.0);
    }
};

// Segment Tree for range queries with lazy propagation
class SegmentTree {
private:
    std::vector<double> tree;
    std::vector<double> lazy;
    int n;
    
    void build(const std::vector<double>& arr, int node, int start, int end) {
        if (start == end) {
            tree[node] = arr[start];
        } else {
            int mid = (start + end) / 2;
            build(arr, 2 * node, start, mid);
            build(arr, 2 * node + 1, mid + 1, end);
            tree[node] = tree[2 * node] + tree[2 * node + 1];
        }
    }
    
    void updateLazy(int node, int start, int end) {
        if (lazy[node] != 0) {
            tree[node] += lazy[node] * (end - start + 1);
            if (start != end) {
                lazy[2 * node] += lazy[node];
                lazy[2 * node + 1] += lazy[node];
            }
            lazy[node] = 0;
        }
    }
    
    void updateRange(int node, int start, int end, int l, int r, double val) {
        updateLazy(node, start, end);
        if (start > r || end < l) return;
        
        if (start >= l && end <= r) {
            lazy[node] += val;
            updateLazy(node, start, end);
            return;
        }
        
        int mid = (start + end) / 2;
        updateRange(2 * node, start, mid, l, r, val);
        updateRange(2 * node + 1, mid + 1, end, l, r, val);
        updateLazy(2 * node, start, mid);
        updateLazy(2 * node + 1, mid + 1, end);
        tree[node] = tree[2 * node] + tree[2 * node + 1];
    }
    
    double queryRange(int node, int start, int end, int l, int r) {
        if (start > r || end < l) return 0.0;
        updateLazy(node, start, end);
        
        if (start >= l && end <= r) {
            return tree[node];
        }
        
        int mid = (start + end) / 2;
        return queryRange(2 * node, start, mid, l, r) + 
               queryRange(2 * node + 1, mid + 1, end, l, r);
    }

public:
    SegmentTree(const std::vector<double>& arr) {
        n = arr.size();
        tree.assign(4 * n, 0.0);
        lazy.assign(4 * n, 0.0);
        build(arr, 1, 0, n - 1);
    }
    
    void updateRange(int l, int r, double val) {
        updateRange(1, 0, n - 1, l, r, val);
    }
    
    double queryRange(int l, int r) {
        return queryRange(1, 0, n - 1, l, r);
    }
};

// Bloom Filter for fast membership testing
class BloomFilter {
private:
    std::bitset<10000> bits;
    int numHashes;
    int size;
    
    std::vector<std::hash<std::string>> hashFunctions;
    
    size_t hash1(const std::string& item) {
        return std::hash<std::string>{}(item) % size;
    }
    
    size_t hash2(const std::string& item) {
        return (std::hash<std::string>{}(item + "salt1") * 31) % size;
    }
    
    size_t hash3(const std::string& item) {
        return (std::hash<std::string>{}(item + "salt2") * 37) % size;
    }

public:
    BloomFilter(int filterSize = 10000, int numHashFunctions = 3) 
        : size(filterSize), numHashes(numHashFunctions) {
        bits.reset();
    }
    
    void add(const std::string& item) {
        bits[hash1(item)] = 1;
        bits[hash2(item)] = 1;
        bits[hash3(item)] = 1;
    }
    
    bool mightContain(const std::string& item) {
        return bits[hash1(item)] && bits[hash2(item)] && bits[hash3(item)];
    }
    
    void clear() {
        bits.reset();
    }
    
    double getFalsePositiveRate() {
        int setBits = bits.count();
        double ratio = static_cast<double>(setBits) / size;
        return std::pow(ratio, numHashes);
    }
};

// Security utilities
class SecurityManager {
private:
    static std::string generateSalt(int length = 16) {
        const std::string chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        std::string salt;
        
        unsigned char buffer[16];
        if (RAND_bytes(buffer, length) == 1) {
            for (int i = 0; i < length; i++) {
                salt += chars[buffer[i] % chars.length()];
            }
        }
        
        return salt;
    }

public:
    static std::string hashPassword(const std::string& password) {
        std::string salt = generateSalt();
        std::string saltedPassword = password + salt;
        
        unsigned char hash[SHA256_DIGEST_LENGTH];
        SHA256_CTX sha256;
        SHA256_Init(&sha256);
        SHA256_Update(&sha256, saltedPassword.c_str(), saltedPassword.length());
        SHA256_Final(hash, &sha256);
        
        std::string hashedPassword;
        for (int i = 0; i < SHA256_DIGEST_LENGTH; i++) {
            char hex[3];
            sprintf(hex, "%02x", hash[i]);
            hashedPassword += hex;
        }
        
        return salt + ":" + hashedPassword;
    }
    
    static bool verifyPassword(const std::string& password, const std::string& storedHash) {
        size_t colonPos = storedHash.find(':');
        if (colonPos == std::string::npos) return false;
        
        std::string salt = storedHash.substr(0, colonPos);
        std::string hash = storedHash.substr(colonPos + 1);
        
        std::string saltedPassword = password + salt;
        
        unsigned char newHash[SHA256_DIGEST_LENGTH];
        SHA256_CTX sha256;
        SHA256_Init(&sha256);
        SHA256_Update(&sha256, saltedPassword.c_str(), saltedPassword.length());
        SHA256_Final(newHash, &sha256);
        
        std::string newHashString;
        for (int i = 0; i < SHA256_DIGEST_LENGTH; i++) {
            char hex[3];
            sprintf(hex, "%02x", newHash[i]);
            newHashString += hex;
        }
        
        return hash == newHashString;
    }
};

// Sales data structure
struct SalesRecord {
    int day;
    int productId;
    double amount;
    int quantity;
    std::chrono::system_clock::time_point timestamp;
    
    SalesRecord(int d, int pid, double amt, int qty) 
        : day(d), productId(pid), amount(amt), quantity(qty), 
          timestamp(std::chrono::system_clock::now()) {}
};

// Dynamic Programming for coupon optimization
struct CouponOptimizer {
    struct Coupon {
        int id;
        double discount;
        double minPurchase;
        int maxUses;
        std::chrono::system_clock::time_point expiry;
        
        Coupon(int i, double d, double min, int uses) 
            : id(i), discount(d), minPurchase(min), maxUses(uses) {
            expiry = std::chrono::system_clock::now() + std::chrono::hours(24 * 30); // 30 days
        }
    };
    
    // DP to find optimal coupon combination for maximum discount
    static double findOptimalDiscount(const std::vector<Coupon>& coupons, double totalAmount) {
        int n = coupons.size();
        std::vector<std::vector<double>> dp(n + 1, std::vector<double>(static_cast<int>(totalAmount) + 1, 0.0));
        
        for (int i = 1; i <= n; i++) {
            for (int amount = 0; amount <= static_cast<int>(totalAmount); amount++) {
                // Don't use current coupon
                dp[i][amount] = dp[i-1][amount];
                
                // Use current coupon if applicable
                if (amount >= coupons[i-1].minPurchase) {
                    double discount = std::min(coupons[i-1].discount, amount * 0.5); // Max 50% discount
                    dp[i][amount] = std::max(dp[i][amount], dp[i-1][amount] + discount);
                }
            }
        }
        
        return dp[n][static_cast<int>(totalAmount)];
    }
};

class AnalyticsEngine {
private:
    // Sales analytics using Fenwick Tree
    FenwickTree dailySales;
    FenwickTree dailyOrders;
    
    // Product performance using Segment Tree
    std::unique_ptr<SegmentTree> productPerformance;
    
    // Inventory tracking with Bloom Filter
    BloomFilter inventoryFilter;
    
    // Sales records
    std::vector<SalesRecord> salesHistory;
    std::unordered_map<int, std::vector<SalesRecord>> productSales;
    
    // User security
    std::unordered_map<std::string, std::string> userPasswords;
    
    // Analytics data
    std::unordered_map<int, double> productRevenue;
    std::unordered_map<int, int> productSalesCount;
    std::unordered_map<std::string, int> categoryPerformance;
    
    int maxDays;

public:
    AnalyticsEngine(int days = 365) : dailySales(days), dailyOrders(days), maxDays(days) {
        // Initialize with sample data
        initializeSampleData();
    }
    
    // Sales analytics
    void recordSale(int day, int productId, double amount, int quantity);
    double getTotalSalesInRange(int startDay, int endDay);
    int getTotalOrdersInRange(int startDay, int endDay);
    double getAverageDailySales(int startDay, int endDay);
    
    // Product analytics
    struct ProductAnalytics {
        int productId;
        double totalRevenue;
        int totalSales;
        double averageOrderValue;
        double conversionRate;
        int rank;
    };
    
    std::vector<ProductAnalytics> getTopPerformingProducts(int limit = 10);
    std::vector<ProductAnalytics> getProductAnalyticsByCategory(const std::string& category);
    
    // Inventory management with Bloom Filter
    void addToInventory(const std::string& productSku);
    bool isLikelyInStock(const std::string& productSku);
    void clearInventoryFilter();
    double getInventoryFilterAccuracy();
    
    // Security features
    bool registerUser(const std::string& username, const std::string& password);
    bool authenticateUser(const std::string& username, const std::string& password);
    bool changePassword(const std::string& username, const std::string& oldPassword, const std::string& newPassword);
    
    // Dynamic Programming optimizations
    double optimizeCouponDiscount(double totalAmount);
    std::vector<int> optimizeInventoryAllocation(const std::vector<int>& demands, const std::vector<int>& supplies);
    
    // Sorting algorithms for rankings
    enum class SortCriteria { PRICE, SALES, RATING, REVENUE };
    
    template<typename T>
    void quickSort(std::vector<T>& arr, int low, int high, std::function<bool(const T&, const T&)> compare);
    
    template<typename T>
    void mergeSort(std::vector<T>& arr, int left, int right, std::function<bool(const T&, const T&)> compare);
    
    template<typename T>
    void heapSort(std::vector<T>& arr, std::function<bool(const T&, const T&)> compare);
    
    // Advanced analytics
    struct TrendAnalysis {
        double growthRate;
        std::vector<double> movingAverage;
        double seasonalityIndex;
        std::vector<double> forecast;
    };
    
    TrendAnalysis analyzeSalesTrend(int days = 30);
    
    struct CustomerSegmentation {
        std::string segment;
        int customerCount;
        double averageOrderValue;
        double totalRevenue;
        double retentionRate;
    };
    
    std::vector<CustomerSegmentation> segmentCustomers();
    
    // JSON conversion
    Json::Value analyticsToJson();
    Json::Value salesDataToJson(int startDay, int endDay);
    Json::Value productAnalyticsToJson(const std::vector<ProductAnalytics>& analytics);
    
private:
    void initializeSampleData();
    
    template<typename T>
    int partition(std::vector<T>& arr, int low, int high, std::function<bool(const T&, const T&)> compare);
    
    template<typename T>
    void merge(std::vector<T>& arr, int left, int mid, int right, std::function<bool(const T&, const T&)> compare);
    
    template<typename T>
    void heapify(std::vector<T>& arr, int n, int i, std::function<bool(const T&, const T&)> compare);
};

#endif
