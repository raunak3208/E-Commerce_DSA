#include "analytics_engine.h"
#include <random>
#include <cmath>
#include <iomanip>
#include <sstream>

void AnalyticsEngine::initializeSampleData() {
    // Generate sample sales data
    std::random_device rd;
    std::mt19937 gen(rd());
    std::uniform_real_distribution<> salesDist(100.0, 2000.0);
    std::uniform_int_distribution<> productDist(1, 10);
    std::uniform_int_distribution<> qtyDist(1, 5);
    
    // Add sample inventory items to Bloom Filter
    for (int i = 1; i <= 100; i++) {
        addToInventory("SKU" + std::to_string(i));
    }
    
    for (int day = 1; day <= 90; day++) {
        int numSales = 5 + (day % 10); // Varying sales per day
        for (int sale = 0; sale < numSales; sale++) {
            int productId = productDist(gen);
            double amount = salesDist(gen);
            int quantity = qtyDist(gen);
            recordSale(day, productId, amount, quantity);
        }
    }
    
    registerUser("admin", "admin123");
    registerUser("user1", "password123");
    registerUser("manager", "manager456");
}

void AnalyticsEngine::recordSale(int day, int productId, double amount, int quantity) {
    if (day <= 0 || day > maxDays) return;
    
    dailySales.update(day, amount);
    dailyOrders.update(day, 1);
    
 
    salesHistory.emplace_back(day, productId, amount, quantity);
    productSales[productId].emplace_back(day, productId, amount, quantity);
    
 
    productRevenue[productId] += amount;
    productSalesCount[productId] += quantity;
}

double AnalyticsEngine::getTotalSalesInRange(int startDay, int endDay) {
    if (startDay > endDay || startDay <= 0 || endDay > maxDays) return 0.0;
    return dailySales.rangeQuery(startDay, endDay);
}

int AnalyticsEngine::getTotalOrdersInRange(int startDay, int endDay) {
    if (startDay > endDay || startDay <= 0 || endDay > maxDays) return 0;
    return static_cast<int>(dailyOrders.rangeQuery(startDay, endDay));
}

double AnalyticsEngine::getAverageDailySales(int startDay, int endDay) {
    if (startDay > endDay) return 0.0;
    double totalSales = getTotalSalesInRange(startDay, endDay);
    int days = endDay - startDay + 1;
    return days > 0 ? totalSales / days : 0.0;
}

std::vector<AnalyticsEngine::ProductAnalytics> AnalyticsEngine::getTopPerformingProducts(int limit) {
    std::vector<ProductAnalytics> analytics;
    
    for (const auto& pair : productRevenue) {
        ProductAnalytics pa;
        pa.productId = pair.first;
        pa.totalRevenue = pair.second;
        pa.totalSales = productSalesCount[pair.first];
        pa.averageOrderValue = pa.totalSales > 0 ? pa.totalRevenue / pa.totalSales : 0.0;
        pa.conversionRate = 0.15; // Simplified conversion rate
        analytics.push_back(pa);
    }
    
  
    quickSort(analytics, 0, analytics.size() - 1, 
              [](const ProductAnalytics& a, const ProductAnalytics& b) {
                  return a.totalRevenue > b.totalRevenue;
              });
    
    // Assign ranks
    for (int i = 0; i < analytics.size(); i++) {
        analytics[i].rank = i + 1;
    }
    
    // Return top products
    if (limit < analytics.size()) {
        analytics.resize(limit);
    }
    
    return analytics;
}

void AnalyticsEngine::addToInventory(const std::string& productSku) {
    inventoryFilter.add(productSku);
}

bool AnalyticsEngine::isLikelyInStock(const std::string& productSku) {
    return inventoryFilter.mightContain(productSku);
}

void AnalyticsEngine::clearInventoryFilter() {
    inventoryFilter.clear();
}

double AnalyticsEngine::getInventoryFilterAccuracy() {
    return 1.0 - inventoryFilter.getFalsePositiveRate();
}

