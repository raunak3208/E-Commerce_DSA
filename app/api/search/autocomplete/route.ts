import { NextResponse } from "next/server"

// Simulate Trie data structure for autocomplete
class TrieNode {
  children: Map<string, TrieNode> = new Map()
  isEndOfWord = false
  suggestions: string[] = []
}

class Trie {
  root: TrieNode = new TrieNode()

  insert(word: string) {
    let current = this.root
    for (const char of word.toLowerCase()) {
      if (!current.children.has(char)) {
        current.children.set(char, new TrieNode())
      }
      current = current.children.get(char)!
      current.suggestions.push(word)
      // Keep only top 5 suggestions
      if (current.suggestions.length > 5) {
        current.suggestions = current.suggestions.slice(0, 5)
      }
    }
    current.isEndOfWord = true
  }

  getSuggestions(prefix: string): string[] {
    let current = this.root
    for (const char of prefix.toLowerCase()) {
      if (!current.children.has(char)) {
        return []
      }
      current = current.children.get(char)!
    }
    return current.suggestions || []
  }
}

// Initialize Trie with product data
const trie = new Trie()
const productNames = [
  "wireless headphones",
  "smart watch",
  "coffee maker",
  "bluetooth speaker",
  "laptop stand",
  "wireless mouse",
  "usb-c hub",
  "mechanical keyboard",
  "wireless earbuds",
  "gaming mouse",
  "standing desk",
  "monitor stand",
  "phone charger",
  "tablet holder",
  "webcam",
  "microphone",
]

productNames.forEach((name) => trie.insert(name))

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("query") || ""

  if (query.length < 2) {
    return NextResponse.json({ suggestions: [] })
  }

  const suggestions = trie.getSuggestions(query)

  return NextResponse.json({
    suggestions,
    message: "Autocomplete powered by Trie data structure",
  })
}
