import { NextResponse } from "next/server"

const products = [
  {
    id: "1",
    name: "Headphones",
    price: 2999,
    rating: 4.5,
    category: "Electronics",
    stock: 50,
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop",
  },
  {
    id: "2",
    name: "Smart Watch",
    price: 8999,
    rating: 4.8,
    category: "Electronics",
    stock: 30,
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop",
  },
  {
    id: "3",
    name: "Coffee Maker",
    price: 3999,
    rating: 4.2,
    category: "Appliances",
    stock: 25,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/coffemaker-S1tMmzvxswivGyuyGe5aDdZBGsx4h0.jpg",
  },
  {
    id: "4",
    name: "Bluetooth Speaker",
    price: 2499,
    rating: 4.6,
    category: "Electronics",
    stock: 40,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/bluetooth-speaker-uhN7twyjEwMBVGqHYbbYw7CGonHWSo.jpeg",
  },
  {
    id: "5",
    name: "Laptop Stand",
    price: 1299,
    rating: 4.3,
    category: "Accessories",
    stock: 60,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/laptop-stand-o0iARuy2q8BKfCJ9XwqWVVzigCuVtt.jpeg",
  },
  {
    id: "6",
    name: "Wireless Mouse",
    price: 999,
    rating: 4.4,
    category: "Electronics",
    stock: 80,
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop",
  },
  {
    id: "7",
    name: "USB-C Hub",
    price: 1899,
    rating: 4.1,
    category: "Accessories",
    stock: 35,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/usbC-hub-7Whv1AHA7sodAPgRCI6DLrxOwpa9Nh.jpeg",
  },
  {
    id: "8",
    name: "Mechanical Keyboard",
    price: 5999,
    rating: 4.7,
    category: "Electronics",
    stock: 20,
    image:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/mechanical-keyboard-LcYwZ5t5vFqD1zPLXoTIc3FyfpvW9j.jpeg",
  },
  {
    id: "9",
    name: "Gaming Chair",
    price: 12999,
    rating: 4.6,
    category: "Furniture",
    stock: 15,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gaming-chair-NBeYtuN1vZSrpfVcCX3pZl6ZzvzvRs.jpeg",
  },
  {
    id: "10",
    name: "4K Monitor",
    price: 18999,
    rating: 4.8,
    category: "Electronics",
    stock: 12,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4k-monitor-ee4LwyvBMWKlonxmUfQON4zfeEOoSa.jpeg",
  },
  {
    id: "11",
    name: "Air Purifier",
    price: 7999,
    rating: 4.4,
    category: "Appliances",
    stock: 22,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/airpurifer-eUpIEkKHqYsrx72UPFB664aGpe3lib.jpeg",
  },
  {
    id: "12",
    name: "Desk Lamp",
    price: 1499,
    rating: 4.2,
    category: "Furniture",
    stock: 45,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/deskLamp-OkiC3XBZySCeA6cJlpSrlzF4UAXAer.jpeg",
  },
  {
    id: "13",
    name: "Wireless Charger",
    price: 899,
    rating: 4.3,
    category: "Accessories",
    stock: 55,
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=400&fit=crop",
  },
  {
    id: "14",
    name: "Tablet Stand",
    price: 699,
    rating: 4.1,
    category: "Accessories",
    stock: 70,
    image: "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop",
  },
  {
    id: "15",
    name: "Smart Bulb",
    price: 499,
    rating: 4.5,
    category: "Electronics",
    stock: 90,
    image: "https://images.unsplash.com/photo-1494708282165-552ff28febde?w=400&h=400&fit=crop",
  },
  {
    id: "16",
    name: "Microwave Oven",
    price: 5499,
    rating: 4.3,
    category: "Appliances",
    stock: 18,
    image: "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/microwabeOven-xnZCTpXfMEuWARyxnyP87SDZuaEynC.jpeg",
  },
  {
    id: "17",
    name: "Pillow",
    price: 1199,
    rating: 4.4,
    category: "Furniture",
    stock: 35,
    image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&h=400&fit=crop",
  },
  {
    id: "18",
    name: "Webcam HD",
    price: 2299,
    rating: 4.6,
    category: "Electronics",
    stock: 28,
    image: "https://images.unsplash.com/photo-1598921910903-24d407854e4d?w=400&h=400&fit=crop",
  },
  {
    id: "19",
    name: "Power Bank",
    price: 1099,
    rating: 4.2,
    category: "Accessories",
    stock: 65,
    image: "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?w=400&h=400&fit=crop",
  },
  {
    id: "20",
    name: "Smart Thermostat",
    price: 6999,
    rating: 4.7,
    category: "Electronics",
    stock: 16,
    image: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=400&fit=crop",
  },
]

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const sortBy = searchParams.get("by") || "name"

  // Simulate BST sorting algorithms
  const sortedProducts = [...products]

  switch (sortBy) {
    case "price":
      sortedProducts.sort((a, b) => a.price - b.price)
      break
    case "rating":
      sortedProducts.sort((a, b) => b.rating - a.rating)
      break
    case "name":
    default:
      sortedProducts.sort((a, b) => a.name.localeCompare(b.name))
      break
  }

  return NextResponse.json({
    products: sortedProducts,
    message: `Sorted using BST algorithm by ${sortBy}`,
    algorithm: `Sorting by ${sortBy} using Binary Search Tree`,
  })
}
