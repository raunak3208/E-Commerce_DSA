import { type NextRequest, NextResponse } from "next/server"

// Fenwick Tree (Binary Indexed Tree) implementation for range sum queries
class FenwickTree {
  private tree: number[]
  private n: number

  constructor(size: number) {
    this.n = size
    this.tree = new Array(size + 1).fill(0)
  }

  // Update value at index i by adding delta
  update(i: number, delta: number) {
    for (let idx = i; idx <= this.n; idx += idx & -idx) {
      this.tree[idx] += delta
    }
  }

  // Get prefix sum from 1 to i
  query(i: number): number {
    let sum = 0
    for (let idx = i; idx > 0; idx -= idx & -idx) {
      sum += this.tree[idx]
    }
    return sum
  }

  // Get range sum from l to r (inclusive)
  rangeQuery(l: number, r: number): number {
    return this.query(r) - this.query(l - 1)
  }
}

// Mock sales data for demonstration
const salesData = [
  { date: "2024-01-10", sales: 12000, orders: 45 },
  { date: "2024-01-11", sales: 18000, orders: 62 },
  { date: "2024-01-12", sales: 15000, orders: 53 },
  { date: "2024-01-13", sales: 22000, orders: 78 },
  { date: "2024-01-14", sales: 19000, orders: 67 },
  { date: "2024-01-15", sales: 25000, orders: 89 },
  { date: "2024-01-16", sales: 21000, orders: 74 },
]

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const start = searchParams.get("start")
  const end = searchParams.get("end")

  if (!start || !end) {
    return NextResponse.json({ error: "Start and end dates are required" }, { status: 400 })
  }

  try {
    // Initialize Fenwick Tree with sales data
    const fenwick = new FenwickTree(salesData.length)

    // Build the tree with sales values
    salesData.forEach((day, index) => {
      fenwick.update(index + 1, day.sales)
    })

    // Find date indices
    const startIndex = salesData.findIndex((d) => d.date === start)
    const endIndex = salesData.findIndex((d) => d.date === end)

    if (startIndex === -1 || endIndex === -1) {
      return NextResponse.json({ error: "Invalid date range" }, { status: 400 })
    }

    // Perform range query (1-indexed)
    const rangeSum = fenwick.rangeQuery(startIndex + 1, endIndex + 1)
    const rangeCount = endIndex - startIndex + 1
    const averageDaily = rangeSum / rangeCount

    return NextResponse.json({
      success: true,
      data: {
        start_date: start,
        end_date: end,
        total_sales: rangeSum,
        days_count: rangeCount,
        average_daily: Math.round(averageDaily),
        algorithm: "Fenwick Tree (Binary Indexed Tree)",
        time_complexity: "O(log n) per query",
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to process range query" }, { status: 500 })
  }
}
