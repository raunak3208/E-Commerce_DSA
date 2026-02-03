#ifndef SEARCH_SYSTEM_H
#define SEARCH_SYSTEM_H

#include <string>
#include <vector>
#include <unordered_map>
#include <memory>
#include <sstream>
#include "product_manager.h"

// Trie Node for autocomplete functionality
struct TrieNode {
    std::unordered_map<char, std::unique_ptr<TrieNode>> children;
    bool isEndOfWord;
    std::vector<std::string> suggestions; // Store suggestions at each node
    
    TrieNode() : isEndOfWord(false) {}
};

class SearchSystem {
private:
    std::unique_ptr<TrieNode> root;
    ProductManager* productManager;
    
    // KMP Algorithm for pattern matching
    std::vector<int> computeLPSArray(const std::string& pattern);
    std::vector<int> KMPSearch(const std::string& text, const std::string& pattern);
    
    // Helper functions for Trie operations
    void insertWord(const std::string& word);
    void collectSuggestions(TrieNode* node, const std::string& prefix, 
                           std::vector<std::string>& suggestions, int maxSuggestions);

public:
    SearchSystem(ProductManager* pm);
    
    // Build search index from products
    void buildSearchIndex();
    
    // Search products using KMP algorithm with scoring
    std::vector<Product> searchProducts(const std::string& query);
    
    // Get autocomplete suggestions using Trie
    std::vector<std::string> getAutocompleteSuggestions(const std::string& prefix, int maxSuggestions = 10);
    
    // Search by category
    std::vector<Product> searchByCategory(const std::string& category);
    
    // Advanced search with filters
    std::vector<Product> advancedSearch(const std::string& query, double minPrice, 
                                       double maxPrice, double minRating);
    
    // Rebuild index when products are updated
    void rebuildIndex() { buildSearchIndex(); }
};

#endif
