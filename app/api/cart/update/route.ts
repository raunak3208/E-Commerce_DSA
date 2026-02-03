import { type NextRequest, NextResponse } from "next/server"

// Linked List Node for cart items
class CartNode {
  constructor(
    public id: string,
    public name: string,
    public price: number,
    public quantity: number,
    public next: CartNode | null = null,
  ) {}
}

// Linked List implementation for cart management
class CartLinkedList {
  private head: CartNode | null = null

  add(id: string, name: string, price: number, quantity: number) {
    const newNode = new CartNode(id, name, price, quantity)
    if (!this.head) {
      this.head = newNode
    } else {
      let current = this.head
      while (current.next) {
        current = current.next
      }
      current.next = newNode
    }
  }

  update(id: string, quantity: number): boolean {
    let current = this.head
    while (current) {
      if (current.id === id) {
        current.quantity = quantity
        return true
      }
      current = current.next
    }
    return false
  }

  remove(id: string): boolean {
    if (!this.head) return false

    if (this.head.id === id) {
      this.head = this.head.next
      return true
    }

    let current = this.head
    while (current.next) {
      if (current.next.id === id) {
        current.next = current.next.next
        return true
      }
      current = current.next
    }
    return false
  }

  toArray() {
    const items = []
    let current = this.head
    while (current) {
      items.push({
        id: current.id,
        name: current.name,
        price: current.price,
        quantity: current.quantity,
      })
      current = current.next
    }
    return items
  }
}

// Mock cart data
const cart = new CartLinkedList()
cart.add("1", "Wireless Headphones", 7999, 1)
cart.add("2", "Smart Watch", 15999, 2)

export async function POST(request: NextRequest) {
  try {
    const { product_id, quantity } = await request.json()

    if (!product_id || quantity === undefined) {
      return NextResponse.json({ error: "Product ID and quantity are required" }, { status: 400 })
    }

    const updated = cart.update(product_id, quantity)

    if (!updated) {
      return NextResponse.json({ error: "Product not found in cart" }, { status: 404 })
    }

    return NextResponse.json({
      success: true,
      message: "Cart updated successfully",
      items: cart.toArray(),
      algorithm: "Linked List O(n) update operation",
    })
  } catch (error) {
    return NextResponse.json({ error: "Failed to update cart" }, { status: 500 })
  }
}
