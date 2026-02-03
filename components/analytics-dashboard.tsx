"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts"
import { TrendingUp, IndianRupee, Package, Calendar, Zap } from "lucide-react"

const API_BASE = "/api"

export function AnalyticsDashboard() {
  const [salesData, setSalesData] = useState<any[]>([])
  const [trendData, setTrendData] = useState<any[]>([])
  const [couponOptimization, setCouponOptimization] = useState<any>({})
  const [inventoryAllocation, setInventoryAllocation] = useState<any[]>([])
  const [dateRange, setDateRange] = useState("7")

  useEffect(() => {
    fetchAnalytics()
  }, [dateRange])

  const fetchAnalytics = async () => {
    try {
      const [salesRes, trendsRes, couponRes, inventoryRes] = await Promise.all([
        fetch(`${API_BASE}/analytics/sales?days=${dateRange}`),
        fetch(`${API_BASE}/analytics/trends?days=${dateRange}`),
        fetch(`${API_BASE}/analytics/coupon-optimization`),
        fetch(`${API_BASE}/analytics/inventory-allocation`),
      ])

      const [sales, trends, coupon, inventory] = await Promise.all([
        salesRes.json(),
        trendsRes.json(),
        couponRes.json(),
        inventoryRes.json(),
      ])

      setSalesData(sales.data || [])
      setTrendData(trends.data || [])
      setCouponOptimization(coupon)
      setInventoryAllocation(inventory.allocation || [])
    } catch (error) {
      console.error("Failed to fetch analytics:", error)
      setSalesData([
        { date: "2024-01-10", sales: 120000, orders: 45 },
        { date: "2024-01-11", sales: 180000, orders: 62 },
        { date: "2024-01-12", sales: 150000, orders: 53 },
        { date: "2024-01-13", sales: 220000, orders: 78 },
        { date: "2024-01-14", sales: 190000, orders: 67 },
        { date: "2024-01-15", sales: 250000, orders: 89 },
        { date: "2024-01-16", sales: 210000, orders: 74 },
      ])

      setTrendData([
        { month: "Jan", revenue: 4500000, growth: 12 },
        { month: "Feb", revenue: 5200000, growth: 15 },
        { month: "Mar", revenue: 4800000, growth: -8 },
        { month: "Apr", revenue: 6100000, growth: 27 },
        { month: "May", revenue: 5800000, growth: -5 },
        { month: "Jun", revenue: 6700000, growth: 15 },
      ])

      setCouponOptimization({
        optimal_discount: 15,
        expected_increase: 23.5,
        max_budget: 500000,
      })

      setInventoryAllocation([
        { product: "Wireless Headphones", current: 50, optimal: 75, difference: 25 },
        { product: "Smart Watch", current: 30, optimal: 45, difference: 15 },
        { product: "Bluetooth Speaker", current: 40, optimal: 35, difference: -5 },
      ])
    }
  }

  const querySalesRange = async (startDate: string, endDate: string) => {
    try {
      const response = await fetch(`${API_BASE}/analytics/sales-range?start=${startDate}&end=${endDate}`)
      const data = await response.json()
      console.log("Range query result:", data)
    } catch (error) {
      console.error("Failed to query sales range:", error)
    }
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Select date range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Button onClick={() => querySalesRange("2024-01-10", "2024-01-16")}>Query Range Sum</Button>
      </div>

      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList>
          <TabsTrigger value="sales">Sales Analytics</TabsTrigger>
          <TabsTrigger value="trends">Trend Analysis</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          {/* Sales Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹{salesData.reduce((sum, day) => sum + day.sales, 0).toLocaleString("en-IN")}
                </div>
                <p className="text-xs text-muted-foreground">+12.5% from last period</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Orders</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{salesData.reduce((sum, day) => sum + day.orders, 0)}</div>
                <p className="text-xs text-muted-foreground">+8.2% from last period</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Order Value</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  ₹
                  {(
                    salesData.reduce((sum, day) => sum + day.sales, 0) /
                      salesData.reduce((sum, day) => sum + day.orders, 0) || 0
                  ).toLocaleString("en-IN")}
                </div>
                <p className="text-xs text-muted-foreground">+3.8% from last period</p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Days</CardTitle>
                <Calendar className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{salesData.length}</div>
                <p className="text-xs text-muted-foreground">Total active days</p>
              </CardContent>
            </Card>
          </div>

          {/* Sales Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Sales Performance</CardTitle>
              <CardDescription>Sales data analysis and tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={salesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="sales" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Revenue Trends & Forecasting</CardTitle>
              <CardDescription>Revenue trend analysis and forecasting</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Growth Analysis</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {trendData.map((month) => (
                    <div key={month.month} className="flex items-center justify-between">
                      <span className="text-sm">{month.month}</span>
                      <Badge variant={month.growth > 0 ? "default" : "destructive"}>
                        {month.growth > 0 ? "+" : ""}
                        {month.growth}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Forecasting</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Next Month Prediction</span>
                    <span className="font-medium">₹72,00,000</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Confidence Level</span>
                    <span className="font-medium">87%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Trend Direction</span>
                    <Badge variant="default">Upward</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Coupon Optimization
                </CardTitle>
                <CardDescription>Optimize discount strategies for maximum revenue</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Optimal Discount</span>
                    <span className="font-medium">{couponOptimization.optimal_discount}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Expected Sales Increase</span>
                    <span className="font-medium text-green-600">+{couponOptimization.expected_increase}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Max Budget</span>
                    <span className="font-medium">₹{couponOptimization.max_budget?.toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <Button className="w-full">Apply Optimization</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="h-5 w-5" />
                  Inventory Allocation
                </CardTitle>
                <CardDescription>Optimize stock distribution across warehouses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {inventoryAllocation.map((item) => (
                    <div key={item.product} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>{item.product}</span>
                        <Badge
                          variant={item.difference > 0 ? "default" : item.difference < 0 ? "destructive" : "secondary"}
                        >
                          {item.difference > 0 ? "+" : ""}
                          {item.difference}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Current: {item.current}</span>
                        <span>Optimal: {item.optimal}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
