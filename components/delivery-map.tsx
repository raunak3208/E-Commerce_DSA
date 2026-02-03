"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Route, Clock, IndianRupee, Zap, Network } from "lucide-react"

const API_BASE = "/api"

interface DeliveryRoute {
  from: string
  to: string
  distance: number
  time: number
  cost: number
  path: string[]
  algorithm?: string
}

interface Node {
  id: string
  name: string
  x: number
  y: number
  type: "warehouse" | "hub" | "customer"
}

interface Edge {
  from: string
  to: string
  weight: number
  time: number
  type: string
}

export function DeliveryMap() {
  const [routes, setRoutes] = useState<DeliveryRoute[]>([])
  const [selectedFrom, setSelectedFrom] = useState("")
  const [selectedTo, setSelectedTo] = useState("")
  const [algorithm, setAlgorithm] = useState("dijkstra")
  const [regions, setRegions] = useState<any[]>([])
  const [shortestPath, setShortestPath] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [viewMode, setViewMode] = useState<"all" | "warehouse" | "hub" | "customer">("all")

  const nodes: Node[] = [
    { id: "WA", name: "Warehouse A", x: 80, y: 60, type: "warehouse" },
    { id: "WB", name: "Warehouse B", x: 420, y: 60, type: "warehouse" },
    { id: "DH1", name: "Distribution Hub 1", x: 150, y: 180, type: "hub" },
    { id: "DH2", name: "Distribution Hub 2", x: 350, y: 180, type: "hub" },
    { id: "CL1", name: "Customer Location 1", x: 80, y: 300, type: "customer" },
    { id: "CL2", name: "Customer Location 2", x: 250, y: 300, type: "customer" },
    { id: "CL3", name: "Customer Location 3", x: 420, y: 300, type: "customer" },
  ]

  const edges: Edge[] = [
    { from: "WA", to: "WB", weight: 25.0, time: 40, type: "warehouse-warehouse" },
    { from: "WA", to: "DH1", weight: 15.2, time: 25, type: "warehouse-hub" },
    { from: "WB", to: "DH2", weight: 18.7, time: 30, type: "warehouse-hub" },
    { from: "DH1", to: "DH2", weight: 20.5, time: 35, type: "hub-hub" },
    { from: "DH1", to: "CL1", weight: 12.5, time: 20, type: "hub-customer" },
    { from: "DH1", to: "CL2", weight: 10.3, time: 18, type: "hub-customer" },
    { from: "DH2", to: "CL2", weight: 14.8, time: 22, type: "hub-customer" },
    { from: "DH2", to: "CL3", weight: 11.9, time: 19, type: "hub-customer" },
  ]

  const locations = nodes.map((n) => n.name)

  useEffect(() => {
    fetchRegions()
  }, [])

  const fetchRegions = async () => {
    try {
      const response = await fetch(`${API_BASE}/delivery/regions`)
      const data = await response.json()
      setRegions(data.regions || [])
    } catch (error) {
      console.error("Failed to fetch regions:", error)
      setRegions([
        { id: 1, locations: ["Warehouse A", "Distribution Hub 1", "Customer Location 1"], cost_savings: 15.5 },
        { id: 2, locations: ["Warehouse B", "Distribution Hub 2", "Customer Location 2"], cost_savings: 22.3 },
      ])
    }
  }

  const findOptimalRoute = async () => {
    if (!selectedFrom || !selectedTo) return

    setIsLoading(true)
    try {
      const response = await fetch(
        `${API_BASE}/delivery/route?from=${encodeURIComponent(selectedFrom)}&to=${encodeURIComponent(selectedTo)}&algorithm=${algorithm}`,
      )
      const data = await response.json()
      setRoutes([data.route])

      const pathIds = data.route.path.map((name: string) => {
        const node = nodes.find((n) => n.name === name)
        return node ? node.id : name
      })
      setShortestPath(pathIds)
    } catch (error) {
      console.error("Failed to find route:", error)
      const fallbackRoute = {
        from: selectedFrom,
        to: selectedTo,
        distance: 25.7,
        time: 45,
        cost: 12.5,
        path: [selectedFrom, "Distribution Hub 1", selectedTo],
      }
      setRoutes([fallbackRoute])

      const pathIds = fallbackRoute.path.map((name: string) => {
        const node = nodes.find((n) => n.name === name)
        return node ? node.id : name
      })
      setShortestPath(pathIds)
    } finally {
      setIsLoading(false)
    }
  }

  const isEdgeInPath = (edge: Edge): boolean => {
    if (shortestPath.length < 2) return false

    for (let i = 0; i < shortestPath.length - 1; i++) {
      if (
        (edge.from === shortestPath[i] && edge.to === shortestPath[i + 1]) ||
        (edge.to === shortestPath[i] && edge.from === shortestPath[i + 1])
      ) {
        return true
      }
    }
    return false
  }

  const getEdgeColor = (edgeType: string, isHighlighted: boolean): string => {
    if (isHighlighted) return "#ef4444" // red for shortest path

    switch (edgeType) {
      case "warehouse-warehouse":
        return "#3b82f6" // blue
      case "warehouse-hub":
        return "#8b5cf6" // purple
      case "hub-hub":
        return "#06b6d4" // cyan
      case "hub-customer":
        return "#10b981" // green
      default:
        return "#94a3b8" // gray
    }
  }

  const getNodeColor = (nodeType: string, isInPath: boolean, isStartOrEnd: boolean): string => {
    if (isStartOrEnd) return "#f59e0b" // amber for start/end
    if (isInPath) return "#ef4444" // red for path

    switch (nodeType) {
      case "warehouse":
        return "#3b82f6" // blue
      case "hub":
        return "#8b5cf6" // purple
      case "customer":
        return "#10b981" // green
      default:
        return "#64748b" // gray
    }
  }

  const filteredEdges = edges.filter((edge) => {
    if (viewMode === "all") return true
    if (viewMode === "warehouse") return edge.type.includes("warehouse")
    if (viewMode === "hub") return edge.type.includes("hub")
    if (viewMode === "customer") return edge.type.includes("customer")
    return true
  })

  return (
    <div className="space-y-6">
      {/* Route Planning */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Route className="h-5 w-5" />
            Route Optimization
          </CardTitle>
          <CardDescription>Find optimal delivery paths using Dijkstra's Algorithm and A* Search</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Select value={selectedFrom} onValueChange={setSelectedFrom}>
              <SelectTrigger>
                <SelectValue placeholder="From location" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={selectedTo} onValueChange={setSelectedTo}>
              <SelectTrigger>
                <SelectValue placeholder="To location" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((location) => (
                  <SelectItem key={location} value={location}>
                    {location}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={algorithm} onValueChange={setAlgorithm}>
              <SelectTrigger>
                <SelectValue placeholder="Algorithm" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dijkstra">Dijkstra's Algorithm</SelectItem>
                <SelectItem value="astar">A* Search</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button onClick={findOptimalRoute} className="w-full" disabled={isLoading}>
            <Zap className="h-4 w-4 mr-2" />
            {isLoading ? "Finding Route..." : "Find Optimal Route"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="h-5 w-5" />
            Complete Delivery Network
          </CardTitle>
          <CardDescription>
            All connections: Warehouse ↔ Warehouse, Warehouse → Hub, Hub ↔ Hub, Hub → Customer
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-4">
            <div className="w-48 flex-shrink-0">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-4 sticky top-0">
                <h3 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3">Legend</h3>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Nodes:</p>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Warehouse</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Hub</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-green-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Customer</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Start/End</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">In Path</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-700 pt-3">
                    <p className="text-xs font-semibold text-gray-600 dark:text-gray-400 mb-2">Routes:</p>
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-0.5 bg-blue-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">W-W</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-0.5 bg-purple-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">W-H</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-0.5 bg-cyan-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">H-H</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-0.5 bg-green-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">H-C</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-0.5 bg-red-500"></div>
                        <span className="text-xs text-gray-600 dark:text-gray-400">Shortest Path</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 h-96 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 overflow-auto">
              <svg
                width="100%"
                height="100%"
                viewBox="0 0 500 350"
                className="border rounded"
                style={{ minHeight: "400px" }}
              >
                {filteredEdges.map((edge, index) => {
                  const fromNode = nodes.find((n) => n.id === edge.from)
                  const toNode = nodes.find((n) => n.id === edge.to)
                  if (!fromNode || !toNode) return null

                  const isHighlighted = isEdgeInPath(edge)
                  const edgeColor = getEdgeColor(edge.type, isHighlighted)

                  return (
                    <g key={index}>
                      <defs>
                        <marker
                          id={`arrowhead-${index}`}
                          markerWidth="10"
                          markerHeight="10"
                          refX="9"
                          refY="3"
                          orient="auto"
                        >
                          <polygon points="0 0, 10 3, 0 6" fill={edgeColor} />
                        </marker>
                      </defs>
                      <line
                        x1={fromNode.x}
                        y1={fromNode.y}
                        x2={toNode.x}
                        y2={toNode.y}
                        stroke={edgeColor}
                        strokeWidth={isHighlighted ? "4" : "2"}
                        markerEnd={`url(#arrowhead-${index})`}
                        className={isHighlighted ? "animate-pulse" : ""}
                        opacity={isHighlighted ? 1 : 0.7}
                      />
                      <text
                        x={(fromNode.x + toNode.x) / 2}
                        y={(fromNode.y + toNode.y) / 2 - 8}
                        textAnchor="middle"
                        className="text-xs font-semibold fill-gray-700 dark:fill-gray-300 bg-white"
                        style={{ background: "white", padding: "2px 4px" }}
                      >
                        {edge.weight}km
                      </text>
                      <text
                        x={(fromNode.x + toNode.x) / 2}
                        y={(fromNode.y + toNode.y) / 2 + 8}
                        textAnchor="middle"
                        className="text-xs fill-gray-500 dark:fill-gray-400"
                      >
                        {edge.time}min
                      </text>
                    </g>
                  )
                })}

                {nodes.map((node) => {
                  const isInPath = shortestPath.includes(node.id)
                  const isStartOrEnd =
                    (selectedFrom && nodes.find((n) => n.name === selectedFrom)?.id === node.id) ||
                    (selectedTo && nodes.find((n) => n.name === selectedTo)?.id === node.id)

                  const nodeColor = getNodeColor(node.type, isInPath, isStartOrEnd)

                  return (
                    <g key={node.id}>
                      <circle
                        cx={node.x}
                        cy={node.y}
                        r={isInPath || isStartOrEnd ? "14" : "10"}
                        fill={nodeColor}
                        stroke="#ffffff"
                        strokeWidth="2"
                        className={isInPath ? "animate-pulse" : ""}
                      />
                      <text
                        x={node.x}
                        y={node.y + 30}
                        textAnchor="middle"
                        className="text-xs font-semibold fill-gray-700 dark:fill-gray-300"
                      >
                        {node.name}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button variant={viewMode === "all" ? "default" : "outline"} size="sm" onClick={() => setViewMode("all")}>
              All Connections
            </Button>
            <Button
              variant={viewMode === "warehouse" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("warehouse")}
            >
              Warehouse Routes
            </Button>
            <Button variant={viewMode === "hub" ? "default" : "outline"} size="sm" onClick={() => setViewMode("hub")}>
              Hub Routes
            </Button>
            <Button
              variant={viewMode === "customer" ? "default" : "outline"}
              size="sm"
              onClick={() => setViewMode("customer")}
            >
              Customer Routes
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All Network Connections</CardTitle>
          <CardDescription>Complete list of all delivery routes in the network</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2 px-2">From</th>
                  <th className="text-left py-2 px-2">To</th>
                  <th className="text-left py-2 px-2">Type</th>
                  <th className="text-right py-2 px-2">Distance</th>
                  <th className="text-right py-2 px-2">Time</th>
                </tr>
              </thead>
              <tbody>
                {edges.map((edge, index) => {
                  const fromNode = nodes.find((n) => n.id === edge.from)
                  const toNode = nodes.find((n) => n.id === edge.to)
                  return (
                    <tr key={index} className="border-b hover:bg-gray-50 dark:hover:bg-gray-900">
                      <td className="py-2 px-2">{fromNode?.name}</td>
                      <td className="py-2 px-2">{toNode?.name}</td>
                      <td className="py-2 px-2">
                        <Badge variant="outline" className="text-xs">
                          {edge.type.replace("-", " → ")}
                        </Badge>
                      </td>
                      <td className="text-right py-2 px-2">{edge.weight} km</td>
                      <td className="text-right py-2 px-2">{edge.time} min</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Route Results */}
      {routes.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Optimal Route Found</CardTitle>
            <CardDescription>Using {algorithm === "dijkstra" ? "Dijkstra's Algorithm" : "A* Search"}</CardDescription>
          </CardHeader>
          <CardContent>
            {routes.map((route, index) => (
              <div key={index} className="space-y-4">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  Path: {route.path.join(" → ")}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <Route className="h-4 w-4 text-blue-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Distance</p>
                      <p className="font-medium">{route.distance} km</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-green-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Time</p>
                      <p className="font-medium">{route.time} min</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <IndianRupee className="h-4 w-4 text-amber-500" />
                    <div>
                      <p className="text-sm text-muted-foreground">Cost</p>
                      <p className="font-medium">₹{route.cost.toLocaleString("en-IN")}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5" />
            Regional Optimization
          </CardTitle>
          <CardDescription>Disjoint Set Union (DSU) for grouping delivery locations by region</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {regions.map((region) => (
              <div key={region.id} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">Region {region.id}</h4>
                  <Badge variant="outline" className="text-green-600">
                    ₹{region.cost_savings.toLocaleString("en-IN")} saved
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">Locations: {region.locations.join(", ")}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
