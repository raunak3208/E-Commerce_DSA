import { NextResponse } from "next/server"

export async function GET() {
  const regions = [
    { id: 1, locations: ["Warehouse A", "Distribution Hub 1", "Customer Location 1"], cost_savings: 15.5 },
    { id: 2, locations: ["Warehouse B", "Distribution Hub 2", "Customer Location 2"], cost_savings: 22.3 },
    { id: 3, locations: ["Warehouse C", "Distribution Hub 3", "Customer Location 3"], cost_savings: 18.7 },
  ]

  return NextResponse.json({
    regions,
    message: "Regional optimization using Disjoint Set Union (DSU)",
  })
}
