import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const from = searchParams.get("from")
  const to = searchParams.get("to")
  const algorithm = searchParams.get("algorithm") || "dijkstra"

  // Simulate Dijkstra's algorithm result
  const route = {
    from,
    to,
    distance: 25.7,
    time: 45,
    cost: 12.5,
    path: [from, "Distribution Hub 1", to],
    algorithm_used: algorithm === "dijkstra" ? "Dijkstra's Algorithm" : "A* Search",
  }

  return NextResponse.json({
    route,
    message: `Optimal route found using ${route.algorithm_used}`,
  })
}