bool AnalyticsEngine::registerUser(const std::string& username, const std::string& password) {
    if (userPasswords.find(username) != userPasswords.end()) {
        return false; // User already exists
    }
    
    userPasswords[username] = SecurityManager::hashPassword(password);
    return true;
}

bool AnalyticsEngine::authenticateUser(const std::string& username, const std::string& password) {
    auto it = userPasswords.find(username);
    if (it == userPasswords.end()) {
        return false; // User not found
    }
    
    return SecurityManager::verifyPassword(password, it->second);
}

bool AnalyticsEngine::changePassword(const std::string& username, const std::string& oldPassword, const std::string& newPassword) {
    if (!authenticateUser(username, oldPassword)) {
        return false; // Old password incorrect
    }
    
    userPasswords[username] = SecurityManager::hashPassword(newPassword);
    return true;
}

double AnalyticsEngine::optimizeCouponDiscount(double totalAmount) {
    // Sample coupons for demonstration
    std::vector<CouponOptimizer::Coupon> coupons = {
        CouponOptimizer::Coupon(1, 50.0, 200.0, 1),   // $50 off $200+
        CouponOptimizer::Coupon(2, 25.0, 100.0, 1),   // $25 off $100+
        CouponOptimizer::Coupon(3, 10.0, 50.0, 1),    // $10 off $50+
        CouponOptimizer::Coupon(4, 75.0, 500.0, 1),   // $75 off $500+
    };
    
    return CouponOptimizer::findOptimalDiscount(coupons, totalAmount);
}

std::vector<int> AnalyticsEngine::optimizeInventoryAllocation(const std::vector<int>& demands, const std::vector<int>& supplies) {
    int n = demands.size();
    int m = supplies.size();
    
    // Simple DP approach for inventory allocation
    std::vector<std::vector<int>> dp(n + 1, std::vector<int>(1001, 0)); // Assuming max supply is 1000
    std::vector<int> allocation(n, 0);
    
    // Calculate optimal allocation using DP
    for (int i = 1; i <= n; i++) {
        for (int capacity = 0; capacity <= 1000; capacity++) {
            dp[i][capacity] = dp[i-1][capacity]; // Don't allocate to current demand
            
            if (capacity >= demands[i-1]) {
                dp[i][capacity] = std::max(dp[i][capacity], 
                                         dp[i-1][capacity - demands[i-1]] + demands[i-1]);
            }
        }
    }
    
    // Backtrack to find allocation
    int remainingCapacity = 1000;
    for (int i = n; i >= 1; i--) {
        if (remainingCapacity >= demands[i-1] && 
            dp[i][remainingCapacity] == dp[i-1][remainingCapacity - demands[i-1]] + demands[i-1]) {
            allocation[i-1] = demands[i-1];
            remainingCapacity -= demands[i-1];
        }
    }
    
    return allocation;
}

// Quick Sort implementation
template<typename T>
void AnalyticsEngine::quickSort(std::vector<T>& arr, int low, int high, std::function<bool(const T&, const T&)> compare) {
    if (low < high) {
        int pi = partition(arr, low, high, compare);
        quickSort(arr, low, pi - 1, compare);
        quickSort(arr, pi + 1, high, compare);
    }
}

template<typename T>
int AnalyticsEngine::partition(std::vector<T>& arr, int low, int high, std::function<bool(const T&, const T&)> compare) {
    T pivot = arr[high];
    int i = low - 1;
    
    for (int j = low; j < high; j++) {
        if (compare(arr[j], pivot)) {
            i++;
            std::swap(arr[i], arr[j]);
        }
    }
    std::swap(arr[i + 1], arr[high]);
    return i + 1;
}

// Merge Sort implementation
template<typename T>
void AnalyticsEngine::mergeSort(std::vector<T>& arr, int left, int right, std::function<bool(const T&, const T&)> compare) {
    if (left < right) {
        int mid = left + (right - left) / 2;
        mergeSort(arr, left, mid, compare);
        mergeSort(arr, mid + 1, right, compare);
        merge(arr, left, mid, right, compare);
    }
}

