import { NextResponse } from "next/server"

interface CartItem {
  id: string
  name: string
  price: number
  quantity: number
  next?: CartItem | null
}

interface CheckoutRequest {
  cartItems: CartItem[]
  customerInfo: {
    name: string
    email: string
    address: string
  }
}

// Simulate linked list traversal for checkout process
function processCheckoutLinkedList(head: CartItem | null): {
  totalAmount: number
  processedItems: string[]
  linkedListSteps: string[]
} {
  let current = head
  let totalAmount = 0
  const processedItems: string[] = []
  const linkedListSteps: string[] = []
  let step = 1

  linkedListSteps.push("Starting linked list traversal for checkout...")

  while (current !== null) {
    linkedListSteps.push(
      `Step ${step}: Processing ${current.name} (₹${current.price.toLocaleString("en-IN")} x ${current.quantity})`,
    )

    totalAmount += current.price * current.quantity
    processedItems.push(`${current.name} x${current.quantity}`)

    linkedListSteps.push(`Step ${step}: Added ₹${(current.price * current.quantity).toLocaleString("en-IN")} to total`)

    current = current.next || null
    step++
  }

  linkedListSteps.push(`Checkout complete! Total: ₹${totalAmount.toLocaleString("en-IN")}`)

  return { totalAmount, processedItems, linkedListSteps }
}

export async function POST(request: Request) {
  try {
    const { cartItems, customerInfo }: CheckoutRequest = await request.json()

    // Convert cart items to linked list structure
    let head: CartItem | null = null
    let current: CartItem | null = null

    for (const item of cartItems) {
      const newNode: CartItem = {
        id: item.id,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        next: null,
      }

      if (!head) {
        head = newNode
        current = head
      } else if (current) {
        current.next = newNode
        current = newNode
      }
    }

    // Process checkout using linked list traversal
    const checkoutResult = processCheckoutLinkedList(head)

    // Generate order ID
    const orderId = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    return NextResponse.json({
      success: true,
      orderId,
      customerInfo,
      ...checkoutResult,
      message: "Checkout processed using Linked List traversal algorithm",
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    return NextResponse.json({ success: false, error: "Checkout processing failed" }, { status: 500 })
  }
}
