import { NextResponse } from "next/server"

const products = [
  { id: "1", name: "Wireless Headphones", price: 99.99, rating: 4.5, category: "Electronics", stock: 50 },
  { id: "2", name: "Smart Watch", price: 199.99, rating: 4.8, category: "Electronics", stock: 30 },
  { id: "3", name: "Coffee Maker", price: 79.99, rating: 4.2, category: "Appliances", stock: 25 },
  { id: "4", name: "Bluetooth Speaker", price: 49.99, rating: 4.6, category: "Electronics", stock: 40 },
  { id: "5", name: "Laptop Stand", price: 29.99, rating: 4.3, category: "Accessories", stock: 60 },
  { id: "6", name: "Wireless Mouse", price: 24.99, rating: 4.4, category: "Electronics", stock: 80 },
  { id: "7", name: "USB-C Hub", price: 39.99, rating: 4.1, category: "Accessories", stock: 35 },
  { id: "8", name: "Mechanical Keyboard", price: 129.99, rating: 4.7, category: "Electronics", stock: 20 },
]

// Simulate KMP string matching algorithm
function kmpSearch(text: string, pattern: string): boolean {
  const lps = computeLPS(pattern.toLowerCase())
  const textLower = text.toLowerCase()
  const patternLower = pattern.toLowerCase()

  let i = 0,
    j = 0
  while (i < textLower.length) {
    if (textLower[i] === patternLower[j]) {
      i++
      j++
    }

    if (j === patternLower.length) {
      return true
    } else if (i < textLower.length && textLower[i] !== patternLower[j]) {
      if (j !== 0) {
        j = lps[j - 1]
      } else {
        i++
      }
    }
  }
  return false
}

function computeLPS(pattern: string): number[] {
  const lps = new Array(pattern.length).fill(0)
  let len = 0
  let i = 1

  while (i < pattern.length) {
    if (pattern[i] === pattern[len]) {
      len++
      lps[i] = len
      i++
    } else {
      if (len !== 0) {
        len = lps[len - 1]
      } else {
        lps[i] = 0
        i++
      }
    }
  }
  return lps
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("query") || ""

  if (!query) {
    return NextResponse.json({ results: [] })
  }

  // Simulate KMP string matching for search
  const results = products.filter((product) => kmpSearch(product.name, query) || kmpSearch(product.category, query))

  return NextResponse.json({
    results,
    message: `Search performed using KMP string matching algorithm`,
  })
}
