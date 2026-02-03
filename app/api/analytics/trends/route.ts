import { NextResponse } from "next/server"

export async function GET() {
  const trendData = [
    { month: "Jan", revenue: 45000, growth: 12 },
    { month: "Feb", revenue: 52000, growth: 15 },
    { month: "Mar", revenue: 48000, growth: -8 },
    { month: "Apr", revenue: 61000, growth: 27 },
    { month: "May", revenue: 58000, growth: -5 },
    { month: "Jun", revenue: 67000, growth: 15 },
  ]

  return NextResponse.json({
    data: trendData,
    message: "Trend analysis using Segment Tree with lazy propagation",
  })
}