template<typename T>
void AnalyticsEngine::merge(std::vector<T>& arr, int left, int mid, int right, std::function<bool(const T&, const T&)> compare) {
    int n1 = mid - left + 1;
    int n2 = right - mid;
    
    std::vector<T> leftArr(n1), rightArr(n2);
    
    for (int i = 0; i < n1; i++) leftArr[i] = arr[left + i];
    for (int j = 0; j < n2; j++) rightArr[j] = arr[mid + 1 + j];
    
    int i = 0, j = 0, k = left;
    
    while (i < n1 && j < n2) {
        if (compare(leftArr[i], rightArr[j])) {
            arr[k] = leftArr[i];
            i++;
        } else {
            arr[k] = rightArr[j];
            j++;
        }
        k++;
    }
    
    while (i < n1) {
        arr[k] = leftArr[i];
        i++;
        k++;
    }
    
    while (j < n2) {
        arr[k] = rightArr[j];
        j++;
        k++;
    }
}

// Heap Sort implementation
template<typename T>
void AnalyticsEngine::heapSort(std::vector<T>& arr, std::function<bool(const T&, const T&)> compare) {
    int n = arr.size();
    
    // Build heap
    for (int i = n / 2 - 1; i >= 0; i--) {
        heapify(arr, n, i, compare);
    }
    
    // Extract elements from heap
    for (int i = n - 1; i > 0; i--) {
        std::swap(arr[0], arr[i]);
        heapify(arr, i, 0, compare);
    }
}

template<typename T>
void AnalyticsEngine::heapify(std::vector<T>& arr, int n, int i, std::function<bool(const T&, const T&)> compare) {
    int largest = i;
    int left = 2 * i + 1;
    int right = 2 * i + 2;
    
    if (left < n && compare(arr[left], arr[largest])) {
        largest = left;
    }
    
    if (right < n && compare(arr[right], arr[largest])) {
        largest = right;
    }
    
    if (largest != i) {
        std::swap(arr[i], arr[largest]);
        heapify(arr, n, largest, compare);
    }
}

AnalyticsEngine::TrendAnalysis AnalyticsEngine::analyzeSalesTrend(int days) {
    TrendAnalysis trend;
    
    if (days > maxDays) days = maxDays;
    
    std::vector<double> dailySalesData;
    for (int i = 1; i <= days; i++) {
        dailySalesData.push_back(dailySales.rangeQuery(i, i));
    }
    
    // Calculate growth rate
    if (dailySalesData.size() >= 2) {
        double firstWeek = 0.0, lastWeek = 0.0;
        int weekSize = std::min(7, static_cast<int>(dailySalesData.size()));
        
        for (int i = 0; i < weekSize; i++) {
            firstWeek += dailySalesData[i];
            lastWeek += dailySalesData[dailySalesData.size() - weekSize + i];
        }
        
        trend.growthRate = firstWeek > 0 ? ((lastWeek - firstWeek) / firstWeek) * 100.0 : 0.0;
    }
    
    // Calculate moving average
    int windowSize = 7; // 7-day moving average
    for (int i = windowSize - 1; i < dailySalesData.size(); i++) {
        double sum = 0.0;
        for (int j = i - windowSize + 1; j <= i; j++) {
            sum += dailySalesData[j];
        }
        trend.movingAverage.push_back(sum / windowSize);
    }
    
    // Simple seasonality index (simplified)
    trend.seasonalityIndex = 1.0;
    
    // Simple forecast (linear trend)
    if (trend.movingAverage.size() >= 2) {
        double lastValue = trend.movingAverage.back();
        double secondLastValue = trend.movingAverage[trend.movingAverage.size() - 2];
        double trendSlope = lastValue - secondLastValue;
        
        for (int i = 1; i <= 7; i++) { // 7-day forecast
            trend.forecast.push_back(lastValue + trendSlope * i);
        }
    }
    
    return trend;
}

