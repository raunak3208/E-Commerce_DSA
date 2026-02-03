import { type NextRequest, NextResponse } from "next/server"
import { regularQueue, priorityQueue, actionStack, redoStack, orderHistory } from "../route"

export async function POST(request: NextRequest) {
  try {
    if (actionStack.isEmpty()) {
      return NextResponse.json({
        success: false,
        message: "No actions to undo",
        queue_stats: {
          regular_queue_size: regularQueue.size(),
          priority_queue_size: priorityQueue.size(),
          action_stack_size: actionStack.size(),
          redo_stack_size: redoStack.size(),
          order_history_size: orderHistory.size(),
        },
      })
    }

    // Pop from action stack
    const lastAction = actionStack.pop()

    // Undo the action by restoring order to appropriate queue
    if (lastAction.action === "process_regular") {
      // Restore to regular queue (FIFO)
      lastAction.order.status = "pending"
      regularQueue.enqueue(lastAction.order)
    } else if (lastAction.action === "process_priority") {
      // Restore to priority queue (Max Heap)
      lastAction.order.status = lastAction.order.priority === 3 ? "express" : "urgent"
      priorityQueue.enqueue(lastAction.order)
    }

    // Add to redo stack
    redoStack.push(lastAction)

    return NextResponse.json({
      success: true,
      undone_action: lastAction,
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
      message: `Undid ${lastAction.description} - Order #${lastAction.order.id} restored to queue`,
    })
  } catch (error) {
    console.error("[v0] Undo error:", error)
    return NextResponse.json({ error: "Failed to undo action" }, { status: 500 })
  }
}
