import { type NextRequest, NextResponse } from "next/server"
import { regularQueue, priorityQueue, actionStack, redoStack, orderHistory } from "../route"

export async function POST(request: NextRequest) {
  try {
    if (redoStack.isEmpty()) {
      return NextResponse.json({
        success: false,
        message: "No actions to redo",
        queue_stats: {
          regular_queue_size: regularQueue.size(),
          priority_queue_size: priorityQueue.size(),
          action_stack_size: actionStack.size(),
          redo_stack_size: redoStack.size(),
          order_history_size: orderHistory.size(),
        },
      })
    }

    const actionToRedo = redoStack.pop()

    // Redo the action by processing the order again
    if (actionToRedo.action === "process_regular") {
      // Remove from regular queue and mark as completed
      const allOrders = regularQueue.getAll()
      const orderIndex = allOrders.findIndex((o) => o.id === actionToRedo.order.id)
      if (orderIndex !== -1) {
        // Dequeue until we reach the order
        for (let i = 0; i <= orderIndex; i++) {
          regularQueue.dequeue()
        }
      }
      actionToRedo.order.status = "completed"
      orderHistory.append({
        ...actionToRedo.order,
        processType: "Regular Queue (FIFO)",
      })
    } else if (actionToRedo.action === "process_priority") {
      // Remove from priority queue and mark as completed
      const allOrders = priorityQueue.getAll()
      const orderIndex = allOrders.findIndex((o) => o.id === actionToRedo.order.id)
      if (orderIndex !== -1) {
        // Dequeue until we reach the order
        for (let i = 0; i <= orderIndex; i++) {
          priorityQueue.dequeue()
        }
      }
      actionToRedo.order.status = "completed"
      orderHistory.prepend({
        ...actionToRedo.order,
        processType: "Priority Queue (Max Heap)",
      })
    }

    actionStack.push(actionToRedo)

    return NextResponse.json({
      success: true,
      redone_action: actionToRedo,
      regular_queue: regularQueue.getAll(),
      priority_queue: priorityQueue.getAll(),
      action_stack: actionStack.getAll(),
      redo_stack: redoStack.getAll(),
      order_history: orderHistory.toArray(),
      order_history_traversal: orderHistory.getTraversalSteps(),
      queue_stats: {
        regular_queue_size: regularQueue.size(),
        priority_queue_size: priorityQueue.size(),
        action_stack_size: actionStack.size(),
        redo_stack_size: redoStack.size(),
        order_history_size: orderHistory.size(),
      },
      message: `Redid ${actionToRedo.description} - Order #${actionToRedo.order.id} processed again`,
    })
  } catch (error) {
    console.error("[v0] Redo error:", error)
    return NextResponse.json({ error: "Failed to redo action" }, { status: 500 })
  }
}
