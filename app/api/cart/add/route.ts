import { NextResponse } from "next/server"

const products = [
  { id: "1", name: "Wireless Headphones", price: 99.99, rating: 4.5, category: "Electronics", stock: 50 },
  { id: "2", name: "Smart Watch", price: 199.99, rating: 4.8, category: "Electronics", stock: 30 },
  { id: "3", name: "Coffee Maker", price: 79.99, rating: 4.2, category: "Appliances", stock: 25 },
  { id: "4", name: "Bluetooth Speaker", price: 49.99, rating: 4.6, category: "Electronics", stock: 40 },
  { id: "5", name: "Laptop Stand", price: 29.99, rating: 4.3, category: "Accessories", stock: 60 },
  { id: "6", name: "Wireless Mouse", price: 24.99, rating: 4.4, category: "Electronics", stock: 80 },
]

// Simulate cart storage
const cartItems = [
  { id: "1", name: "Wireless Headphones", price: 99.99, quantity: 1 },
  { id: "2", name: "Smart Watch", price: 199.99, quantity: 2 },
]

export async function POST(request: Request) {
  const { product_id, quantity } = await request.json()

  const product = products.find((p) => p.id === product_id)
  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 })
  }

  // Simulate Linked List insertion
  const existingItem = cartItems.find((item) => item.id === product_id)
  if (existingItem) {
    existingItem.quantity += quantity
  } else {
    cartItems.push({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity,
    })
  }

  return NextResponse.json({
    success: true,
    message: "Item added using Linked List insertion",
  })
}