Json::Value AnalyticsEngine::analyticsToJson() {
    Json::Value json;
    
    // Sales summary
    double totalSales = getTotalSalesInRange(1, maxDays);
    int totalOrders = getTotalOrdersInRange(1, maxDays);
    
    json["totalSales"] = totalSales;
    json["totalOrders"] = totalOrders;
    json["averageOrderValue"] = totalOrders > 0 ? totalSales / totalOrders : 0.0;
    
    // Top products
    auto topProducts = getTopPerformingProducts(5);
    json["topProducts"] = productAnalyticsToJson(topProducts);
    
    // Inventory filter stats
    json["inventoryFilter"]["accuracy"] = getInventoryFilterAccuracy();
    json["inventoryFilter"]["falsePositiveRate"] = inventoryFilter.getFalsePositiveRate();
    
    // Trend analysis
    auto trend = analyzeSalesTrend(30);
    Json::Value trendJson;
    trendJson["growthRate"] = trend.growthRate;
    trendJson["seasonalityIndex"] = trend.seasonalityIndex;
    
    Json::Value movingAvgArray(Json::arrayValue);
    for (double val : trend.movingAverage) {
        movingAvgArray.append(val);
    }
    trendJson["movingAverage"] = movingAvgArray;
    
    Json::Value forecastArray(Json::arrayValue);
    for (double val : trend.forecast) {
        forecastArray.append(val);
    }
    trendJson["forecast"] = forecastArray;
    
    json["trendAnalysis"] = trendJson;
    
    return json;
}

Json::Value AnalyticsEngine::salesDataToJson(int startDay, int endDay) {
    Json::Value json;
    
    json["startDay"] = startDay;
    json["endDay"] = endDay;
    json["totalSales"] = getTotalSalesInRange(startDay, endDay);
    json["totalOrders"] = getTotalOrdersInRange(startDay, endDay);
    json["averageDailySales"] = getAverageDailySales(startDay, endDay);
    
    // Daily breakdown
    Json::Value dailyData(Json::arrayValue);
    for (int day = startDay; day <= endDay; day++) {
        Json::Value dayJson;
        dayJson["day"] = day;
        dayJson["sales"] = dailySales.rangeQuery(day, day);
        dayJson["orders"] = static_cast<int>(dailyOrders.rangeQuery(day, day));
        dailyData.append(dayJson);
    }
    json["dailyBreakdown"] = dailyData;
    
    return json;
}

Json::Value AnalyticsEngine::productAnalyticsToJson(const std::vector<ProductAnalytics>& analytics) {
    Json::Value jsonArray(Json::arrayValue);
    
    for (const auto& pa : analytics) {
        Json::Value productJson;
        productJson["productId"] = pa.productId;
        productJson["totalRevenue"] = pa.totalRevenue;
        productJson["totalSales"] = pa.totalSales;
        productJson["averageOrderValue"] = pa.averageOrderValue;
        productJson["conversionRate"] = pa.conversionRate;
        productJson["rank"] = pa.rank;
        jsonArray.append(productJson);
    }
    
    return jsonArray;
}

// Explicit template instantiations
template void AnalyticsEngine::quickSort<AnalyticsEngine::ProductAnalytics>(
    std::vector<AnalyticsEngine::ProductAnalytics>&, int, int, 
    std::function<bool(const AnalyticsEngine::ProductAnalytics&, const AnalyticsEngine::ProductAnalytics&)>);

template void AnalyticsEngine::mergeSort<AnalyticsEngine::ProductAnalytics>(
    std::vector<AnalyticsEngine::ProductAnalytics>&, int, int, 
    std::function<bool(const AnalyticsEngine::ProductAnalytics&, const AnalyticsEngine::ProductAnalytics&)>);

template void AnalyticsEngine::heapSort<AnalyticsEngine::ProductAnalytics>(
    std::vector<AnalyticsEngine::ProductAnalytics>&, 
    std::function<bool(const AnalyticsEngine::ProductAnalytics&, const AnalyticsEngine::ProductAnalytics&)>);
