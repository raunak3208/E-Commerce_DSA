"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ShoppingCart, Package, TrendingUp, MapPin } from "lucide-react"
import { ProductGrid } from "@/components/product-grid"
import { SearchBar } from "@/components/search-bar"
import { CartSidebar } from "@/components/cart-sidebar"
import { OrderDashboard } from "@/components/order-dashboard"
import { DeliveryMap } from "@/components/delivery-map"
import { AnalyticsDashboard } from "@/components/analytics-dashboard"

const API_BASE = "/api"

export default function EcommercePage() {
  const [activeTab, setActiveTab] = useState("products")
  const [cartOpen, setCartOpen] = useState(false)
  const [cartItems, setCartItems] = useState([])
  const [searchResults, setSearchResults] = useState([])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-700">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Package className="h-8 w-8 text-indigo-600" />
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  DSA Commerce
                </h1>
              </div>
              <Badge variant="secondary" className="hidden md:inline-flex">
                C++ Backend • Advanced DSA
              </Badge>
            </div>

            <div className="flex items-center space-x-4">
              <SearchBar onResults={setSearchResults} />
              <Button variant="outline" size="sm" onClick={() => setCartOpen(true)} className="relative">
                <ShoppingCart className="h-4 w-4" />
                {cartItems.length > 0 && (
                  <Badge className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                    {cartItems.length}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-4 lg:w-fit lg:grid-cols-4">
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="delivery" className="flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Delivery
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">Product Management System</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Powered by Hash Maps for O(1) lookups, Binary Search Trees for price sorting, and Max Heaps for
                top-rated products. Experience lightning-fast product operations.
              </p>
            </div>
            <ProductGrid searchResults={searchResults} onAddToCart={setCartItems} />
          </TabsContent>

          <TabsContent value="orders" className="space-y-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">Order Processing Engine</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Dual-queue architecture with FIFO for regular orders and Priority Queues for express delivery. Includes
                stack-based undo/redo system for order management.
              </p>
            </div>
            <OrderDashboard />
          </TabsContent>

          <TabsContent value="delivery" className="space-y-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">Delivery Optimization</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Graph algorithms with Dijkstra's shortest path and A* search for optimal routing. Disjoint Set Union for
                regional optimization and cost reduction.
              </p>
            </div>
            <DeliveryMap />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="text-center space-y-4">
              <h2 className="text-3xl font-bold tracking-tight">Advanced Analytics</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                Dynamic Programming for coupon optimization and inventory allocation.
              </p>
            </div>
            <AnalyticsDashboard />
          </TabsContent>
        </Tabs>
      </main>

      {/* Cart Sidebar */}
      <CartSidebar open={cartOpen} onOpenChange={setCartOpen} items={cartItems} />
    </div>
  )
}
