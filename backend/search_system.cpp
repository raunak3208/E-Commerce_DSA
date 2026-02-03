#include "search_system.h"
#include <algorithm>
#include <cctype>

SearchSystem::SearchSystem(ProductManager* pm) : productManager(pm) {
    root = std::make_unique<TrieNode>();
    buildSearchIndex();
}

void SearchSystem::buildSearchIndex() {
    auto products = productManager->getAllProducts();
    
    for (const auto& product : products) {
        // Insert product name and category into Trie for autocomplete
        std::string lowerName = product.name;
        std::transform(lowerName.begin(), lowerName.end(), lowerName.begin(), ::tolower);
        insertWord(lowerName);
        
        std::string lowerCategory = product.category;
        std::transform(lowerCategory.begin(), lowerCategory.end(), lowerCategory.begin(), ::tolower);
        insertWord(lowerCategory);
        
        std::istringstream iss(lowerName);
        std::string word;
        while (iss >> word) {
            // Remove punctuation
            word.erase(std::remove_if(word.begin(), word.end(), 
                [](char c) { return !std::isalnum(c); }), word.end());
            if (!word.empty()) {
                insertWord(word);
            }
        }
    }
}

void SearchSystem::insertWord(const std::string& word) {
    TrieNode* current = root.get();
    
    for (char c : word) {
        if (current->children.find(c) == current->children.end()) {
            current->children[c] = std::make_unique<TrieNode>();
        }
        current = current->children[c].get();
        
        // Add word to suggestions at each node (for prefix matching)
        if (current->suggestions.size() < 10) {
            // Avoid duplicates
            if (std::find(current->suggestions.begin(), current->suggestions.end(), word) 
                == current->suggestions.end()) {
                current->suggestions.push_back(word);
            }
        }
    }
    current->isEndOfWord = true;
}

std::vector<std::string> SearchSystem::getAutocompleteSuggestions(const std::string& prefix, int maxSuggestions) {
    std::vector<std::string> suggestions;
    std::string lowerPrefix = prefix;
    std::transform(lowerPrefix.begin(), lowerPrefix.end(), lowerPrefix.begin(), ::tolower);
    
    TrieNode* current = root.get();
    
    // Navigate to the prefix
    for (char c : lowerPrefix) {
        if (current->children.find(c) == current->children.end()) {
            return suggestions; // Prefix not found
        }
        current = current->children[c].get();
    }
    
    // Collect suggestions from current node
    collectSuggestions(current, lowerPrefix, suggestions, maxSuggestions);
    
    return suggestions;
}

void SearchSystem::collectSuggestions(TrieNode* node, const std::string& prefix, 
                                     std::vector<std::string>& suggestions, int maxSuggestions) {
    if (suggestions.size() >= maxSuggestions) return;
    
    if (node->isEndOfWord) {
        suggestions.push_back(prefix);
    }
    
    for (const auto& child : node->children) {
        collectSuggestions(child.second.get(), prefix + child.first, suggestions, maxSuggestions);
    }
}

// KMP Algorithm implementation
std::vector<int> SearchSystem::computeLPSArray(const std::string& pattern) {
    int m = pattern.length();
    std::vector<int> lps(m, 0);
    int len = 0;
    int i = 1;
    
    while (i < m) {
        if (pattern[i] == pattern[len]) {
            len++;
            lps[i] = len;
            i++;
        } else {
            if (len != 0) {
                len = lps[len - 1];
            } else {
                lps[i] = 0;
                i++;
            }
        }
    }
    return lps;
}

std::vector<int> SearchSystem::KMPSearch(const std::string& text, const std::string& pattern) {
    std::vector<int> matches;
    int n = text.length();
    int m = pattern.length();
    
    if (m == 0) return matches;
    
    std::vector<int> lps = computeLPSArray(pattern);
    int i = 0; // index for text
    int j = 0; // index for pattern
    
    while (i < n) {
        if (pattern[j] == text[i]) {
            i++;
            j++;
        }
        
        if (j == m) {
            matches.push_back(i - j);
            j = lps[j - 1];
        } else if (i < n && pattern[j] != text[i]) {
            if (j != 0) {
                j = lps[j - 1];
            } else {
                i++;
            }
        }
    }
    return matches;
}

std::vector<Product> SearchSystem::searchProducts(const std::string& query) {
    std::vector<Product> results;
    auto allProducts = productManager->getAllProducts();
    
    std::string lowerQuery = query;
    std::transform(lowerQuery.begin(), lowerQuery.end(), lowerQuery.begin(), ::tolower);
    
    std::vector<std::pair<Product, int>> scoredResults;
    
    for (const auto& product : allProducts) {
        std::string lowerName = product.name;
        std::string lowerDesc = product.description;
        std::string lowerCategory = product.category;
        std::transform(lowerName.begin(), lowerName.end(), lowerName.begin(), ::tolower);
        std::transform(lowerDesc.begin(), lowerDesc.end(), lowerDesc.begin(), ::tolower);
        std::transform(lowerCategory.begin(), lowerCategory.end(), lowerCategory.begin(), ::tolower);
        
        int score = 0;
        
        // Use KMP algorithm to search in product name and description
        auto nameMatches = KMPSearch(lowerName, lowerQuery);
        auto descMatches = KMPSearch(lowerDesc, lowerQuery);
        auto categoryMatches = KMPSearch(lowerCategory, lowerQuery);
        
        // Scoring: name matches are worth more than description matches
        score += nameMatches.size() * 10;
        score += descMatches.size() * 5;
        score += categoryMatches.size() * 15;
        
        // Exact matches get bonus points
        if (lowerName == lowerQuery) score += 50;
        if (lowerCategory == lowerQuery) score += 30;
        
        if (score > 0) {
            scoredResults.push_back({product, score});
        }
    }
    
    // Sort by score (highest first)
    std::sort(scoredResults.begin(), scoredResults.end(), 
              [](const auto& a, const auto& b) { return a.second > b.second; });
    
    // Extract products from scored results
    for (const auto& pair : scoredResults) {
        results.push_back(pair.first);
    }
    
    return results;
}

std::vector<Product> SearchSystem::searchByCategory(const std::string& category) {
    std::vector<Product> results;
    auto allProducts = productManager->getAllProducts();
    
    std::string lowerCategory = category;
    std::transform(lowerCategory.begin(), lowerCategory.end(), lowerCategory.begin(), ::tolower);
    
    for (const auto& product : allProducts) {
        std::string productCategory = product.category;
        std::transform(productCategory.begin(), productCategory.end(), productCategory.begin(), ::tolower);
        
        if (productCategory == lowerCategory) {
            results.push_back(product);
        }
    }
    
    return results;
}

std::vector<Product> SearchSystem::advancedSearch(const std::string& query, double minPrice, 
                                                 double maxPrice, double minRating) {
    auto searchResults = searchProducts(query);
    std::vector<Product> filteredResults;
    
    for (const auto& product : searchResults) {
        if (product.price >= minPrice && product.price <= maxPrice && product.rating >= minRating) {
            filteredResults.push_back(product);
        }
    }
    
    return filteredResults;
}
