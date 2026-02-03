import { type NextRequest, NextResponse } from "next/server"

// Graph representation for delivery network
interface Node {
  id: string
  name: string
  x: number
  y: number
}

interface Edge {
  from: string
  to: string
  weight: number
  time: number
}

// Sample delivery network graph
const nodes: Node[] = [
  { id: "WA", name: "Warehouse A", x: 100, y: 100 },
  { id: "WB", name: "Warehouse B", x: 300, y: 100 },
  { id: "DH1", name: "Distribution Hub 1", x: 200, y: 200 },
  { id: "DH2", name: "Distribution Hub 2", x: 400, y: 200 },
  { id: "CL1", name: "Customer Location 1", x: 150, y: 300 },
  { id: "CL2", name: "Customer Location 2", x: 250, y: 300 },
  { id: "CL3", name: "Customer Location 3", x: 350, y: 300 },
]

const edges: Edge[] = [
  { from: "WA", to: "DH1", weight: 15.2, time: 25 },
  { from: "WB", to: "DH2", weight: 18.7, time: 30 },
  { from: "DH1", to: "CL1", weight: 12.5, time: 20 },
  { from: "DH1", to: "CL2", weight: 10.3, time: 18 },
  { from: "DH2", to: "CL2", weight: 14.8, time: 22 },
  { from: "DH2", to: "CL3", weight: 11.9, time: 19 },
  { from: "WA", to: "WB", weight: 25.0, time: 40 },
  { from: "DH1", to: "DH2", weight: 20.5, time: 35 },
]

// Dijkstra's Algorithm implementation
function dijkstra(start: string, end: string): { distance: number; path: string[]; time: number } {
  const distances: { [key: string]: number } = {}
  const times: { [key: string]: number } = {}
  const previous: { [key: string]: string | null } = {}
  const unvisited = new Set<string>()

  // Initialize distances
  nodes.forEach((node) => {
    distances[node.id] = node.id === start ? 0 : Number.POSITIVE_INFINITY
    times[node.id] = node.id === start ? 0 : Number.POSITIVE_INFINITY
    previous[node.id] = null
    unvisited.add(node.id)
  })

  while (unvisited.size > 0) {
    // Find unvisited node with minimum distance
    const current = Array.from(unvisited).reduce((min, node) => (distances[node] < distances[min] ? node : min))

    if (distances[current] === Number.POSITIVE_INFINITY) break

    unvisited.delete(current)

    // Update distances to neighbors
    edges.forEach((edge) => {
      if (edge.from === current && unvisited.has(edge.to)) {
        const newDistance = distances[current] + edge.weight
        const newTime = times[current] + edge.time

        if (newDistance < distances[edge.to]) {
          distances[edge.to] = newDistance
          times[edge.to] = newTime
          previous[edge.to] = current
        }
      }
    })
  }

  // Reconstruct path
  const path: string[] = []
  let current = end
  while (current !== null) {
    path.unshift(current)
    current = previous[current]
  }

  return {
    distance: Math.round(distances[end] * 10) / 10,
    time: times[end],
    path: path.map((id) => nodes.find((n) => n.id === id)?.name || id),
  }
}

// A* Algorithm implementation with heuristic
function aStar(start: string, end: string): { distance: number; path: string[]; time: number } {
  const startNode = nodes.find((n) => n.id === start)
  const endNode = nodes.find((n) => n.id === end)

  if (!startNode || !endNode) {
    return dijkstra(start, end) // Fallback to Dijkstra
  }

  // Heuristic function (Euclidean distance)
  const heuristic = (nodeId: string): number => {
    const node = nodes.find((n) => n.id === nodeId)
    if (!node) return 0
    return Math.sqrt(Math.pow(node.x - endNode.x, 2) + Math.pow(node.y - endNode.y, 2)) / 10
  }

  const gScore: { [key: string]: number } = {}
  const fScore: { [key: string]: number } = {}
  const previous: { [key: string]: string | null } = {}
  const openSet = new Set<string>([start])
  const closedSet = new Set<string>()

  nodes.forEach((node) => {
    gScore[node.id] = node.id === start ? 0 : Number.POSITIVE_INFINITY
    fScore[node.id] = node.id === start ? heuristic(start) : Number.POSITIVE_INFINITY
    previous[node.id] = null
  })

  while (openSet.size > 0) {
    // Find node in openSet with lowest fScore
    let current = Array.from(openSet).reduce((min, node) => (fScore[node] < fScore[min] ? node : min))

    if (current === end) {
      // Reconstruct path
      const path: string[] = []
      while (current !== null) {
        path.unshift(current)
        current = previous[current]
      }

      return {
        distance: Math.round(gScore[end] * 10) / 10,
        time: Math.round(gScore[end] * 2), // Approximate time
        path: path.map((id) => nodes.find((n) => n.id === id)?.name || id),
      }
    }

    openSet.delete(current)
    closedSet.add(current)

    // Check neighbors
    edges.forEach((edge) => {
      if (edge.from === current && !closedSet.has(edge.to)) {
        const tentativeGScore = gScore[current] + edge.weight

        if (!openSet.has(edge.to)) {
          openSet.add(edge.to)
        } else if (tentativeGScore >= gScore[edge.to]) {
          return
        }

        previous[edge.to] = current
        gScore[edge.to] = tentativeGScore
        fScore[edge.to] = gScore[edge.to] + heuristic(edge.to)
      }
    })
  }

  // Fallback to Dijkstra if A* fails
  return dijkstra(start, end)
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const from = searchParams.get("from")
    const to = searchParams.get("to")
    const algorithm = searchParams.get("algorithm") || "dijkstra"

    if (!from || !to) {
      return NextResponse.json({ error: "Missing from or to parameters" }, { status: 400 })
    }

    // Convert location names to node IDs
    const fromNode = nodes.find((n) => n.name === from)
    const toNode = nodes.find((n) => n.name === to)

    if (!fromNode || !toNode) {
      return NextResponse.json({ error: "Invalid location names" }, { status: 400 })
    }

    let result
    if (algorithm === "astar") {
      result = aStar(fromNode.id, toNode.id)
    } else {
      result = dijkstra(fromNode.id, toNode.id)
    }

    return NextResponse.json({
      route: {
        from,
        to,
        distance: result.distance,
        time: result.time,
        cost: Math.round(result.distance * 0.5 * 100) / 100, // ₹0.5 per km
        path: result.path,
        algorithm: algorithm === "astar" ? "A* Search" : "Dijkstra's Algorithm",
      },
      graph_info: {
        nodes: nodes.length,
        edges: edges.length,
        algorithm_used: algorithm,
      },
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to find route" }, { status: 500 })
  }
}
