import { NextResponse } from "next/server"

// Queue implementation for regular orders (FIFO)
class OrderQueue {
  private items: any[] = []

  enqueue(order: any) {
    this.items.push(order)
  }

  dequeue() {
    return this.items.shift()
  }

  peek() {
    return this.items[0]
  }

  size() {
    return this.items.length
  }

  getAll() {
    return [...this.items]
  }

  isEmpty() {
    return this.items.length === 0
  }
}

// Priority Queue implementation using Max Heap
class PriorityQueue {
  private heap: any[] = []

  private getParentIndex(index: number) {
    return Math.floor((index - 1) / 2)
  }

  private getLeftChildIndex(index: number) {
    return 2 * index + 1
  }

  private getRightChildIndex(index: number) {
    return 2 * index + 2
  }

  private swap(index1: number, index2: number) {
    ;[this.heap[index1], this.heap[index2]] = [this.heap[index2], this.heap[index1]]
  }

  private heapifyUp(index: number) {
    const parentIndex = this.getParentIndex(index)
    if (parentIndex >= 0 && this.heap[parentIndex].priority < this.heap[index].priority) {
      this.swap(parentIndex, index)
      this.heapifyUp(parentIndex)
    }
  }

  private heapifyDown(index: number) {
    const leftChildIndex = this.getLeftChildIndex(index)
    const rightChildIndex = this.getRightChildIndex(index)
    let largest = index

    if (leftChildIndex < this.heap.length && this.heap[leftChildIndex].priority > this.heap[largest].priority) {
      largest = leftChildIndex
    }

    if (rightChildIndex < this.heap.length && this.heap[rightChildIndex].priority > this.heap[largest].priority) {
      largest = rightChildIndex
    }

    if (largest !== index) {
      this.swap(index, largest)
      this.heapifyDown(largest)
    }
  }

  enqueue(order: any) {
    this.heap.push(order)
    this.heapifyUp(this.heap.length - 1)
  }

  dequeue() {
    if (this.heap.length === 0) return null
    if (this.heap.length === 1) return this.heap.pop()

    const root = this.heap[0]
    this.heap[0] = this.heap.pop()!
    this.heapifyDown(0)
    return root
  }

  peek() {
    return this.heap[0]
  }

  size() {
    return this.heap.length
  }

  getAll() {
    return [...this.heap].sort((a, b) => b.priority - a.priority)
  }

  isEmpty() {
    return this.heap.length === 0
  }
}

// Stack implementation for undo/redo operations
class ActionStack {
  private items: any[] = []

  push(action: any) {
    this.items.push(action)
  }

  pop() {
    return this.items.pop()
  }

  peek() {
    return this.items[this.items.length - 1]
  }

  size() {
    return this.items.length
  }

  isEmpty() {
    return this.items.length === 0
  }

  getAll() {
    return [...this.items]
  }
}

// Linked List implementation for order history
class OrderHistoryNode {
  data: any
  next: OrderHistoryNode | null = null

  constructor(data: any) {
    this.data = data
  }
}

class OrderHistoryLinkedList {
  private head: OrderHistoryNode | null = null
  private tail: OrderHistoryNode | null = null
  private size_count = 0

  append(order: any) {
    const newNode = new OrderHistoryNode(order)
    if (!this.head) {
      this.head = newNode
      this.tail = newNode
    } else {
      this.tail!.next = newNode
      this.tail = newNode
    }
    this.size_count++
  }

  prepend(order: any) {
    const newNode = new OrderHistoryNode(order)
    if (!this.head) {
      this.head = newNode
      this.tail = newNode
    } else {
      newNode.next = this.head
      this.head = newNode
    }
    this.size_count++
  }

  toArray() {
    const result = []
    let current = this.head
    while (current) {
      result.push(current.data)
      current = current.next
    }
    return result
  }

  size() {
    return this.size_count
  }

  getTraversalSteps() {
    const steps = []
    let current = this.head
    let position = 0
    while (current) {
      steps.push({
        position,
        data: current.data,
        hasNext: current.next !== null,
      })
      current = current.next
      position++
    }
    return steps
  }
}

// Initialize data structures
const regularQueue = new OrderQueue()
const priorityQueue = new PriorityQueue()
const actionStack = new ActionStack()
const redoStack = new ActionStack()
const orderHistory = new OrderHistoryLinkedList()

const customerNames = ["Raunak Kumar Jha", "Ashutosh Shukla", "Arshad Khan", "Shivansh Bhaduriya"]

const sampleRegularOrders = [
  {
    id: "1001",
    customer: customerNames[0],
    items: ["Wireless Headphones", "Gaming Mouse"],
    total: 9999.6,
    priority: 1,
    status: "pending",
    timestamp: "2024-01-15T10:30:00Z",
  },
  {
    id: "1002",
    customer: customerNames[1],
    items: ["Smart Watch"],
    total: 15999.2,
    priority: 1,
    status: "pending",
    timestamp: "2024-01-15T11:15:00Z",
  },
  {
    id: "1003",
    customer: customerNames[2],
    items: ["Mechanical Keyboard"],
    total: 4999.0,
    priority: 1,
    status: "pending",
    timestamp: "2024-01-15T12:00:00Z",
  },
  {
    id: "1004",
    customer: customerNames[3],
    items: ["USB-C Hub", "Webcam"],
    total: 7999.5,
    priority: 1,
    status: "pending",
    timestamp: "2024-01-15T12:30:00Z",
  },
]

const samplePriorityOrders = [
  {
    id: "2001",
    customer: customerNames[Math.floor(Math.random() * customerNames.length)],
    items: ["Gaming Laptop", "Laptop Charger"],
    total: 71999.2,
    priority: 3,
    status: "express",
    timestamp: "2024-01-15T09:45:00Z",
  },
  {
    id: "2002",
    customer: customerNames[Math.floor(Math.random() * customerNames.length)],
    items: ["iPad Pro"],
    total: 39999.0,
    priority: 2,
    status: "urgent",
    timestamp: "2024-01-15T10:00:00Z",
  },
  {
    id: "2003",
    customer: customerNames[Math.floor(Math.random() * customerNames.length)],
    items: ["iPhone 15", "AirPods"],
    total: 89999.0,
    priority: 3,
    status: "express",
    timestamp: "2024-01-15T11:30:00Z",
  },
]

// Initialize with sample data
sampleRegularOrders.forEach((order) => regularQueue.enqueue(order))
samplePriorityOrders.forEach((order) => priorityQueue.enqueue(order))

export async function GET() {
  return NextResponse.json({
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
    data_structures: {
      regular_queue: "FIFO (First In, First Out) - Queue",
      priority_queue: "Max Heap - Priority Queue",
      action_stack: "LIFO (Last In, First Out) - Stack",
      order_history: "Singly Linked List",
    },
    message: "Order Processing Engine with Queue, Priority Queue (Max Heap), Stack, and Linked List implementations",
  })
}

// Export data structures for use in other API routes
export { regularQueue, priorityQueue, actionStack, redoStack, orderHistory }
