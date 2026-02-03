import { NextResponse } from "next/server"

// Simulate cart storage (in real app, this would be in database/session)
const cartItems = [
  { id: "1", name: "Wireless Headphones", price: 99.99, quantity: 1 },
  { id: "2", name: "Smart Watch", price: 199.99, quantity: 2 },
]

export async function GET() {
  return NextResponse.json({
    items: cartItems,
    message: "Cart retrieved using Linked List implementation",
  })
}
