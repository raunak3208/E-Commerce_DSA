CXX = g++
CXXFLAGS = -std=c++17 -Wall -Wextra -O2
INCLUDES = -I./httplib -I./json
LIBS = -ljsoncpp -lpthread -lssl -lcrypto

SRCDIR = .
SOURCES = $(wildcard $(SRCDIR)/*.cpp)
OBJECTS = $(SOURCES:.cpp=.o)
TARGET = ecommerce_server

.PHONY: all clean install-deps

all: $(TARGET)

$(TARGET): $(OBJECTS)
	$(CXX) $(OBJECTS) -o $(TARGET) $(LIBS)

%.o: %.cpp
	$(CXX) $(CXXFLAGS) $(INCLUDES) -c $< -o $@

install-deps:
	@echo "Installing dependencies..."
	@echo "Please ensure you have the following installed:"
	@echo "- libjsoncpp-dev (sudo apt-get install libjsoncpp-dev)"
	@echo "- libssl-dev (sudo apt-get install libssl-dev)"
	@echo "- httplib.h (download from https://github.com/yhirose/cpp-httplib)"
	@echo "- Create httplib/ and json/ directories and place headers there"
	@echo "- For math functions: -lm flag is included automatically"

clean:
	rm -f $(OBJECTS) $(TARGET)

run: $(TARGET)
	./$(TARGET)

debug: CXXFLAGS += -g -DDEBUG
debug: $(TARGET)

test-analytics:
	@echo "Testing analytics endpoints..."
	@echo "Make sure server is running on port 8080"
	curl -X GET "http://localhost:8080/api/analytics/sales?startDay=1&endDay=30"

test-all-endpoints:
	@echo "Testing all major endpoints..."
	@echo "1. Get products:"
	curl -X GET http://localhost:8080/api/products
	@echo -e "\n\n2. Search products:"
	curl -X GET "http://localhost:8080/api/search?q=phone"
	@echo -e "\n\n3. Get analytics:"
	curl -X GET "http://localhost:8080/api/analytics/sales?startDay=1&endDay=30"
	@echo -e "\n\n4. Optimize delivery:"
	curl -X POST http://localhost:8080/api/delivery/optimize \
		-H "Content-Type: application/json" \
		-d '{"startNodeId": 1, "endNodeId": 10, "useAStar": true}'
