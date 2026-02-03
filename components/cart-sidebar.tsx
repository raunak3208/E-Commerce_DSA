"use client"

import { useState, useEffect } from "react"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Plus, Minus, Trash2, ShoppingBag, ArrowRight, CheckCircle } from "lucide-react"

const API_BASE = "/api"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
}

interface CartSidebarProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  items: CartItem[]
}

export function CartSidebar({ open, onOpenChange, items }: CartSidebarProps) {
  const [cartItems, setCartItems] = useState<CartItem[]>(items)
  const [recentlyViewed, setRecentlyViewed] = useState<any[]>([])
  const [showCheckout, setShowCheckout] = useState(false)
  const [checkoutStep, setCheckoutStep] = useState(1)
  const [customerInfo, setCustomerInfo] = useState({
    name: "",
    email: "",
    address: "",
  })
  const [checkoutResult, setCheckoutResult] = useState<any>(null)
  const [linkedListSteps, setLinkedListSteps] = useState<string[]>([])

  useEffect(() => {
    if (open) {
      fetchCart()
      fetchRecentlyViewed()
    }
  }, [open])

  const fetchCart = async () => {
    try {
      const response = await fetch(`${API_BASE}/cart`)
      const data = await response.json()
      setCartItems(data.items || [])
    } catch (error) {
      console.error("Failed to fetch cart:", error)
      setCartItems([
        { id: "1", name: "Wireless Headphones", price: 7999, quantity: 1 },
        { id: "2", name: "Smart Watch", price: 15999, quantity: 2 },
      ])
    }
  }

  const fetchRecentlyViewed = async () => {
    try {
      const response = await fetch(`${API_BASE}/cart/recently-viewed`)
      const data = await response.json()
      setRecentlyViewed(data.products || [])
    } catch (error) {
      console.error("Failed to fetch recently viewed:", error)
      setRecentlyViewed([
        { id: "3", name: "Coffee Maker", price: 6499 },
        { id: "4", name: "Bluetooth Speaker", price: 3999 },
      ])
    }
  }

  const updateQuantity = async (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(itemId)
      return
    }

    try {
      await fetch(`${API_BASE}/cart/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: itemId, quantity: newQuantity }),
      })
      fetchCart()
    } catch (error) {
      console.error("Failed to update quantity:", error)
    }
  }

  const removeItem = async (itemId: string) => {
    try {
      await fetch(`${API_BASE}/cart/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: itemId }),
      })
      fetchCart()
    } catch (error) {
      console.error("Failed to remove item:", error)
    }
  }

  const processCheckout = async () => {
    if (!customerInfo.name || !customerInfo.email || !customerInfo.address) {
      alert("Please fill in all customer information")
      return
    }

    try {
      const response = await fetch(`${API_BASE}/cart/checkout`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cartItems,
          customerInfo,
        }),
      })

      const result = await response.json()

      if (result.success) {
        setCheckoutResult(result)
        setLinkedListSteps(result.linkedListSteps || [])
        setCheckoutStep(3)
      } else {
        alert("Checkout failed. Please try again.")
      }
    } catch (error) {
      console.error("Checkout failed:", error)
      alert("Checkout failed. Please try again.")
    }
  }

  const resetCheckout = () => {
    setShowCheckout(false)
    setCheckoutStep(1)
    setCustomerInfo({ name: "", email: "", address: "" })
    setCheckoutResult(null)
    setLinkedListSteps([])
  }

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-lg">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <ShoppingBag className="h-5 w-5" />
            {showCheckout ? "Checkout Process" : "Shopping Cart"}
          </SheetTitle>
          <SheetDescription>
            {showCheckout
              ? "Linked List traversal for order processing"
              : "Linked List implementation with LRU cache optimization"}
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col h-full">
          {!showCheckout ? (
            <>
              <ScrollArea className="flex-1 mt-6">
                <div className="space-y-4">
                  {cartItems.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-4xl opacity-20 mb-4">🛒</div>
                      <p className="text-muted-foreground">Your cart is empty</p>
                    </div>
                  ) : (
                    cartItems.map((item) => (
                      <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                        <div className="flex-1">
                          <h4 className="font-medium">{item.name}</h4>
                          <p className="text-sm text-muted-foreground">₹{item.price.toLocaleString("en-IN")}</p>
                        </div>

                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <span className="w-8 text-center">{item.quantity}</span>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>

                        <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    ))
                  )}

                  {recentlyViewed.length > 0 && (
                    <>
                      <Separator className="my-6" />
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <h3 className="font-medium">Recently Viewed</h3>
                          <Badge variant="outline" className="text-xs">
                            Doubly Linked List
                          </Badge>
                        </div>
                        <div className="space-y-2">
                          {recentlyViewed.map((product) => (
                            <div key={product.id} className="flex items-center justify-between p-2 border rounded">
                              <div>
                                <p className="text-sm font-medium">{product.name}</p>
                                <p className="text-xs text-muted-foreground">
                                  ₹{product.price.toLocaleString("en-IN")}
                                </p>
                              </div>
                              <Button size="sm" variant="outline">
                                <Plus className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </ScrollArea>

              {cartItems.length > 0 && (
                <div className="border-t pt-4 mt-4">
                  <div className="flex justify-between items-center mb-4">
                    <span className="font-medium">Total:</span>
                    <span className="text-xl font-bold">₹{total.toLocaleString("en-IN")}</span>
                  </div>
                  <Button
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
                    onClick={() => setShowCheckout(true)}
                  >
                    Proceed to Checkout
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="flex-1 mt-6">
              {checkoutStep === 1 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline">Step 1</Badge>
                    <span className="font-medium">Customer Information</span>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={customerInfo.name}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={customerInfo.email}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={customerInfo.address}
                        onChange={(e) => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                        placeholder="Enter your address"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={resetCheckout} className="flex-1 bg-transparent">
                      Back to Cart
                    </Button>
                    <Button onClick={() => setCheckoutStep(2)} className="flex-1">
                      Continue
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {checkoutStep === 2 && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Badge variant="outline">Step 2</Badge>
                    <span className="font-medium">Order Summary</span>
                  </div>

                  <div className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-2">Customer Details</h4>
                      <p className="text-sm">{customerInfo.name}</p>
                      <p className="text-sm text-muted-foreground">{customerInfo.email}</p>
                      <p className="text-sm text-muted-foreground">{customerInfo.address}</p>
                    </div>

                    <div className="space-y-2">
                      <h4 className="font-medium">Items (Linked List Structure)</h4>
                      {cartItems.map((item, index) => (
                        <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">
                              Node {index + 1}
                            </Badge>
                            <span className="text-sm">
                              {item.name} x{item.quantity}
                            </span>
                          </div>
                          <span className="text-sm font-medium">
                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-between items-center p-4 bg-muted rounded-lg">
                      <span className="font-medium">Total Amount:</span>
                      <span className="text-xl font-bold">₹{total.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setCheckoutStep(1)} className="flex-1">
                      Back
                    </Button>
                    <Button onClick={processCheckout} className="flex-1 bg-green-600 hover:bg-green-700">
                      Process Order
                      <CheckCircle className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}

              {checkoutStep === 3 && checkoutResult && (
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-4">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium text-green-600">Order Processed Successfully!</span>
                  </div>

                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-medium text-green-800 mb-2">Order ID: {checkoutResult.orderId}</h4>
                    <p className="text-sm text-green-700">
                      Total: ₹{checkoutResult.totalAmount.toLocaleString("en-IN")}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium">Linked List Traversal Steps:</h4>
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {linkedListSteps.map((step, index) => (
                        <div key={index} className="p-2 bg-muted rounded text-sm">
                          {step}
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => {
                      resetCheckout()
                      onOpenChange(false)
                    }}
                    className="w-full"
                  >
                    Close
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  )
}
