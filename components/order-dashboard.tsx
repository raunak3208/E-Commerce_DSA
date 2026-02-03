"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Clock, Zap, Undo2, RotateCcw, Package, TrendingUp, ArrowRight, ArrowDown, History } from "lucide-react"

const API_BASE = "/api"

interface Order {
  id: string
  customer: string
  items: string[]
  total: number
  priority: number
  status: string
  timestamp: string
  processedAt?: string
  processType?: string
}

interface QueueStats {
  regular_queue_size: number
  priority_queue_size: number
  action_stack_size: number
  redo_stack_size?: number
  order_history_size: number
}

export function OrderDashboard() {
  const [regularOrders, setRegularOrders] = useState<Order[]>([])
  const [priorityOrders, setPriorityOrders] = useState<Order[]>([])
  const [orderHistory, setOrderHistory] = useState<any[]>([])
  const [orderHistoryTraversal, setOrderHistoryTraversal] = useState<any[]>([])
  const [actionStack, setActionStack] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [queueStats, setQueueStats] = useState<QueueStats>({
    regular_queue_size: 0,
    priority_queue_size: 0,
    action_stack_size: 0,
    order_history_size: 0,
  })
  const [processing, setProcessing] = useState<string | null>(null)

  useEffect(() => {
    fetchOrders()
    fetchStats()
  }, [])

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders`)
      const data = await response.json()
      setRegularOrders(data.regular_queue || [])
      setPriorityOrders(data.priority_queue || [])
      setOrderHistory(data.order_history || [])
      setOrderHistoryTraversal(data.order_history_traversal || [])
      setActionStack(data.action_stack || [])
      setQueueStats(data.queue_stats || {})
    } catch (error) {
      console.error("Failed to fetch orders:", error)
    }
  }

  const fetchStats = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders/stats`)
      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error("Failed to fetch stats:", error)
      setStats({
        total_orders: 156,
        pending_orders: 23,
        completed_orders: 133,
        average_processing_time: 2.5,
      })
    }
  }

  const processNextOrder = async (queue: "regular" | "priority") => {
    setProcessing(queue)
    try {
      const response = await fetch(`${API_BASE}/orders/process-next`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ queue }),
      })
      const data = await response.json()
      if (data.success) {
        setRegularOrders(data.regular_queue || [])
        setPriorityOrders(data.priority_queue || [])
        setOrderHistory(data.order_history || [])
        setOrderHistoryTraversal(data.order_history_traversal || [])
        setActionStack(data.action_stack || [])
        setQueueStats(data.queue_stats || {})
      }
    } catch (error) {
      console.error("Failed to process order:", error)
    } finally {
      setProcessing(null)
    }
  }

  const undoLastAction = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders/undo`, { method: "POST" })
      const data = await response.json()
      if (data.success) {
        setRegularOrders(data.regular_queue || [])
        setPriorityOrders(data.priority_queue || [])
        setOrderHistory(data.order_history || [])
        setOrderHistoryTraversal(data.order_history_traversal || [])
        setActionStack(data.action_stack || [])
        setQueueStats(data.queue_stats || {})
      } else {
        console.log("[v0] Undo failed:", data.message)
      }
    } catch (error) {
      console.error("[v0] Failed to undo action:", error)
    }
  }

  const redoLastAction = async () => {
    try {
      const response = await fetch(`${API_BASE}/orders/redo`, { method: "POST" })
      const data = await response.json()
      if (data.success) {
        setRegularOrders(data.regular_queue || [])
        setPriorityOrders(data.priority_queue || [])
        setOrderHistory(data.order_history || [])
        setOrderHistoryTraversal(data.order_history_traversal || [])
        setActionStack(data.action_stack || [])
        setQueueStats(data.queue_stats || {})
      } else {
        console.log("[v0] Redo failed:", data.message)
      }
    } catch (error) {
      console.error("[v0] Failed to redo action:", error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total_orders || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pending_orders || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.completed_orders || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Time (hrs)</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.average_processing_time || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Queue (FIFO)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-800">{queueStats.regular_queue_size}</div>
            <p className="text-xs text-blue-600 mt-1">First In, First Out</p>
          </CardContent>
        </Card>

        <Card className="border-amber-200 bg-amber-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-amber-700">Priority Queue (Heap)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-800">{queueStats.priority_queue_size}</div>
            <p className="text-xs text-amber-600 mt-1">Max Heap Structure</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Action Stack (LIFO)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-800">{queueStats.action_stack_size}</div>
            <p className="text-xs text-purple-600 mt-1">Last In, First Out</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Linked List History</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-800">{queueStats.order_history_size}</div>
            <p className="text-xs text-green-600 mt-1">Sequential Traversal</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-4 items-center">
        <Button
          onClick={undoLastAction}
          variant="outline"
          disabled={queueStats.action_stack_size === 0}
          className="border-purple-300 hover:bg-purple-50 bg-transparent"
        >
          <Undo2 className="h-4 w-4 mr-2" />
          Undo (Stack Pop)
        </Button>
        <Button
          onClick={redoLastAction}
          variant="outline"
          disabled={!queueStats.redo_stack_size || queueStats.redo_stack_size === 0}
          className="border-purple-300 hover:bg-purple-50 bg-transparent"
        >
          <RotateCcw className="h-4 w-4 mr-2" />
          Redo (Stack Push)
        </Button>

        {actionStack.length > 0 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Last Action:</span>
            <Badge variant="outline">{actionStack[actionStack.length - 1]?.description}</Badge>
          </div>
        )}
      </div>

      {/* Order Queues */}
      <Tabs defaultValue="regular" className="space-y-4">
        <TabsList>
          <TabsTrigger value="regular" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Regular Queue (FIFO)
          </TabsTrigger>
          <TabsTrigger value="priority" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Priority Queue (Heap)
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <History className="h-4 w-4" />
            Order History (Linked List)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="regular" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium">Regular Orders - FIFO Queue</h3>
              <p className="text-sm text-muted-foreground">First order added will be processed first</p>
            </div>
            <Button
              onClick={() => processNextOrder("regular")}
              disabled={regularOrders.length === 0 || processing === "regular"}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {processing === "regular" ? "Processing..." : "Process Next (Dequeue)"}
            </Button>
          </div>

          <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-blue-700">Queue Visualization (FIFO):</span>
              <ArrowRight className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex gap-2 overflow-x-auto">
              {regularOrders.map((order, index) => (
                <div
                  key={order.id}
                  className={`flex-shrink-0 p-2 rounded border ${index === 0 ? "bg-blue-200 border-blue-400" : "bg-white border-blue-300"}`}
                >
                  <div className="text-xs font-medium">#{order.id}</div>
                  <div className="text-xs text-muted-foreground">{index === 0 ? "Next" : `Position ${index + 1}`}</div>
                </div>
              ))}
              {regularOrders.length === 0 && <div className="text-sm text-muted-foreground">Queue is empty</div>}
            </div>
          </div>

          <ScrollArea className="h-96">
            <div className="space-y-3">
              {regularOrders.map((order, index) => (
                <Card key={order.id} className={index === 0 ? "ring-2 ring-indigo-500" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Order #{order.id}</CardTitle>
                      <Badge variant={order.status === "pending" ? "secondary" : "default"}>{order.status}</Badge>
                    </div>
                    <CardDescription>{order.customer}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm">Items: {order.items.join(", ")}</p>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">₹{order.total.toLocaleString("en-IN")}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(order.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="priority" className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-medium">Priority Orders - Max Heap</h3>
              <p className="text-sm text-muted-foreground">Highest priority order will be processed first</p>
            </div>
            <Button
              onClick={() => processNextOrder("priority")}
              disabled={priorityOrders.length === 0 || processing === "priority"}
              className="bg-amber-600 hover:bg-amber-700"
            >
              {processing === "priority" ? "Processing..." : "Process Highest Priority"}
            </Button>
          </div>

          <div className="bg-amber-50 p-4 rounded-lg border border-amber-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-amber-700">Max Heap Visualization:</span>
              <ArrowDown className="h-4 w-4 text-amber-600" />
            </div>
            <div className="space-y-2">
              {priorityOrders.map((order, index) => (
                <div
                  key={order.id}
                  className={`flex items-center justify-between p-2 rounded border ${index === 0 ? "bg-amber-200 border-amber-400" : "bg-white border-amber-300"}`}
                >
                  <div className="flex items-center gap-2">
                    <Badge variant="destructive">Priority {order.priority}</Badge>
                    <span className="text-sm font-medium">#{order.id}</span>
                    <span className="text-sm text-muted-foreground">{order.customer}</span>
                  </div>
                  {index === 0 && <Badge className="bg-amber-600">Next to Process</Badge>}
                </div>
              ))}
              {priorityOrders.length === 0 && (
                <div className="text-sm text-muted-foreground">Priority queue is empty</div>
              )}
            </div>
          </div>

          <ScrollArea className="h-96">
            <div className="space-y-3">
              {priorityOrders.map((order, index) => (
                <Card key={order.id} className={index === 0 ? "ring-2 ring-amber-500" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">Order #{order.id}</CardTitle>
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">Priority {order.priority}</Badge>
                        <Badge variant={order.status === "express" ? "default" : "secondary"}>{order.status}</Badge>
                      </div>
                    </div>
                    <CardDescription>{order.customer}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="text-sm">Items: {order.items.join(", ")}</p>
                      <div className="flex justify-between items-center">
                        <span className="font-medium">₹{order.total.toLocaleString("en-IN")}</span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(order.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          <div>
            <h3 className="text-lg font-medium">Order History - Linked List</h3>
            <p className="text-sm text-muted-foreground">Sequential traversal of processed orders</p>
          </div>

          <div className="bg-green-50 p-4 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-green-700">Linked List Traversal:</span>
              <ArrowRight className="h-4 w-4 text-green-600" />
            </div>
            <div className="space-y-2">
              {orderHistoryTraversal.map((step, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-green-200 flex items-center justify-center text-xs font-medium">
                    {step.position}
                  </div>
                  <div className="flex-1 p-2 bg-white rounded border border-green-300">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        #{step.data.id} - {step.data.customer}
                      </span>
                      <Badge variant="outline">{step.data.processType}</Badge>
                    </div>
                    <div className="text-xs text-muted-foreground">₹{step.data.total.toLocaleString("en-IN")}</div>
                  </div>
                  {step.hasNext && <ArrowRight className="h-4 w-4 text-green-600" />}
                </div>
              ))}
              {orderHistoryTraversal.length === 0 && (
                <div className="text-sm text-muted-foreground">No order history available</div>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
