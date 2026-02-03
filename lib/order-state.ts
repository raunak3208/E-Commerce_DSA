// Shared state management for Order Processing Engine
// This maintains the queues and stacks across API requests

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

interface Action {
  action: string
  order: Order
  timestamp: string
  description: string
}

// Shared state - persists across requests
export const orderState = {
  regularQueue: [
    {
      id: "1001",
      customer: "John Doe",
      items: ["Headphones", "Mouse"],
      total: 9999.6,
      priority: 1,
      status: "pending",
      timestamp: "2024-01-15T10:30:00Z",
    },
    {
      id: "1002",
      customer: "Jane Smith",
      items: ["Smart Watch"],
      total: 15999.2,
      priority: 1,
      status: "pending",
      timestamp: "2024-01-15T11:15:00Z",
    },
    {
      id: "1003",
      customer: "Alice Johnson",
      items: ["Keyboard", "Monitor"],
      total: 24999.0,
      priority: 1,
      status: "pending",
      timestamp: "2024-01-15T12:00:00Z",
    },
  ] as Order[],

  priorityQueue: [
    {
      id: "2001",
      customer: "Bob Wilson",
      items: ["Laptop", "Charger"],
      total: 71999.2,
      priority: 3,
      status: "express",
      timestamp: "2024-01-15T09:45:00Z",
    },
    {
      id: "2002",
      customer: "Carol Davis",
      items: ["Gaming Console"],
      total: 49999.0,
      priority: 2,
      status: "urgent",
      timestamp: "2024-01-15T10:00:00Z",
    },
  ] as Order[],

  actionStack: [] as Action[],
  redoStack: [] as Action[],
  orderHistory: [] as Order[],

  // Helper methods
  processRegularOrder(): Order | null {
    if (this.regularQueue.length === 0) return null

    const order = this.regularQueue.shift()!
    order.status = "completed"
    order.processedAt = new Date().toISOString()
    order.processType = "regular"

    // Add to action stack for undo
    this.actionStack.push({
      action: "process_regular",
      order: { ...order },
      timestamp: new Date().toISOString(),
      description: `Processed regular order #${order.id}`,
    })

    // Clear redo stack when new action is performed
    this.redoStack = []

    // Add to history
    this.orderHistory.push(order)

    return order
  },

  processPriorityOrder(): Order | null {
    if (this.priorityQueue.length === 0) return null

    // Get highest priority order (max heap - highest priority first)
    let maxIndex = 0
    for (let i = 1; i < this.priorityQueue.length; i++) {
      if (this.priorityQueue[i].priority > this.priorityQueue[maxIndex].priority) {
        maxIndex = i
      }
    }

    const order = this.priorityQueue.splice(maxIndex, 1)[0]
    order.status = "completed"
    order.processedAt = new Date().toISOString()
    order.processType = "priority"

    // Add to action stack for undo
    this.actionStack.push({
      action: "process_priority",
      order: { ...order },
      timestamp: new Date().toISOString(),
      description: `Processed priority order #${order.id} (Priority: ${order.priority})`,
    })

    // Clear redo stack when new action is performed
    this.redoStack = []

    // Add to history
    this.orderHistory.push(order)

    return order
  },

  undo(): Action | null {
    if (this.actionStack.length === 0) return null

    const lastAction = this.actionStack.pop()!
    const order = lastAction.order

    // Restore order to appropriate queue
    if (lastAction.action === "process_regular") {
      order.status = "pending"
      this.regularQueue.unshift(order)
    } else if (lastAction.action === "process_priority") {
      order.status = order.priority === 3 ? "express" : "urgent"
      this.priorityQueue.push(order)
      // Re-sort priority queue by priority
      this.priorityQueue.sort((a, b) => b.priority - a.priority)
    }

    // Remove from history
    this.orderHistory = this.orderHistory.filter((o) => o.id !== order.id)

    // Add to redo stack
    this.redoStack.push(lastAction)

    return lastAction
  },

  redo(): Action | null {
    if (this.redoStack.length === 0) return null

    const actionToRedo = this.redoStack.pop()!
    const order = actionToRedo.order

    // Re-process the order
    if (actionToRedo.action === "process_regular") {
      const index = this.regularQueue.findIndex((o) => o.id === order.id)
      if (index !== -1) {
        this.regularQueue.splice(index, 1)
      }
      order.status = "completed"
      this.orderHistory.push(order)
    } else if (actionToRedo.action === "process_priority") {
      const index = this.priorityQueue.findIndex((o) => o.id === order.id)
      if (index !== -1) {
        this.priorityQueue.splice(index, 1)
      }
      order.status = "completed"
      this.orderHistory.push(order)
    }

    // Add back to action stack
    this.actionStack.push(actionToRedo)

    return actionToRedo
  },

  getStats() {
    return {
      regular_queue_size: this.regularQueue.length,
      priority_queue_size: this.priorityQueue.length,
      action_stack_size: this.actionStack.length,
      redo_stack_size: this.redoStack.length,
      order_history_size: this.orderHistory.length,
    }
  },

  getOrderHistoryTraversal() {
    return this.orderHistory.map((order, index) => ({
      position: index + 1,
      data: order,
      hasNext: index < this.orderHistory.length - 1,
    }))
  },
}
