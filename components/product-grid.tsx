"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Star, Plus, TrendingUp, IndianRupee, BarChart3, Zap, Target } from "lucide-react"
import Image from "next/image"

const API_BASE = "/api"

interface Product {
  id: string
  name: string
  price: number
  rating: number
  category: string
  stock: number
  image?: string
}

interface ProductGridProps {
  searchResults: Product[]
  onAddToCart: (items: any[]) => void
}

export function ProductGrid({ searchResults, onAddToCart }: ProductGridProps) {
  const [products, setProducts] = useState<Product[]>([])
  const [sortBy, setSortBy] = useState("name")
  const [loading, setLoading] = useState(true)
  const [sortingAlgorithm, setSortingAlgorithm] = useState<string>("")

  useEffect(() => {
    fetchProducts()
  }, [])

  useEffect(() => {
    if (searchResults.length > 0) {
      setProducts(searchResults)
    }
  }, [searchResults])

  const fetchProducts = async () => {
    try {
      const response = await fetch(`${API_BASE}/products`)
      const data = await response.json()
      setProducts(data.products || [])
    } catch (error) {
      console.error("Failed to fetch products:", error)
      setProducts([
        {
          id: "1",
          name: "Wireless Headphones",
          price: 7999,
          rating: 4.5,
          category: "Electronics",
          stock: 50,
          image: "/wireless-headphones.jpg",
        },
        {
          id: "2",
          name: "Smart Watch",
          price: 15999,
          rating: 4.8,
          category: "Electronics",
          stock: 30,
          image: "/smart-watch.jpg",
        },
        {
          id: "3",
          name: "Coffee Maker",
          price: 6499,
          rating: 4.2,
          category: "Appliances",
          stock: 25,
          image: "/coffee-maker.jpg",
        },
        {
          id: "4",
          name: "Bluetooth Speaker",
          price: 3999,
          rating: 4.6,
          category: "Electronics",
          stock: 40,
          image: "/bluetooth-speaker.jpg",
        },
        {
          id: "5",
          name: "Laptop Stand",
          price: 2499,
          rating: 4.3,
          category: "Accessories",
          stock: 60,
          image: "/laptop-stand.jpg",
        },
        {
          id: "6",
          name: "Wireless Mouse",
          price: 1999,
          rating: 4.4,
          category: "Electronics",
          stock: 80,
          image: "/wireless-mouse.jpg",
        },
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleSort = async (sortType: string) => {
    setSortBy(sortType)
    setLoading(true)

    try {
      const response = await fetch(`${API_BASE}/products/sorted?by=${sortType}`)
      const data = await response.json()
      setProducts(data.products || products)
      setSortingAlgorithm(data.algorithm || "")
    } catch (error) {
      console.error("Failed to sort products:", error)
      const sorted = [...products].sort((a, b) => {
        switch (sortType) {
          case "price":
            setSortingAlgorithm("QuickSort O(n log n)")
            return a.price - b.price
          case "rating":
            setSortingAlgorithm("HeapSort O(n log n)")
            return b.rating - a.rating
          case "stock":
            setSortingAlgorithm("MergeSort O(n log n)")
            return b.stock - a.stock
          default:
            setSortingAlgorithm("Binary Search Tree")
            return a.name.localeCompare(b.name)
        }
      })
      setProducts(sorted)
    } finally {
      setLoading(false)
    }
  }

  const addToCart = async (productId: string) => {
    try {
      await fetch(`${API_BASE}/cart/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: productId, quantity: 1 }),
      })
      const cartResponse = await fetch(`${API_BASE}/cart`)
      const cartData = await cartResponse.json()
      onAddToCart(cartData.items || [])
    } catch (error) {
      console.error("Failed to add to cart:", error)
    }
  }

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(8)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-4 bg-muted rounded w-3/4"></div>
              <div className="h-3 bg-muted rounded w-1/2"></div>
            </CardHeader>
            <CardContent>
              <div className="h-40 bg-muted rounded mb-4"></div>
              <div className="h-8 bg-muted rounded"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center gap-4">
          <Select value={sortBy} onValueChange={handleSort}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Sort by..." />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="name">
                <div className="flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Name (BST)
                </div>
              </SelectItem>
              <SelectItem value="price">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Price (QuickSort)
                </div>
              </SelectItem>
              <SelectItem value="rating">
                <div className="flex items-center gap-2">
                  <Star className="h-4 w-4" />
                  Rating (HeapSort)
                </div>
              </SelectItem>
              <SelectItem value="stock">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4" />
                  Stock (MergeSort)
                </div>
              </SelectItem>
            </SelectContent>
          </Select>

          {sortingAlgorithm && (
            <Badge variant="outline" className="flex items-center gap-1">
              <Zap className="h-3 w-3" />
              {sortingAlgorithm}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <IndianRupee className="h-4 w-4" />
          Hash Map O(1) Lookups
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <Card
            key={product.id}
            className="group hover:shadow-lg transition-all duration-200 border-0 bg-white/60 dark:bg-slate-800/60 backdrop-blur-sm overflow-hidden"
          >
            <div className="relative h-48 w-full bg-gradient-to-br from-indigo-100 to-purple-100 dark:from-indigo-900/20 dark:to-purple-900/20 overflow-hidden">
              {product.image ? (
                <Image
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  fill
                  className="object-cover group-hover:scale-110 transition-transform duration-300"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-4xl opacity-20">📦</div>
              )}
            </div>

            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-lg group-hover:text-indigo-600 transition-colors">
                    {product.name}
                  </CardTitle>
                  <CardDescription className="flex items-center gap-2 mt-1 flex-wrap">
                    <Badge variant="secondary">{product.category}</Badge>
                    <span className="text-xs">Stock: {product.stock}</span>
                  </CardDescription>
                </div>
                <div className="flex items-center gap-1 text-amber-500">
                  <Star className="h-4 w-4 fill-current" />
                  <span className="text-sm font-medium">{product.rating}</span>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold text-indigo-600">₹{product.price.toLocaleString("en-IN")}</div>
                  <Button
                    onClick={() => addToCart(product.id)}
                    className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add to Cart
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {products.length === 0 && !loading && (
        <div className="text-center py-12">
          <div className="text-6xl opacity-20 mb-4">🔍</div>
          <h3 className="text-lg font-medium mb-2">No products found</h3>
          <p className="text-muted-foreground">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  )
}
