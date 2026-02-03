import { NextResponse } from "next/server"

// Simulate recently viewed products using Doubly Linked List
const recentlyViewed = [
  { id: "3", name: "Coffee Maker", price: 79.99 },
  { id: "4", name: "Bluetooth Speaker", price: 49.99 },
  { id: "7", name: "USB-C Hub", price: 39.99 },
]

export async function GET() {
  return NextResponse.json({
    products: recentlyViewed,
    message: "Recently viewed managed by Doubly Linked List",
  })
}
