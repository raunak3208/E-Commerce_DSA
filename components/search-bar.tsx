"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Search, Clock } from "lucide-react"

const API_BASE = "/api"

interface SearchBarProps {
  onResults: (results: any[]) => void
}

export function SearchBar({ onResults }: SearchBarProps) {
  const [query, setQuery] = useState("")
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // Load recent searches from localStorage
    const saved = localStorage.getItem("recentSearches")
    if (saved) {
      setRecentSearches(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    if (query.length > 1) {
      fetchSuggestions(query)
    } else {
      setSuggestions([])
    }
  }, [query])

  const fetchSuggestions = async (searchQuery: string) => {
    try {
      const response = await fetch(`${API_BASE}/search/autocomplete?query=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      setSuggestions(data.suggestions || [])
    } catch (error) {
      console.error("Failed to fetch suggestions:", error)
      const mockSuggestions = [
        "wireless headphones",
        "smart watch",
        "bluetooth speaker",
        "coffee maker",
        "laptop stand",
      ].filter((s) => s.toLowerCase().includes(searchQuery.toLowerCase()))
      setSuggestions(mockSuggestions)
    }
  }

  const handleSearch = async (searchQuery: string = query) => {
    if (!searchQuery.trim()) return

    try {
      const response = await fetch(`${API_BASE}/search?query=${encodeURIComponent(searchQuery)}`)
      const data = await response.json()
      onResults(data.results || [])

      // Add to recent searches
      const updated = [searchQuery, ...recentSearches.filter((s) => s !== searchQuery)].slice(0, 5)
      setRecentSearches(updated)
      localStorage.setItem("recentSearches", JSON.stringify(updated))
    } catch (error) {
      console.error("Failed to search:", error)
      onResults([])
    }

    setShowSuggestions(false)
    setQuery(searchQuery)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch()
    } else if (e.key === "Escape") {
      setShowSuggestions(false)
    }
  }

  return (
    <div className="relative w-full max-w-md">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={inputRef}
          placeholder="Search products... (Trie + KMP)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setShowSuggestions(true)}
          className="pl-10 pr-20"
        />
        <Button
          size="sm"
          onClick={() => handleSearch()}
          className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7"
        >
          Search
        </Button>
      </div>

      {showSuggestions && (query.length > 1 || recentSearches.length > 0) && (
        <Card className="absolute top-full mt-1 w-full z-50 p-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm border shadow-lg">
          {query.length > 1 && suggestions.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-2 py-1">
                <Badge variant="outline" className="text-xs">
                  Trie Autocomplete
                </Badge>
              </div>
              {suggestions.map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(suggestion)}
                  className="w-full text-left px-2 py-2 hover:bg-muted rounded-sm text-sm flex items-center gap-2"
                >
                  <Search className="h-3 w-3 text-muted-foreground" />
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {query.length <= 1 && recentSearches.length > 0 && (
            <div className="space-y-1">
              <div className="flex items-center gap-2 px-2 py-1">
                <Clock className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">Recent searches</span>
              </div>
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSearch(search)}
                  className="w-full text-left px-2 py-2 hover:bg-muted rounded-sm text-sm flex items-center gap-2"
                >
                  <Clock className="h-3 w-3 text-muted-foreground" />
                  {search}
                </button>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  )
}
