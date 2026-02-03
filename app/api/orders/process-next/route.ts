import { type NextRequest, NextResponse } from "next/server"
import { regularQueue, priorityQueue, actionStack, redoStack, orderHistory } from "../route"

export async function POST(request: NextRequest) {
  try {
    const { queue } = await request.json()
    let processedOrder = null

    if (queue === "regular" && !regularQueue.isEmpty()) {
      processedOrder = regularQueue.dequeue()
      processedOrder.status = "completed"
      processedOrder.processedAt = new Date().toISOString()

      // Add to order history linked list
      orderHistory.append({
        ...processedOrder,
        processType: "Regular Queue (FIFO)",
      })

      // Add to action stack for undo functionality
      actionStack.push({
        action: "process_regular",
        order: processedOrder,
        timestamp: new Date().toISOString(),
        description: `Processed regular order ${processedOrder.id} using FIFO Queue`,
      })
    } else if (queue === "priority" && !priorityQueue.isEmpty()) {
      processedOrder = priorityQueue.dequeue()
      processedOrder.status = "completed"
      processedOrder.processedAt = new Date().toISOString()

      // Add to order history linked list
      orderHistory.prepend({
        ...processedOrder,
        processType: "Priority Queue (Max Heap)",
      })

      // Add to action stack for undo functionality
      actionStack.push({
        action: "process_priority",
        order: processedOrder,
        timestamp: new Date().toISOString(),
        description: `Processed priority order ${processedOrder.id} using Max Heap`,
      })
    }

    // Clear redo stack when new action is performed
    while (!redoStack.isEmpty()) {
      redoStack.pop()
    }

    return NextResponse.json({
      success: true,
      processed_order: processedOrder,
      regular_queue: regularQueue.getAll(),
      priority_queue: priorityQueue.getAll(),
      action_stack: actionStack.getAll(),
      order_history: orderHistory.toArray(),
      order_history_traversal: orderHistory.getTraversalSteps(),
      queue_stats: {
        regular_queue_size: regularQueue.size(),
        priority_queue_size: priorityQueue.size(),
        action_stack_size: actionStack.size(),
        order_history_size: orderHistory.size(),
      },
      message: processedOrder
        ? `Order ${processedOrder.id} processed successfully using ${queue === "regular" ? "FIFO Queue" : "Priority Queue (Max Heap)"}`
        : "No orders to process",
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to process order" }, { status: 500 })
  }
}
