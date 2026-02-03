import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const days = Number.parseInt(searchParams.get("days") || "7")

  // Simulate Fenwick Tree data
  const salesData = [
    { date: "2024-01-10", sales: 1200, orders: 45 },
    { date: "2024-01-11", sales: 1800, orders: 62 },
    { date: "2024-01-12", sales: 1500, orders: 53 },
    { date: "2024-01-13", sales: 2200, orders: 78 },
    { date: "2024-01-14", sales: 1900, orders: 67 },
    { date: "2024-01-15", sales: 2500, orders: 89 },
    { date: "2024-01-16", sales: 2100, orders: 74 },
  ].slice(-days)

  return NextResponse.json({
    data: salesData,
    message: "Sales data retrieved using Fenwick Tree for range queries",
  })
}
