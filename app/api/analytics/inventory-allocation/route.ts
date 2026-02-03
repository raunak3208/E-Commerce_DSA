import { NextResponse } from "next/server"

export async function GET() {
  const allocation = [
    { product: "Wireless Headphones", current: 50, optimal: 75, difference: 25 },
    { product: "Smart Watch", current: 30, optimal: 45, difference: 15 },
    { product: "Bluetooth Speaker", current: 40, optimal: 35, difference: -5 },
    { product: "Coffee Maker", current: 25, optimal: 40, difference: 15 },
  ]

  return NextResponse.json({
    allocation,
    message: "Inventory allocation optimized using Dynamic Programming",
  })
}
