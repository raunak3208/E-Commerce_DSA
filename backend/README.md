# E-commerce DSA Backend (C++)

This is a C++ backend implementation showcasing various Data Structures and Algorithms concepts in an e-commerce system.

## DSA Concepts Implemented

### Product Management
- **Hash Maps**: O(1) product lookup by ID
- **Binary Search Tree**: Sorted product catalog by price
- **Max Heap**: Quick access to highest-rated products

### Search System
- **Trie**: Autocomplete suggestions for search
- **KMP Algorithm**: Efficient string matching for product search

## Building and Running

### Prerequisites
\`\`\`bash
# Ubuntu/Debian
sudo apt-get install libjsoncpp-dev g++ make

# Download httplib header
wget https://raw.githubusercontent.com/yhirose/cpp-httplib/master/httplib.h
mkdir -p httplib && mv httplib.h httplib/
\`\`\`

### Build
\`\`\`bash
make install-deps  # Check dependencies
make              # Build the server
make run          # Run the server
\`\`\`

### API Endpoints

#### Product Management
- `GET /api/products` - Get all products
- `POST /api/products` - Add new product
- `GET /api/products/top-rated` - Get top-rated products (Max Heap)

#### Search System
- `GET /api/search?q=query` - Search products (KMP Algorithm)
- `GET /api/search/autocomplete?prefix=text` - Autocomplete suggestions (Trie)

#### Cart Management
- `POST /api/cart/add` - Add item to cart
- `GET /api/cart/:userId` - Get user's cart

#### Order Processing
- `POST /api/orders` - Create new order
- `GET /api/orders/:userId` - Get user's orders

## Architecture

The backend is structured with separate modules for each DSA concept:
- `ProductManager`: Hash Maps, BST, Heaps
- `SearchSystem`: Trie, KMP Algorithm
- `CartManager`: Linked Lists, LRU Cache
- `OrderProcessor`: Queues, Priority Queues
- `DeliveryOptimizer`: Graph algorithms
- `AnalyticsEngine`: Segment Trees, Dynamic Programming
