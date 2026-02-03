import { NextResponse } from "next/server"

export async function GET() {
  // Simulate Dynamic Programming optimization
  const optimization = {
    optimal_discount: 15,
    expected_increase: 23.5,
    max_budget: 5000,
    message: "Coupon optimization using Dynamic Programming",
  }

  return NextResponse.json(optimization)
}
